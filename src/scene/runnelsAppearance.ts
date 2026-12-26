import * as THREE from 'three';

type CanvasImage = HTMLImageElement | HTMLCanvasElement | ImageBitmap;

const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, v: number): number => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

function canvas(w = 1024, h = 1024): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}

function texture(c: HTMLCanvasElement, base?: THREE.Texture): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = base?.flipY ?? false;
  t.wrapS = base?.wrapS ?? THREE.RepeatWrapping;
  t.wrapT = base?.wrapT ?? THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function copyTexture(base: THREE.Texture): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const out = canvas();
  out[1].drawImage(base.image as CanvasImage, 0, 0, 1024, 1024);
  return out;
}

function hairTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(1024, 512);
  ctx.fillStyle = '#5f3d2b';
  ctx.fillRect(0, 0, 1024, 512);
  let seed = 1880;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * 1024;
    const gray = rnd() < 0.055;
    const light = rnd() > 0.5;
    ctx.strokeStyle = gray ? 'rgba(177,153,128,0.32)'
      : light ? 'rgba(151,108,75,0.25)' : 'rgba(65,40,27,0.22)';
    ctx.lineWidth = 0.7 + rnd() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (rnd() - 0.5) * 8, 512);
    ctx.stroke();
  }
  return texture(c);
}

function pointInPolygon(x: number, y: number, pts: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Recolor the naturally swept-back hair and warm the mature face of the f002 model. */
function makeHeadTexture(base: THREE.Texture): THREE.CanvasTexture {
  const [c, ctx] = copyTexture(base);
  const data = ctx.getImageData(0, 0, 1024, 1024);
  const d = data.data;
  for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) {
    const i = (y * 1024 + x) * 4;
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    const features =
      (x > 385 && x < 640 && y > 235 && y < 320) ||
      (x > 440 && x < 585 && y > 380 && y < 440);
    const innerAtlas =
      (x < 145 && y > 635) ||
      (x >= 125 && x < 215 && y > 680 && y < 825) ||
      (x >= 125 && x < 345 && y >= 835) ||
      (x < 345 && y > 885);
    if (innerAtlas) continue;

    // Remove the thin necklace chain painted across the neck.
    if (y > 555 && y < 745 && r > 70) {
      const saturation = Math.max(r, g, b) - Math.min(r, g, b);
      if (saturation < 48) {
        let found = false;
        for (const dy of [-12, 12, -18, 18, -24, 24]) {
          const j = (clamp(y + dy, 0, 1023) * 1024 + x) * 4;
          const rr = d[j], gg = d[j + 1], bb = d[j + 2];
          if (rr > 110 && rr - bb > 55) {
            d[i] = rr; d[i + 1] = gg; d[i + 2] = bb;
            found = true;
            break;
          }
        }
        if (found) continue;
      }
    }

    const hair = features || (y > 510 && y < 640) ? 0 : 1 - smooth(65, 125, lum);
    const v = clamp(lum / 35, 0, 2.2);
    const visible = smooth(0, 8, lum);
    // Warm chestnut with a few subtle silver strands at the temples.
    const temple = Math.exp(-(((Math.abs(x - 512) - 235) / 100) ** 2) - ((y - 245) / 100) ** 2);
    const silver = temple * 0.16 * smooth(0.8, 1.8, v);
    const hr = mix(88 + 27 * v, 165, silver) * visible;
    const hg = mix(55 + 21 * v, 137, silver) * visible;
    const hb = mix(36 + 15 * v, 113, silver) * visible;

    let sr = r, sg = g, sb = b;
    if (r > 85 && r > g * 1.08 && g > b * 0.95) {
      sr = r * 1.02 + 5;
      sg = g * 1.015 + 3;
      sb = b * 0.99 + 2;
      for (const cx of [405, 620]) {
        const q = Math.exp(-(((x - cx) / 65) ** 2 + ((y - 365) / 48) ** 2));
        sr += 6 * q;
        sg -= 3 * q;
        sb -= 2 * q;
      }
      if (x > 455 && x < 570 && y > 390 && y < 430 && r > g * 1.4) {
        sr = mix(sr, 164, 0.25);
        sg = mix(sg, 99, 0.25);
        sb = mix(sb, 88, 0.25);
      }
    } else if (features && y < 270 && lum < 110) {
      // Softer brown eyebrows.
      sr = mix(r, 112, 0.25);
      sg = mix(g, 78, 0.25);
      sb = mix(b, 55, 0.25);
    }
    d[i] = clamp(mix(sr, hr, hair), 0, 255);
    d[i + 1] = clamp(mix(sg, hg, hair), 0, 255);
    d[i + 2] = clamp(mix(sb, hb, hair), 0, 255);
  }
  ctx.putImageData(data, 0, 0);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.filter = 'blur(1.2px)';
  const line = (points: [number, number][], alpha: number, width = 2): void => {
    ctx.strokeStyle = 'rgba(112,70,49,' + alpha + ')';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    ctx.quadraticCurveTo(points[1][0], points[1][1], points[2][0], points[2][1]);
    ctx.stroke();
  };
  for (const s of [-1, 1]) {
    const X = (x: number) => 512 + s * (x - 512);
    line([[X(545), 365], [X(565), 392], [X(568), 430]], 0.16, 3);
    line([[X(400), 283], [X(386), 278], [X(376), 274]], 0.15, 2);
    line([[X(399), 292], [X(384), 294], [X(374), 297]], 0.12, 2);
  }
  line([[455, 211], [512, 206], [570, 211]], 0.09, 2);
  ctx.restore();
  return texture(c, base);
}

/** Dedicated atlas: whole clothing regions are recolored, without per-pixel skin guesses. */
function makeBodyTexture(base: THREE.Texture): THREE.CanvasTexture {
  const [c, ctx] = copyTexture(base);
  const data = ctx.getImageData(0, 0, 1024, 1024);
  const d = data.data;
  const blouse: [number, number][] = [
    [478, 397], [512, 391], [546, 397], [568, 414], [577, 445],
    [575, 495], [563, 525], [540, 550], [512, 569],
    [485, 550], [463, 525], [450, 495], [447, 445], [455, 414],
  ];
  for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) {
    const i = (y * 1024 + x) * 4;
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const corner = (x < 340 || x > 684) && (y < 300 || y > 760);
    const skin = r > g * 1.12 && g > b * 1.05 && r > 75;
    if (corner && skin) continue;
    // Shoes.
    if (y < 140 && ((x > 185 && x < 340) || (x > 680 && x < 840))) continue;

    const inBlouse = pointInPolygon(x, y, blouse) ||
      (x >= 300 && x <= 725 && y >= 765 && y < 910);
    if (inBlouse) {
      const shade = 0.76 + 0.24 * clamp(lum / 0.85);
      d[i] = 248 * shade;
      d[i + 1] = 239 * shade;
      d[i + 2] = 216 * shade;
      continue;
    }
    const lower = ((x < 345 || x > 678) && y >= 515 && y < 785) ||
      (x >= 290 && x <= 740 && y >= 900);
    if (lower) {
      const shade = 0.55 + clamp(lum * 2) * 0.6;
      d[i] = 76 * shade; d[i + 1] = 35 * shade; d[i + 2] = 40 * shade;
      continue;
    }
    const shade = clamp(0.35 + lum * 0.95, 0.25, 1.3);
    d[i] = clamp(112 * shade, 0, 255);
    d[i + 1] = clamp(48 * shade, 0, 255);
    d[i + 2] = clamp(55 * shade, 0, 255);
  }
  ctx.putImageData(data, 0, 0);
  return texture(c, base);
}

function findBone(root: THREE.Object3D, name: string): THREE.Object3D | null {
  let found: THREE.Object3D | null = null;
  root.traverse((o) => {
    if (!found && o.name.replace(/[ _]/g, '').toLowerCase() === ('Bip01' + name).toLowerCase()) found = o;
  });
  return found;
}

/** Restyle only Circuit Clerk Mary Y. Runnels; shared models and other NPCs remain unchanged. */
function makeRunnelsScalpPatch(head: THREE.SkinnedMesh, anchor: THREE.Group): THREE.BufferGeometry | null {
  const index = head.geometry.index;
  if (!index) return null;
  head.updateMatrixWorld(true);
  anchor.updateMatrixWorld(true);
  const inv = anchor.matrixWorld.clone().invert();
  const count = head.geometry.attributes.position.count;
  const welded = new Map<string, number>();
  const points: THREE.Vector3[] = [];
  const ids: number[] = [];
  for (let i = 0; i < count; i++) {
    const p = head.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(head.matrixWorld).applyMatrix4(inv);
    const key = [p.x, p.y, p.z].map((v) => Math.round(v * 10000)).join(',');
    let id = welded.get(key);
    if (id === undefined) {
      id = points.length;
      points.push(p);
      welded.set(key, id);
    }
    ids.push(id);
  }
  const edges = new Map<string, { a: number; b: number; n: number }>();
  for (let t = 0; t < index.count; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = ids[index.getX(t + k)], b = ids[index.getX(t + (k + 1) % 3)];
      const key = a < b ? a + ':' + b : b + ':' + a;
      const e = edges.get(key);
      if (e) e.n++;
      else edges.set(key, { a, b, n: 1 });
    }
  }
  const adjacent = new Map<number, number[]>();
  for (const e of edges.values()) {
    if (e.n !== 1) continue;
    if (![e.a, e.b].every((i) => points[i].z < -0.15 && points[i].y > 0.30)) continue;
    for (const [a, b] of [[e.a, e.b], [e.b, e.a]]) {
      const list = adjacent.get(a) ?? [];
      list.push(b);
      adjacent.set(a, list);
    }
  }
  if (adjacent.size < 3) return null;
  const start = adjacent.keys().next().value as number;
  const loop: number[] = [start];
  let prev = -1, current = start;
  for (let k = 0; k < adjacent.size; k++) {
    const next = (adjacent.get(current) ?? []).find((n) => n !== prev);
    if (next === undefined || next === start) break;
    loop.push(next);
    prev = current;
    current = next;
  }
  if (loop.length < 3) return null;
  const boundary = loop.map((i) => points[i].clone());
  const center = new THREE.Vector3();
  for (const p of boundary) center.add(p);
  center.divideScalar(boundary.length);

  // Extend the patch slightly beyond the opening so its edge sits over the scalp.
  const cranium = new THREE.Vector3(0, 0.36, 0.035);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const rings = 5;
  const add = (p: THREE.Vector3): void => {
    positions.push(p.x, p.y, p.z);
    uvs.push(0.5 + p.x * 2, 0.5 + p.y * 2);
  };
  const middle = center.clone().addScaledVector(center.clone().sub(cranium).normalize(), 0.009);
  add(middle);
  for (let r = 1; r <= rings; r++) {
    const t = r / rings;
    for (const b of boundary) {
      const outer = b.clone().addScaledVector(b.clone().sub(center), 0.20);
      const p = center.clone().lerp(outer, t);
      const normal = p.clone().sub(cranium).normalize();
      p.addScaledVector(normal, 0.003 + 0.006 * (1 - t * t));
      add(p);
    }
  }
  const n = boundary.length;
  for (let j = 0; j < n; j++) indices.push(0, 1 + j, 1 + (j + 1) % n);
  for (let r = 1; r < rings; r++) {
    for (let j = 0; j < n; j++) {
      const a = 1 + (r - 1) * n + j;
      const b = 1 + (r - 1) * n + (j + 1) % n;
      const c = a + n, d = b + n;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function restyleRunnels(
  root: THREE.Object3D,
  headAnchor: THREE.Group,
  chestBone: THREE.Object3D | null,
): void {
  root.updateMatrixWorld(true);
  headAnchor.updateMatrixWorld(true);

  let head: THREE.SkinnedMesh | null = null;
  let body: THREE.SkinnedMesh | null = null;
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isMesh || Array.isArray(m.material)) return;
    const name = m.material.name.toLowerCase();
    if (name.includes('opacity') || name.includes('hair')) {
      m.visible = false;
    } else if (name.includes('head')) {
      head = m;
    } else if (name.includes('body')) {
      body = m;
    }
  });
  if (!head || !body) return;
  const hm = head as THREE.SkinnedMesh;
  const bm = body as THREE.SkinnedMesh;
  const headMat = hm.material as THREE.MeshStandardMaterial;
  const bodyMat = bm.material as THREE.MeshStandardMaterial;
  if (!headMat.map || !bodyMat.map) return;

  headMat.map = makeHeadTexture(headMat.map);
  headMat.roughness = 0.72;
  headMat.needsUpdate = true;

  bodyMat.map = makeBodyTexture(bodyMat.map);
  bodyMat.color.set(0xffffff);
  bodyMat.roughness = 0.88;
  bodyMat.metalness = 0;
  bodyMat.polygonOffset = false;
  bodyMat.needsUpdate = true;

  // Remove the separate ponytail and modern necklace, preserving the natural scalp hair.
  if (hm.geometry.index && hm.geometry.attributes.uv) {
    hm.geometry = hm.geometry.clone();
    const idx = hm.geometry.index!;
    const uv = hm.geometry.attributes.uv;
    const invHead = headAnchor.matrixWorld.clone().invert();
    const removed = (i: number): boolean => {
      const x = uv.getX(i) * 1024, y = uv.getY(i) * 1024;
      const p = hm.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(hm.matrixWorld).applyMatrix4(invHead);
      const ponytail = y > 665 && p.z < -0.19 && (
        (x >= 460 && y >= 838) ||
        (x >= 192 && x <= 468 && y >= 740 && y <= 952) ||
        (x >= 750 && y >= 670 && y <= 842)
      );
      const necklace = x >= 148 && x <= 187 && y >= 712 && y <= 785 && p.y < -0.25;
      return ponytail || necklace;
    };
    const kept: number[] = [];
    for (let t = 0; t < idx.count; t += 3) {
      const a = idx.getX(t), b = idx.getX(t + 1), c = idx.getX(t + 2);
      if (removed(a) && removed(b) && removed(c)) continue;
      kept.push(a, b, c);
    }
    hm.geometry.setIndex(kept);
  }

  // Close the opening left at the back of the scalp by removing the ponytail.
  const scalpPatch = makeRunnelsScalpPatch(hm, headAnchor);

  const hairMat = new THREE.MeshStandardMaterial({
    map: hairTexture(),
    color: 0xffffff,
    roughness: 0.68,
    metalness: 0,
  });
  hairMat.name = 'runnels-pinned-hair';
  const hair = new THREE.Group();
  hair.name = 'runnels-low-chignon';
  headAnchor.add(hair);
  if (scalpPatch) {
    const patchMat = hairMat.clone();
    patchMat.side = THREE.DoubleSide;
    patchMat.color.set(0xffffff);
    patchMat.emissive.set(0x2a190f);
    const patch = new THREE.Mesh(scalpPatch, patchMat);
    patch.name = 'runnels-scalp-hair-patch';
    hair.add(patch);
  }

  const bun = new THREE.Group();
  bun.position.set(0.015, 0.055, -0.235);
  bun.rotation.x = -0.12;
  hair.add(bun);

  // A flattened oval chignon formed from softly twisted, overlapping rolls.
  const coreGeo = new THREE.SphereGeometry(1, 48, 32);
  coreGeo.scale(0.205, 0.145, 0.105);
  bun.add(new THREE.Mesh(coreGeo, hairMat));

  for (let k = 0; k < 3; k++) {
    const points: THREE.Vector3[] = [];
    for (let j = 0; j < 64; j++) {
      const a = (j / 64) * Math.PI * 2;
      const scale = 0.48 + k * 0.25;
      points.push(new THREE.Vector3(
        Math.cos(a) * 0.19 * scale,
        Math.sin(a) * 0.125 * scale,
        -0.035 - (0.075 - k * 0.025) + 0.012 * Math.sin(a * 2 + k),
      ));
    }
    const curve = new THREE.CatmullRomCurve3(points, true);
    const tube = new THREE.TubeGeometry(curve, 96, 0.047 - k * 0.004, 12, true);
    // Align the strand texture along each rolled section.
    const tuv = tube.attributes.uv;
    for (let j = 0; j < tuv.count; j++) tuv.setXY(j, tuv.getY(j), tuv.getX(j));
    bun.add(new THREE.Mesh(tube, hairMat));
  }

  // Two understated tortoiseshell pins.
  const pinMat = new THREE.MeshStandardMaterial({ color: 0x8b6035, roughness: 0.4 });
  for (const s of [-1, 1]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 8), pinMat);
    pin.position.set(s * 0.15, 0.075, -0.09);
    pin.rotation.z = s * 0.95;
    bun.add(pin);
  }

  const inv = headAnchor.matrixWorld.clone().invert();
  const bodyPoints: THREE.Vector3[] = [];
  const bp = bm.geometry.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    bodyPoints.push(bm.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(bm.matrixWorld).applyMatrix4(inv));
  }

  // Small cameo brooch at the ivory blouse collar.
  if (chestBone) {
    const arr: number[] = [];
    bodyPoints.forEach((p) => arr.push(p.x, p.y, p.z));
    const surfaceGeo = new THREE.BufferGeometry();
    surfaceGeo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    if (bm.geometry.index) surfaceGeo.setIndex(bm.geometry.index.clone());
    const surfaceMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const surface = new THREE.Mesh(surfaceGeo, surfaceMat);
    surface.updateMatrixWorld(true);
    const ray = new THREE.Raycaster(new THREE.Vector3(-0.015, -0.57, 1.5), new THREE.Vector3(0, 0, -1));
    const hits = ray.intersectObject(surface, false);
    const z = hits.length ? hits[0].point.z : 0.34;

    const brooch = new THREE.Group();
    brooch.name = 'runnels-cameo-brooch';
    brooch.position.set(-0.015, -0.57, z + 0.018);
    const gold = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0xb99552, roughness: 0.38, metalness: 0.45 }),
    );
    gold.scale.set(0.034, 0.043, 0.014);
    const cameo = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0xeee0c4, roughness: 0.5 }),
    );
    cameo.position.z = 0.011;
    cameo.scale.set(0.023, 0.031, 0.010);
    brooch.add(gold, cameo);
    headAnchor.add(brooch);
    headAnchor.updateMatrixWorld(true);
    chestBone.attach(brooch);
    surfaceGeo.dispose();
    surfaceMat.dispose();
  }

  // Long pleated wool skirt, replacing the modern trousers of the base model.
  const pelvis = findBone(root, 'Pelvis');
  if (pelvis) {
    const cols = 96, rows = 20;
    const vertices: number[] = [], uvs: number[] = [], indices: number[] = [];
    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      const y = mix(-1.65, -4.30, t);
      const cx = mix(-0.015, -0.10, t);
      const rx = mix(0.49, 0.69, smooth(0, 1, t));
      const rz = mix(0.46, 0.55, smooth(0, 1, t));
      for (let c = 0; c <= cols; c++) {
        const a = (c / cols) * Math.PI * 2;
        const pleat = Math.cos(a * 16) * mix(0.008, 0.035, t);
        vertices.push(cx + Math.sin(a) * (rx + pleat), y, -0.015 + Math.cos(a) * (rz + pleat));
        uvs.push(c / cols, t);
      }
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + cols + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const skirt = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: 0x49272c, roughness: 0.9, side: THREE.DoubleSide,
    }));
    skirt.name = 'runnels-pleated-skirt';
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    headAnchor.add(skirt);
    headAnchor.updateMatrixWorld(true);
    pelvis.attach(skirt);

    // Hide trousers and bare legs beneath the skirt, keeping the shoes.
    if (bm.geometry.index && bm.geometry.attributes.uv) {
      bm.geometry = bm.geometry.clone();
      const idx = bm.geometry.index!;
      const uv = bm.geometry.attributes.uv;
      const hidden = (i: number): boolean => {
        const x = uv.getX(i) * 1024, y = uv.getY(i) * 1024;
        const p = bodyPoints[i];
        if (p.y < -4.30 || p.y > -1.72) return false;
        return ((x < 345 || x > 678) && y >= 515) ||
          (x >= 290 && x <= 740 && y >= 900);
      };
      const kept: number[] = [];
      for (let t = 0; t < idx.count; t += 3) {
        const a = idx.getX(t), b = idx.getX(t + 1), c = idx.getX(t + 2);
        if ((hidden(a) || hidden(b) || hidden(c)) &&
          [a, b, c].every((i) => bodyPoints[i].y < -1.72 && bodyPoints[i].y > -4.32)) continue;
        kept.push(a, b, c);
      }
      bm.geometry.setIndex(kept);
    }
  }

  hair.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
}
