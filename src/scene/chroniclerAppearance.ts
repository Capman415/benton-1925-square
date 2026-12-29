import * as THREE from 'three';
import { assetUrl } from '../assetUrl';
import { IS_IOS, scheduleCanvasReleaseAfterUpload, TIER_BUDGET } from './deviceProfile';

const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, v: number): number => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

function interp(v: number, pts: ReadonlyArray<readonly [number, number]>): number {
  if (pts[0][0] > pts[pts.length - 1][0]) {
    return interp(-v, pts.map(([a, b]) => [-a, b] as const));
  }
  if (v <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, x] = pts[i], [b, y] = pts[i + 1];
    if (v <= b) return mix(x, y, (v - a) / (b - a));
  }
  return pts[pts.length - 1][1];
}

function canvas(w = 1024, h = 1024): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}

function makeTexture(c: HTMLCanvasElement, base?: THREE.Texture): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = base?.flipY ?? false;
  t.anisotropy = 4;
  return t;
}

function copyAtlas(base: THREE.Texture): [HTMLCanvasElement, CanvasRenderingContext2D, ImageData] {
  const [c, ctx] = canvas();
  ctx.drawImage(base.image as HTMLImageElement | HTMLCanvasElement, 0, 0, 1024, 1024);
  return [c, ctx, ctx.getImageData(0, 0, 1024, 1024)];
}

function random(seed: number): () => number {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function pointsOf(m: THREE.SkinnedMesh, anchor: THREE.Object3D): THREE.Vector3[] {
  const inv = anchor.matrixWorld.clone().invert();
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < m.geometry.attributes.position.count; i++) {
    out.push(m.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(m.matrixWorld).applyMatrix4(inv));
  }
  return out;
}

function trianglesOf(m: THREE.Mesh): number[] {
  const idx = m.geometry.index;
  const count = idx ? idx.count : m.geometry.attributes.position.count;
  const out: number[] = [];
  for (let i = 0; i < count; i++) out.push(idx ? idx.getX(i) : i);
  return out;
}

/** Move selected skinned vertices to new positions expressed in the anchor's space. */
function deform(m: THREE.SkinnedMesh, anchor: THREE.Object3D, changes: Map<number, THREE.Vector3>): void {
  if (!changes.size) return;
  const original = m.geometry.attributes.position;
  const values = new Float32Array(original.count * 3);
  for (let i = 0; i < original.count; i++) {
    values[i * 3] = original.getX(i);
    values[i * 3 + 1] = original.getY(i);
    values[i * 3 + 2] = original.getZ(i);
  }
  const pos = new THREE.Float32BufferAttribute(values, 3);
  m.geometry.setAttribute('position', pos);
  const inv = anchor.matrixWorld.clone().invert();
  const sample = (i: number): THREE.Vector3 =>
    m.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(m.matrixWorld).applyMatrix4(inv);
  for (const [i, target] of changes) {
    const base = new THREE.Vector3(values[i * 3], values[i * 3 + 1], values[i * 3 + 2]);
    const w0 = sample(i);
    const eps = 0.001;
    const axes: THREE.Vector3[] = [];
    for (let k = 0; k < 3; k++) {
      const v = base.clone();
      v.setComponent(k, v.getComponent(k) + eps);
      pos.setXYZ(i, v.x, v.y, v.z);
      axes.push(sample(i).sub(w0).divideScalar(eps));
    }
    const mat = new THREE.Matrix4().makeBasis(axes[0], axes[1], axes[2]);
    if (Math.abs(mat.determinant()) > 1e-12) {
      base.add(target.clone().sub(w0).applyMatrix4(mat.invert()));
    }
    pos.setXYZ(i, base.x, base.y, base.z);
  }
  pos.needsUpdate = true;
  m.geometry.computeBoundingBox();
  m.geometry.computeBoundingSphere();
}

function makeFace(hm: THREE.SkinnedMesh): void {
  const mat = hm.material as THREE.MeshStandardMaterial;
  const base = mat.map;
  if (!base) return;
  const [c, ctx] = canvas();
  ctx.drawImage(base.image as HTMLImageElement | HTMLCanvasElement, 0, 0, 1024, 1024);
  const tex = makeTexture(c, base);
  mat.map = tex;
  mat.color.set(0xffffff);
  mat.roughness = 0.76;
  mat.normalScale.set(0.55, 0.55);
  mat.needsUpdate = true;

  if (IS_IOS) tex.userData.__keepCanvas = true;

  // Dedicated painterly atlas with a gentle smile, aligned to the model's native features.
  const face = new Image();
  face.decoding = 'async';
  face.onload = () => {
    if (IS_IOS) {
      tex.userData.__keepCanvas = false;
      tex.userData.__releaseScheduled = false;
      tex.userData.__canvasReleased = false;
      const maxDim = TIER_BUDGET.peopleTexDim;
      const small = document.createElement('canvas');
      small.width = maxDim;
      small.height = maxDim;
      const sctx = small.getContext('2d');
      if (sctx) {
        sctx.drawImage(face, 0, 0, maxDim, maxDim);
        tex.image = small;
        tex.userData.__gpuWidth = maxDim;
        tex.userData.__gpuHeight = maxDim;
        c.width = 0;
        c.height = 0;
      }
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      scheduleCanvasReleaseAfterUpload(tex);
    } else {
      ctx.drawImage(face, 0, 0, 1024, 1024);
      tex.needsUpdate = true;
    }
    hm.userData.chroniclerFaceReady = true;
  };
  face.src = assetUrl('portraits/chronicler-face.webp');

  const dict = hm.morphTargetDictionary;
  const inf = hm.morphTargetInfluences;
  if (dict && inf) {
    const set = (name: string, value: number): void => {
      if (dict[name] !== undefined) inf[dict[name]] = value;
    };
    set('AK_44_MouthSmileLeft', 0.80);
    set('AK_45_MouthSmileRight', 0.80);
    set('AK_07_CheekSquintLeft', 0.22);
    set('AK_08_CheekSquintRight', 0.22);
    set('AK_19_EyeSquintLeft', 0.30);
    set('AK_20_EyeSquintRight', 0.30);
    set('AK_09_EyeBlinkLeft', 0.22);
    set('AK_10_EyeBlinkRight', 0.22);
    set('AK_25_JawOpen', 0);
  }
}

const HAIRLINE: ReadonlyArray<readonly [number, number]> = [
  [0, 0.500],
  [18, 0.496],
  [35, 0.478],
  [50, 0.438],
  [62, 0.380],
  [70, 0.310],
  [75, 0.245],
  [81, 0.315],
  [88, 0.365],
  [105, 0.355],
  [118, 0.255],
  [135, 0.145],
  [155, 0.075],
  [180, 0.060],
];

function hairMaterial(): THREE.MeshStandardMaterial {
  const [c, ctx] = canvas(1024, 1024);
  const rnd = random(7341);
  ctx.fillStyle = '#6e6962';
  ctx.fillRect(0, 0, 1024, 1024);

  // Broad locks alternating between charcoal-brown and silver.
  for (let i = 0; i < 110; i++) {
    const x = rnd() * 1024;
    const w = 8 + rnd() * 30;
    const light = rnd() > 0.48;
    ctx.fillStyle = light ? 'rgba(190,186,176,0.30)' : 'rgba(48,43,39,0.32)';
    ctx.fillRect(x, 0, w, 1024);
    ctx.fillRect(x - 1024, 0, w, 1024);
  }
  const palette = [
    '#393431', '#453e39', '#514941', '#5d5650',
    '#77716a', '#918b82', '#aaa59c', '#c2bdb3',
    '#d5d0c6', '#e1dcd2', '#686057',
  ];
  for (let i = 0; i < 6500; i++) {
    const x = rnd() * 1024;
    const y = rnd() * 1024 - 200;
    const len = 180 + rnd() * 650;
    const wave = (rnd() - 0.5) * 22;
    ctx.strokeStyle = palette[Math.floor(rnd() * palette.length)];
    ctx.globalAlpha = 0.35 + rnd() * 0.55;
    ctx.lineWidth = 0.7 + rnd() * 2.2;
    for (const off of [-1024, 0, 1024]) {
      ctx.beginPath();
      ctx.moveTo(x + off, y);
      ctx.bezierCurveTo(x + off + wave, y + len * 0.33, x + off - wave * 0.6, y + len * 0.66, x + off + wave * 0.3, y + len);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  const tex = makeTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale: 0.002,
    vertexColors: true,
    roughness: 0.72,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  mat.name = 'chronicler-feathered-salt-and-pepper';
  return mat;
}

function makeHair(hm: THREE.SkinnedMesh, anchor: THREE.Group): void {
  const pts = pointsOf(hm, anchor);
  const uv = hm.geometry.attributes.uv;
  const tris = trianglesOf(hm);
  const center = new THREE.Vector3(0, 0.365, 0.025);
  const faces: number[] = [];
  for (let i = 0; i < tris.length; i += 3) {
    const a = tris[i], b = tris[i + 1], c = tris[i + 2];
    if (uv.getY(a) > 0.64 || uv.getY(b) > 0.64 || uv.getY(c) > 0.64) continue;
    if (Math.max(pts[a].y, pts[b].y, pts[c].y) < 0.08) continue;
    faces.push(a, b, c);
  }

  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  const h = new THREE.Vector3(), s = new THREE.Vector3(), q = new THREE.Vector3();
  const scalp = (phi: number, angle: number): THREE.Vector3 => {
    const dir = new THREE.Vector3(Math.sin(phi) * Math.sin(angle), Math.cos(phi), Math.sin(phi) * Math.cos(angle));
    let best = -1;
    for (let i = 0; i < faces.length; i += 3) {
      const a = pts[faces[i]], b = pts[faces[i + 1]], c = pts[faces[i + 2]];
      e1.subVectors(b, a);
      e2.subVectors(c, a);
      h.crossVectors(dir, e2);
      const det = e1.dot(h);
      if (Math.abs(det) < 1e-10) continue;
      const inv = 1 / det;
      s.subVectors(center, a);
      const u = s.dot(h) * inv;
      if (u < -1e-6 || u > 1.000001) continue;
      q.crossVectors(s, e1);
      const v = dir.dot(q) * inv;
      if (v < -1e-6 || u + v > 1.000001) continue;
      const dist = e2.dot(q) * inv;
      if (dist > best) best = dist;
    }
    if (best < 0) {
      best = 1 / Math.sqrt((dir.x / 0.28) ** 2 + (dir.y / 0.34) ** 2 + (dir.z / 0.35) ** 2);
    }
    return center.clone().addScaledVector(dir, best);
  };

  // Build a reusable grid so layered locks follow the same scalp without extra ray casts.
  const cols = 96, rows = 32;
  const grid: THREE.Vector3[][] = [];
  for (let r = 0; r <= rows; r++) {
    const row: THREE.Vector3[] = [];
    for (let c = 0; c <= cols; c++) {
      const angle = -Math.PI + c / cols * Math.PI * 2;
      row.push(new THREE.Vector3(angle, 0, 0));
    }
    grid.push(row);
  }
  for (let c = 0; c <= cols; c++) {
    const angle = -Math.PI + c / cols * Math.PI * 2;
    const deg = Math.abs(angle) * 180 / Math.PI;
    const line = interp(deg, HAIRLINE) + 0.002 * Math.sin(angle * 13);
    let lo = 0, hi = 2.65;
    for (let k = 0; k < 8; k++) {
      const mid = (lo + hi) / 2;
      if (scalp(mid, angle).y > line) lo = mid;
      else hi = mid;
    }
    const end = (lo + hi) / 2;
    for (let r = 0; r <= rows; r++) grid[r][c] = scalp(end * r / rows, angle);
  }
  // Close the seam exactly.
  for (let r = 0; r <= rows; r++) grid[r][cols].copy(grid[r][0]);

  const sample = (t: number, u: number): THREE.Vector3 => {
    const rr = clamp(t) * rows;
    const uu = ((u % 1) + 1) % 1;
    const cc = uu * cols;
    const r0 = Math.min(rows - 1, Math.floor(rr)), c0 = Math.min(cols - 1, Math.floor(cc));
    const fr = rr - r0, fc = cc - c0;
    const a = grid[r0][c0].clone().lerp(grid[r0][c0 + 1], fc);
    const b = grid[r0 + 1][c0].clone().lerp(grid[r0 + 1][c0 + 1], fc);
    return a.lerp(b, fr);
  };

  const lifted = (t: number, u: number, extra = 0): THREE.Vector3 => {
    const p = sample(t, u);
    const angle = -Math.PI + u * Math.PI * 2;
    const dir = p.clone().sub(center).normalize();
    const top = smooth(0.40, 0.64, p.y);
    const front = smooth(-0.15, 0.30, p.z);
    const edge = smooth(0, 0.22, 1 - t);
    const ridge = Math.sin(angle * 11 + t * 5.0 + Math.sin(angle * 3) * 1.4);
    const wave = 0.5 + 0.5 * Math.sin(t * 9.0 + angle * 2.0);
    const volume = 0.003 + top * (0.015 + 0.014 * front) + 0.003 * top * ridge + 0.002 * top * wave;
    // Short, close-fitting hair with a gentle wave and tapered sides.
    p.addScaledVector(dir, 0.0025 + edge * (volume + extra));
    const quiff = Math.exp(-(((t - 0.72) / 0.22) ** 2)) * Math.pow(Math.max(0, Math.cos(angle)), 2);
    p.y += 0.008 * quiff;
    p.z -= 0.006 * quiff;
    const sides = 1 - smooth(0.48, 0.68, p.y);
    p.x -= Math.sign(p.x) * 0.003 * sides * Math.abs(Math.sin(angle));
    return p;
  };

  const positions: number[] = [], uvs: number[] = [], colors: number[] = [], indices: number[] = [];
  const add = (p: THREE.Vector3, u: number, v: number, shade: number): number => {
    const i = positions.length / 3;
    positions.push(p.x, p.y, p.z);
    uvs.push(u, v);
    colors.push(shade, shade, shade);
    return i;
  };

  for (let r = 0; r <= rows; r++) {
    const t = r / rows;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const angle = -Math.PI + u * Math.PI * 2;
      const hairlineShade = 1 - 0.24 * smooth(0.86, 1.0, t);
      const shade = (0.94 + 0.06 * Math.sin(angle * 11 + t * 5)) * hairlineShade;
      add(lifted(t, u),
        u * 2.0 + 0.13 * Math.sin(angle * 1.0) * Math.sin(t * Math.PI)
          + 0.08 * Math.cos(angle) * (1 - t) * Math.sin(angle * 2),
        t * 1.15, shade);
    }
  }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const a = r * (cols + 1) + c;
    const b = (r + 1) * (cols + 1) + c;
    const d = a + 1, e = b + 1;
    if (r > 0) indices.push(a, b, d);
    indices.push(b, e, d);
  }

  // Layered, tapered locks feather upward from the forehead and sweep over the crown.
  const rnd = random(441);
  const locks = 30;
  for (let k = 0; k < locks; k++) {
    const u0 = (k + 0.35 * rnd()) / locks;
    const angle = -Math.PI + u0 * Math.PI * 2;
    const front = Math.cos(angle);
    const start = 0.96 - rnd() * 0.08;
    const end = 0.10 + rnd() * 0.30;
    const width = (0.035 + rnd() * 0.025) * (front > 0.5 ? 1.15 : 1);
    const sweep = (Math.sin(angle) >= 0 ? -1 : 1) * (0.025 + rnd() * 0.035);
    const seg = 18, across = 6;
    const baseIndex = positions.length / 3;
    const lift = 0.004 + rnd() * 0.004 + Math.max(0, front) * 0.003;
    const texOffset = rnd();
    for (let j = 0; j <= seg; j++) {
      const f = j / seg;
      const t = mix(start, end, f);
      const bend = sweep * Math.sin(f * Math.PI) + 0.012 * Math.sin(f * Math.PI * 2 + k);
      const taper = Math.pow(Math.sin(Math.PI * clamp(f * 0.92 + 0.04)), 0.65);
      for (let a = 0; a <= across; a++) {
        const w = a / across * 2 - 1;
        const u = u0 + bend + w * width * (0.25 + 0.75 * taper);
        const profile = Math.max(0, 1 - w * w);
        const height = -0.002 + lift * profile * taper;
        const p = lifted(t, ((u % 1) + 1) % 1, height);
        const shade = (0.90 + 0.10 * profile) * (1 - 0.20 * smooth(0.86, 1.0, t));
        add(p, texOffset + (w + 1) * 0.055, f * 0.9, shade);
      }
    }
    for (let j = 0; j < seg; j++) for (let a = 0; a < across; a++) {
      const i0 = baseIndex + j * (across + 1) + a;
      const i1 = i0 + 1;
      const i2 = i0 + across + 1;
      const i3 = i2 + 1;
      indices.push(i0, i1, i2, i1, i3, i2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Ensure normals point outward for consistent lighting on both sides.
  const normals = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < normals.count; i++) {
    const p = new THREE.Vector3(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]).sub(center);
    const n = new THREE.Vector3().fromBufferAttribute(normals, i);
    if (n.dot(p) < 0) n.negate();
    normals.setXYZ(i, n.x, n.y, n.z);
  }

  const hair = new THREE.Mesh(geo, hairMaterial());
  hair.name = 'chronicler-feathered-hair';
  hair.castShadow = true;
  hair.receiveShadow = true;
  anchor.add(hair);
}

type Region = 'jacket' | 'shirt' | 'tie' | 'keep';

/** Classify complete UV islands so adjacent jacket, collar, and shoe panels stay separate. */
function classifyBody(bm: THREE.SkinnedMesh): Region[] {
  const geo = bm.geometry;
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const tris = trianglesOf(bm);
  const parent = Array.from({ length: pos.count }, (_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  const union = (a: number, b: number): void => {
    a = find(a); b = find(b);
    if (a !== b) parent[b] = a;
  };
  const seen = new Map<string, number>();
  for (let i = 0; i < pos.count; i++) {
    const key = [pos.getX(i), pos.getY(i), pos.getZ(i), uv.getX(i), uv.getY(i)]
      .map((v) => Math.round(v * 100000)).join(',');
    const prev = seen.get(key);
    if (prev !== undefined) union(i, prev);
    else seen.set(key, i);
  }
  for (let i = 0; i < tris.length; i += 3) {
    union(tris[i], tris[i + 1]);
    union(tris[i], tris[i + 2]);
  }
  const bounds = new Map<number, [number, number, number, number]>();
  for (let i = 0; i < pos.count; i++) {
    const root = find(i);
    const x = uv.getX(i) * 1024, y = uv.getY(i) * 1024;
    const b = bounds.get(root);
    if (b) {
      b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y);
      b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y);
    } else bounds.set(root, [x, y, x, y]);
  }
  const result: Region[] = [];
  for (let i = 0; i < pos.count; i++) {
    const [x0, y0, x1, y1] = bounds.get(find(i))!;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    let region: Region = 'jacket';
    if (y0 > 880 && x0 > 380 && x1 < 610) region = 'tie';
    else if (y0 > 440 && y1 < 610 && (
      (x0 > 470 && x1 < 555) ||
      (x0 > 308 && x1 < 365) ||
      (x0 > 660 && x1 < 715)
    )) region = 'shirt';
    else if (cy > 148 && cy < 418 && (
      (x0 > 308 && x1 < 365) || (x0 > 660 && x1 < 718)
    )) region = 'shirt';
    else if (y0 > 860 && (x1 < 240 || x0 > 780)) region = 'keep'; // hands
    else if (y0 > 700 && (
      (cx > 200 && cx < 410) || (cx > 620 && cx < 820)
    )) region = 'keep'; // shoes and soles
    result.push(region);
  }
  return result;
}

function makeClothes(bm: THREE.SkinnedMesh, anchor: THREE.Group): void {
  const mat = bm.material as THREE.MeshStandardMaterial;
  const base = mat.map;
  if (!base) return;
  bm.geometry = bm.geometry.clone();
  const uv = bm.geometry.attributes.uv;
  const tris = trianglesOf(bm);
  const bodyPts = pointsOf(bm, anchor);

  const [, maskCtx] = canvas();
  const [, shirtCtx] = canvas();
  const [, keepCtx] = canvas();
  maskCtx.fillStyle = shirtCtx.fillStyle = keepCtx.fillStyle = '#000';
  maskCtx.fillRect(0, 0, 1024, 1024);
  shirtCtx.fillRect(0, 0, 1024, 1024);
  keepCtx.fillRect(0, 0, 1024, 1024);

  const regions = classifyBody(bm);
  const kept: number[] = [];
  let removedTie = 0;
  for (let i = 0; i < tris.length; i += 3) {
    const ids = [tris[i], tris[i + 1], tris[i + 2]];
    const x = ids.reduce((s, id) => s + uv.getX(id), 0) / 3 * 1024;
    const y = ids.reduce((s, id) => s + uv.getY(id), 0) / 3 * 1024;
    const region = regions[ids[0]];

    if (region === 'tie') {
      removedTie++;
      continue;
    }
    // Remove only the small closed fastening beneath the original collar.
    if (region === 'shirt' && x > 486 && x < 538 && y > 443 && y < 460) continue;
    kept.push(...ids);

    const target = region === 'shirt' ? shirtCtx : region === 'keep' ? keepCtx : maskCtx;
    target.fillStyle = '#fff';
    target.strokeStyle = '#fff';
    target.lineWidth = 5;
    target.lineJoin = 'round';
    target.beginPath();
    ids.forEach((id, k) => {
      const px = uv.getX(id) * 1024, py = uv.getY(id) * 1024;
      if (k === 0) target.moveTo(px, py);
      else target.lineTo(px, py);
    });
    target.closePath();
    target.fill();
    target.stroke();
  }
  bm.geometry.setIndex(kept);
  bm.userData.chroniclerRemovedTieTriangles = removedTie;

  const [c, ctx, data] = copyAtlas(base);
  const d = data.data;
  const shirt = shirtCtx.getImageData(0, 0, 1024, 1024).data;
  const keep = keepCtx.getImageData(0, 0, 1024, 1024).data;
  const jacket = maskCtx.getImageData(0, 0, 1024, 1024).data;
  const rnd = random(88);
  for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) {
    const i = (y * 1024 + x) * 4;
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (keep[i] > 127) {
      if (r > 110 && r > g * 1.08 && g > b) {
        d[i] = clamp(r * 1.01 + 5, 0, 255);
        d[i + 1] = clamp(g * 0.98, 0, 255);
        d[i + 2] = clamp(b * 0.93, 0, 255);
      }
      continue;
    }
    if (shirt[i] > 127) {
      const shade = 0.86 + 0.14 * clamp(lum / 0.8);
      d[i] = 218 * shade;
      d[i + 1] = 229 * shade;
      d[i + 2] = 239 * shade;
      continue;
    }
    if (jacket[i] > 127) {
      const trousers = y < 450 && (x < 300 || x > 725);
      const weave = (rnd() - 0.5) * 3.0;
      const v = (trousers ? 30 : 43) + Math.min(lum, 0.5) * (trousers ? 65 : 100) + weave;
      d[i] = v;
      d[i + 1] = v + 0.5;
      d[i + 2] = v + 3;
    }
  }
  ctx.putImageData(data, 0, 0);
  mat.map = makeTexture(c, base);
  mat.color.set(0xffffff);
  mat.roughness = 0.86;
  mat.metalness = 0;
  mat.needsUpdate = true;

  // A continuous open-neck shirt sits beneath the blazer's original notched lapels.
  const [sc, sctx] = canvas(512, 1024);
  // Canvas coordinates: x maps -0.30..0.30, y maps -0.10..-1.05.
  const X = (x: number): number => (x + 0.30) / 0.60 * 512;
  const Y = (y: number): number => (-0.10 - y) / 0.95 * 1024;
  const grad = sctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#c4d3df');
  grad.addColorStop(0.20, '#e3ebf1');
  grad.addColorStop(0.48, '#f1f4f5');
  grad.addColorStop(0.72, '#dce7ef');
  grad.addColorStop(1, '#bdcfdd');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 512, 1024);

  // Soft vertical cotton folds.
  for (const [x, w, alpha] of [[-0.17, 18, 0.12], [-0.115, 10, 0.10], [0.12, 14, 0.12], [0.18, 20, 0.10]] as const) {
    sctx.save();
    sctx.filter = 'blur(6px)';
    sctx.strokeStyle = 'rgba(100,125,148,' + alpha + ')';
    sctx.lineWidth = w;
    sctx.beginPath();
    sctx.moveTo(X(x), Y(-0.30));
    sctx.quadraticCurveTo(X(x * 0.65), Y(-0.65), X(x * 0.35), Y(-1.0));
    sctx.stroke();
    sctx.restore();
  }

  const neck = sctx.createLinearGradient(X(-0.12), 0, X(0.12), 0);
  neck.addColorStop(0, '#a96f52');
  neck.addColorStop(0.25, '#c58d6d');
  neck.addColorStop(0.55, '#d7a17f');
  neck.addColorStop(1, '#b77e60');
  sctx.fillStyle = neck;
  sctx.beginPath();
  sctx.moveTo(X(-0.24), Y(-0.10));
  sctx.lineTo(X(0.24), Y(-0.10));
  sctx.lineTo(X(0.20), Y(-0.23));
  sctx.lineTo(X(0.105), Y(-0.25));
  sctx.lineTo(X(-0.008), Y(-0.565));
  sctx.lineTo(X(-0.115), Y(-0.25));
  sctx.lineTo(X(-0.21), Y(-0.23));
  sctx.closePath();
  sctx.fill();

  // Subtle shading beneath the chin and along the open placket.
  sctx.save();
  sctx.clip();
  const shadow = sctx.createLinearGradient(0, Y(-0.10), 0, Y(-0.32));
  shadow.addColorStop(0, 'rgba(91,53,37,0.30)');
  shadow.addColorStop(1, 'rgba(91,53,37,0)');
  sctx.fillStyle = shadow;
  sctx.fillRect(0, 0, 512, 1024);
  sctx.restore();

  sctx.lineCap = 'round';
  sctx.lineJoin = 'round';
  sctx.strokeStyle = '#f7f8f5';
  sctx.lineWidth = 9;
  sctx.beginPath();
  sctx.moveTo(X(-0.115), Y(-0.25));
  sctx.lineTo(X(-0.008), Y(-0.565));
  sctx.lineTo(X(0.105), Y(-0.25));
  sctx.stroke();

  sctx.strokeStyle = 'rgba(126,145,160,0.65)';
  sctx.lineWidth = 2.5;
  sctx.beginPath();
  sctx.moveTo(X(-0.008), Y(-0.565));
  sctx.lineTo(X(-0.018), Y(-1.05));
  sctx.stroke();
  sctx.strokeStyle = 'rgba(145,160,172,0.40)';
  sctx.beginPath();
  sctx.moveTo(X(0.022), Y(-0.54));
  sctx.lineTo(X(0.012), Y(-1.05));
  sctx.stroke();

  for (const by of [-0.60, -0.79, -0.98]) {
    sctx.fillStyle = '#faf9f2';
    sctx.strokeStyle = '#a9b6bf';
    sctx.lineWidth = 2;
    sctx.beginPath();
    sctx.ellipse(X(0.003), Y(by), 7, 7, 0, 0, Math.PI * 2);
    sctx.fill();
    sctx.stroke();
    sctx.fillStyle = '#9da8ae';
    sctx.fillRect(X(0.003) - 2, Y(by) - 1, 4, 2);
  }

  const shirtMat = new THREE.MeshStandardMaterial({
    map: makeTexture(sc),
    roughness: 0.88,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  shirtMat.name = 'chronicler-open-collar-shirt';
  const depth = (x: number, y: number): number => {
    const z = interp(y, [
      [-1.05, 0.425], [-0.95, 0.420], [-0.85, 0.397], [-0.75, 0.365],
      [-0.65, 0.329], [-0.55, 0.286], [-0.45, 0.239], [-0.35, 0.204],
      [-0.25, 0.190], [-0.18, 0.177], [-0.10, 0.145],
    ]);
    return z - 1.25 * x * x;
  };

  // Transfer skin weights from the original chest so the new shirt follows every animation.
  const candidates: number[] = [];
  for (let i = 0; i < bodyPts.length; i++) {
    if (bodyPts[i].z > 0.05 && bodyPts[i].y > -1.15 && bodyPts[i].y < 0 &&
        (regions[i] === 'shirt' || regions[i] === 'tie')) candidates.push(i);
  }

  const skinIndex = bm.geometry.attributes.skinIndex;
  const skinWeight = bm.geometry.attributes.skinWeight;
  const attach = (geo: THREE.BufferGeometry, material: THREE.Material, name: string): void => {
    const p = geo.attributes.position;
    const positions = new Float32Array(p.count * 3);
    const indices = new Uint16Array(p.count * 4);
    const weights = new Float32Array(p.count * 4);
    const cache = new Map<number, THREE.Matrix4>();
    for (let i = 0; i < p.count; i++) {
      const point = new THREE.Vector3().fromBufferAttribute(p, i);
      let nearest = candidates[0] ?? 0;
      let best = Infinity;
      for (const j of candidates) {
        const dist = point.distanceToSquared(bodyPts[j]);
        if (dist < best) {
          best = dist;
          nearest = j;
        }
      }
      let inverse = cache.get(nearest);
      if (!inverse) {
        const m = new THREE.Matrix4();
        m.elements.fill(0);
        for (let k = 0; k < 4; k++) {
          const id = skinIndex.getComponent(nearest, k);
          const w = skinWeight.getComponent(nearest, k);
          if (!w) continue;
          const bone = new THREE.Matrix4()
            .multiplyMatrices(bm.skeleton.bones[id].matrixWorld, bm.skeleton.boneInverses[id])
            .multiply(bm.bindMatrix);
          for (let e = 0; e < 16; e++) m.elements[e] += bone.elements[e] * w;
        }
        const world = new THREE.Matrix4().multiplyMatrices(bm.matrixWorld, bm.bindMatrixInverse).multiply(m);
        inverse = world.invert().multiply(anchor.matrixWorld);
        cache.set(nearest, inverse);
      }
      const local = point.clone().applyMatrix4(inverse);
      positions[i * 3] = local.x;
      positions[i * 3 + 1] = local.y;
      positions[i * 3 + 2] = local.z;
      for (let k = 0; k < 4; k++) {
        indices[i * 4 + k] = skinIndex.getComponent(nearest, k);
        weights[i * 4 + k] = skinWeight.getComponent(nearest, k);
      }
    }
    geo.computeVertexNormals();
    // Convert normals as well, using the same local transforms.
    const n = geo.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const point = new THREE.Vector3().fromBufferAttribute(p, i);
      let nearest = candidates[0] ?? 0;
      let best = Infinity;
      for (const j of candidates) {
        const dist = point.distanceToSquared(bodyPts[j]);
        if (dist < best) {
          best = dist;
          nearest = j;
        }
      }
      const inv = cache.get(nearest)!;
      const normal = new THREE.Vector3().fromBufferAttribute(n, i)
        .applyMatrix3(new THREE.Matrix3().getNormalMatrix(inv)).normalize();
      n.setXYZ(i, normal.x, normal.y, normal.z);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));
    const mesh = new THREE.SkinnedMesh(geo, material);
    mesh.name = name;
    mesh.position.copy(bm.position);
    mesh.quaternion.copy(bm.quaternion);
    mesh.scale.copy(bm.scale);
    mesh.matrix.copy(bm.matrix);
    mesh.matrixAutoUpdate = bm.matrixAutoUpdate;
    bm.parent!.add(mesh);
    mesh.bindMode = bm.bindMode;
    mesh.bind(bm.skeleton, bm.bindMatrix.clone());
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
  };

  const geometry = (ps: number[], us: number[], is: number[]): THREE.BufferGeometry => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(us, 2));
    g.setIndex(is);
    return g;
  };

  {
    const ps: number[] = [], us: number[] = [], is: number[] = [];
    const cols = 32, rows = 40;
    for (let r = 0; r <= rows; r++) {
      const y = mix(-0.115, -1.04, r / rows);
      const half = interp(y, [
        [-1.04, 0.10], [-0.90, 0.15], [-0.70, 0.20], [-0.45, 0.235],
        [-0.25, 0.235], [-0.16, 0.20], [-0.115, 0.19],
      ]);
      for (let c = 0; c <= cols; c++) {
        const x = mix(-half, half, c / cols) - 0.008;
        ps.push(x, y, depth(x, y));
        us.push(X(x) / 512, Y(y) / 1024);
      }
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c, b = a + cols + 1;
      is.push(a, b, a + 1, a + 1, b, b + 1);
    }
    attach(geometry(ps, us, is), shirtMat, 'chronicler-open-neck-shirt');
  }

  // Spread the original collar outward, leaving the upper shirt open.
  const collarChanges = new Map<number, THREE.Vector3>();
  for (let i = 0; i < bodyPts.length; i++) {
    const x = uv.getX(i) * 1024, y = uv.getY(i) * 1024;
    if (regions[i] !== 'shirt' || y < 440 || (x > 365 && x < 660)) continue;
    const p = bodyPts[i];
    const front = smooth(0.0, 0.16, p.z);
    if (front <= 0) continue;
    const inner = 1 - smooth(0.10, 0.23, Math.abs(p.x));
    const side = p.x < -0.006 ? -1 : 1;
    const q = p.clone();
    q.x += side * front * (0.025 + 0.065 * inner);
    q.z += front * 0.012;
    collarChanges.set(i, q);
  }
  deform(bm, anchor, collarChanges);
}

/** Dedicated portrait-matched appearance for The Town Chronicler. */
export function restyleChronicler(root: THREE.Object3D, headAnchor: THREE.Group): void {
  root.updateMatrixWorld(true);
  headAnchor.updateMatrixWorld(true);
  let head: THREE.SkinnedMesh | null = null;
  let body: THREE.SkinnedMesh | null = null;
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isMesh || Array.isArray(m.material)) return;
    const name = m.material.name.toLowerCase();
    if (name.includes('opacity') || name.includes('hair')) m.visible = false;
    else if (name.includes('head')) head = m;
    else if (name.includes('body')) body = m;
  });
  if (!head || !body) return;
  const hm = head as THREE.SkinnedMesh;
  const bm = body as THREE.SkinnedMesh;
  makeFace(hm);
  makeHair(hm, headAnchor);
  makeClothes(bm, headAnchor);

  // Gently lift the corners of the mouth and soften the cheeks.
  hm.geometry = hm.geometry.clone();
  const pts = pointsOf(hm, headAnchor);
  const uv = hm.geometry.attributes.uv;
  const changes = new Map<number, THREE.Vector3>();
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (uv.getY(i) > 0.64 || p.z < 0.22) continue;
    const ax = Math.abs(p.x);
    const corner = Math.exp(-(((ax - 0.080) / 0.045) ** 2) - ((p.y - 0.078) / 0.040) ** 2);
    const cheek = Math.exp(-(((ax - 0.135) / 0.060) ** 2) - ((p.y - 0.180) / 0.065) ** 2);
    if (corner < 0.01 && cheek < 0.01) continue;
    const q = p.clone();
    q.y += 0.007 * corner + 0.003 * cheek;
    q.x += Math.sign(p.x) * 0.006 * corner;
    q.z += 0.006 * cheek;
    changes.set(i, q);
  }
  deform(hm, headAnchor, changes);
}
