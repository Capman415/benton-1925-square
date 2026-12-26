import * as THREE from 'three';

const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
function smooth(a: number, b: number, v: number): number {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}

interface Surface {
  mesh: THREE.SkinnedMesh;
  material: THREE.MeshStandardMaterial;
  points: THREE.Vector3[];
  triangles: number[];
}

function surfaces(root: THREE.Object3D, anchor: THREE.Object3D): {
  head: Surface | null;
  body: Surface | null;
  cards: THREE.MeshStandardMaterial[];
} {
  root.updateMatrixWorld(true);
  anchor.updateMatrixWorld(true);
  const inv = anchor.matrixWorld.clone().invert();
  let head: Surface | null = null;
  let body: Surface | null = null;
  const cards: THREE.MeshStandardMaterial[] = [];
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isMesh || Array.isArray(m.material)) return;
    const mat = m.material as THREE.MeshStandardMaterial;
    const name = mat.name.toLowerCase();
    if (name.includes('opacity') || name.includes('hair')) {
      cards.push(mat);
      return;
    }
    if (!name.includes('head') && !name.includes('body')) return;
    const pos = m.geometry.attributes.position;
    const points: THREE.Vector3[] = [];
    for (let i = 0; i < pos.count; i++) {
      points.push(m.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(m.matrixWorld).applyMatrix4(inv));
    }
    const triangles: number[] = [];
    const idx = m.geometry.index;
    const count = idx ? idx.count : pos.count;
    for (let i = 0; i < count; i++) triangles.push(idx ? idx.getX(i) : i);
    const s = { mesh: m, material: mat, points, triangles };
    if (name.includes('head')) head = s;
    else body = s;
  });
  return { head, body, cards };
}

/** Outermost intersection with a prepared triangle list. */
function caster(s: Surface, keep: (a: number, b: number, c: number) => boolean) {
  const tris: number[] = [];
  for (let i = 0; i < s.triangles.length; i += 3) {
    const a = s.triangles[i], b = s.triangles[i + 1], c = s.triangles[i + 2];
    if (keep(a, b, c)) tris.push(a, b, c);
  }
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  const p = new THREE.Vector3(), t = new THREE.Vector3(), q = new THREE.Vector3();
  return (origin: THREE.Vector3, dir: THREE.Vector3): number | null => {
    let best = -1;
    for (let i = 0; i < tris.length; i += 3) {
      const a = s.points[tris[i]], b = s.points[tris[i + 1]], c = s.points[tris[i + 2]];
      e1.subVectors(b, a);
      e2.subVectors(c, a);
      p.crossVectors(dir, e2);
      const det = e1.dot(p);
      if (Math.abs(det) < 1e-10) continue;
      const inv = 1 / det;
      t.subVectors(origin, a);
      const u = t.dot(p) * inv;
      if (u < -1e-6 || u > 1.000001) continue;
      q.crossVectors(t, e1);
      const v = dir.dot(q) * inv;
      if (v < -1e-6 || u + v > 1.000001) continue;
      const dist = e2.dot(q) * inv;
      if (dist > best) best = dist;
    }
    return best >= 0 ? best : null;
  };
}

function canvasTexture(c: HTMLCanvasElement, base?: THREE.Texture): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = base?.flipY ?? false;
  if (base) {
    t.wrapS = base.wrapS;
    t.wrapT = base.wrapT;
  }
  t.anisotropy = 4;
  return t;
}

function copyAtlas(base: THREE.Texture): [HTMLCanvasElement, CanvasRenderingContext2D, ImageData] {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(base.image as HTMLImageElement | HTMLCanvasElement, 0, 0, 1024, 1024);
  return [c, ctx, ctx.getImageData(0, 0, 1024, 1024)];
}

// Angle from the front of the face (degrees) to the natural hairline height.
const HAIRLINE: ReadonlyArray<readonly [number, number]> = [
  [0, 0.478],
  [25, 0.474],
  [45, 0.452],
  [60, 0.412],
  [69, 0.365],
  [75, 0.292], // short sideburn in front of the ear
  [81, 0.350],
  [88, 0.388], // above the ear
  [105, 0.386],
  [118, 0.320],
  [135, 0.230],
  [155, 0.170],
  [180, 0.150],
];

function hairline(angle: number): number {
  let a = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) * 180 / Math.PI;
  a = Math.min(180, a);
  for (let i = 0; i < HAIRLINE.length - 1; i++) {
    const [a0, y0] = HAIRLINE[i], [a1, y1] = HAIRLINE[i + 1];
    if (a <= a1) {
      const t = (a - a0) / (a1 - a0);
      return y0 + (y1 - y0) * t;
    }
  }
  return 0.15;
}

export interface FittedHair {
  /** sRGB color of the hair strands. */
  color: number;
  style?: 'side-part' | 'slicked';
  center?: [number, number, number];
  /** Lower edge of a hat, in head-anchor coordinates. */
  hat?: { baseY: number; tilt: number; centerZ: number };
  name?: string;
  reversePart?: boolean;
  lowerNape?: boolean;
}

/** S. C. D. Rea: fitted, side-parted gray-brown hair based on his archival portrait. */
export function addReaHair(root: THREE.Object3D, anchor: THREE.Group): void {
  addFittedHair(root, anchor);
}

export function addFittedHair(root: THREE.Object3D, anchor: THREE.Group, options?: FittedHair): void {
  const { head } = surfaces(root, anchor);
  if (!head) return;
  const uv = head.mesh.geometry.attributes.uv;
  const center = options?.center
    ? new THREE.Vector3(...options.center)
    : new THREE.Vector3(-0.012, 0.365, 0.035);
  const style = options?.style ?? 'side-part';
  const cast = caster(head, (a, b, c) => {
    if (uv && (uv.getY(a) > 0.64 || uv.getY(b) > 0.64 || uv.getY(c) > 0.64)) return false;
    return Math.max(head.points[a].y, head.points[b].y, head.points[c].y) > 0.08;
  });

  const direction = (phi: number, a: number): THREE.Vector3 =>
    new THREE.Vector3(Math.sin(phi) * Math.sin(a), Math.cos(phi), Math.sin(phi) * Math.cos(a));

  const scalp = (phi: number, a: number): THREE.Vector3 => {
    const d = direction(phi, a);
    const hit = cast(center, d);
    if (hit !== null) return center.clone().addScaledVector(d, hit);
    // Fallback ellipsoid only if a ray misses the scalp.
    const r = 1 / Math.sqrt((d.x / 0.27) ** 2 + (d.y / 0.326) ** 2 + (d.z / 0.33) ** 2);
    return center.clone().addScaledVector(d, r);
  };

  const cols = 96, rows = 26;
  const positions: number[] = [], uvs: number[] = [], colors: number[] = [], indices: number[] = [];

  for (let c = 0; c <= cols; c++) {
    const a = -Math.PI + (c / cols) * Math.PI * 2;
    let line = hairline(a);
    if (options?.lowerNape) {
      const deg = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 180 / Math.PI;
      line -= 0.065 * smooth(105, 155, deg);
    }
    let lo = 0, hi = 2.65;
    for (let k = 0; k < 9; k++) {
      const mid = (lo + hi) / 2;
      if (scalp(mid, a).y > line) lo = mid;
      else hi = mid;
    }
    const end = (lo + hi) / 2;
    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      const base = scalp(end * t, a);
      const d = base.clone().sub(center).normalize();

      // A neat part on his left, with the longer hair swept across and back.
      const top = smooth(0.40, 0.60, base.y);
      const side = options?.reversePart ? -1 : 1;
      const partX = side * (0.095 + (base.z - 0.03) * 0.08);
      const part = (style === 'side-part' ? 1 : 0) * Math.exp(-(((base.x - partX) / 0.025) ** 2)) * smooth(0.43, 0.52, base.y) * smooth(-0.22, -0.02, base.z);
      const sweep = Math.sin((base.x + 0.32) * 37 + (base.z + 0.3) * 16 + base.y * 8);
      const edge = smooth(0, 0.13, 1 - t);
      const volume = 0.013 + 0.030 * top + 0.014 * top * smooth(-0.25, 0.30, base.z);
      let thickness = 0.0035 + edge * (volume - 0.020 * part + 0.0035 * sweep);
      if (options?.hat) {
        const h = options.hat;
        const hatEdge = h.baseY - Math.tan(h.tilt) * (base.z - h.centerZ);
        const tucked = smooth(hatEdge - 0.065, hatEdge - 0.005, base.y);
        thickness = thickness * (1 - tucked) + 0.003 * tucked;
      }
      const p = base.addScaledVector(d, thickness);
      const index = r * (cols + 1) + c;
      positions[index * 3] = p.x;
      positions[index * 3 + 1] = p.y;
      positions[index * 3 + 2] = p.z;
      // Strands run from the forehead over the crown toward the back.
      const across = Math.atan2(p.x - center.x, p.y - center.y);
      const frontTop = smooth(0.12, 0.34, p.z) * smooth(0.42, 0.56, p.y);
      uvs[index * 2] = 0.5 + across / Math.PI + 0.10 * (p.z - center.z) + frontTop * 0.12 * (p.y - 0.5) / 0.2;
      uvs[index * 2 + 1] = 0.5 + (p.z - center.z) * 1.4;
      const shade = (1 - 0.55 * part) * (0.94 + 0.06 * sweep);
      colors[index * 3] = shade;
      colors[index * 3 + 1] = shade;
      colors[index * 3 + 2] = shade;
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = (r + 1) * (cols + 1) + c;
      const d = a + 1;
      const e = b + 1;
      if (r > 0) indices.push(a, b, d);
      indices.push(b, e, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const normals = geo.attributes.normal as THREE.BufferAttribute;
  for (let r = 0; r <= rows; r++) {
    const a = r * (cols + 1), b = a + cols;
    const n = new THREE.Vector3().fromBufferAttribute(normals, a)
      .add(new THREE.Vector3().fromBufferAttribute(normals, b)).normalize();
    normals.setXYZ(a, n.x, n.y, n.z);
    normals.setXYZ(b, n.x, n.y, n.z);
  }
  for (let c = 0; c <= cols; c++) normals.setXYZ(c, 0, 1, 0);

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const color = options?.color ?? 0x8b8070;
  const rgb = [(color >> 16) & 255, (color >> 8) & 255, color & 255];
  const tone = (factor: number, alpha = 1): string => {
    const c = rgb.map((v) => Math.round(clamp(factor > 1 ? v + (255 - v) * (factor - 1) : v * factor, 0, 255)));
    return 'rgba(' + c.join(',') + ',' + alpha + ')';
  };
  ctx.fillStyle = options ? tone(1) : '#8b8070';
  ctx.fillRect(0, 0, 1024, 512);
  let seed = 1911;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * 1024;
    const y = rnd() * 512;
    const len = 100 + rnd() * 350;
    const light = rnd() > 0.48;
    ctx.strokeStyle = options
        ? (light ? tone(1.25, 0.48) : tone(0.62, 0.40))
        : (light ? 'rgba(190,181,164,0.48)' : 'rgba(83,73,61,0.40)');
    ctx.lineWidth = 0.8 + rnd() * 2.0;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 18, y + len * 0.3, x + 30, y + len * 0.7, x + 24, y + len);
    ctx.stroke();
  }
  const tex = canvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale: 0.0015,
    vertexColors: true,
    roughness: 0.78,
    metalness: 0,
  });
  mat.name = options ? (options.name ?? 'fitted') + '-' + style + '-hair' : 'rea-side-parted-hair';
  if (options?.lowerNape && head.material.map) {
    // Match the workwear model's original side and nape hair to the new full hair.
    const base = head.material.map;
    const [atlas, actx, data] = copyAtlas(base);
    const d = data.data;
    for (let y = 0; y < 650; y++) for (let x = 0; x < 1024; x++) {
      const i = (y * 1024 + x) * 4;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (r + g + b < 12) continue;
      const face = x > 300 && x < 724 && y > 205;
      if (face) continue;
      const hair = (1 - smooth(85, 125, lum)) * (1 - smooth(470, 510, y));
      const detail = clamp(0.78 + lum / 180, 0.78, 1.15);
      d[i] = r * (1 - hair) + clamp(rgb[0] * detail, 0, 255) * hair;
      d[i + 1] = g * (1 - hair) + clamp(rgb[1] * detail, 0, 255) * hair;
      d[i + 2] = b * (1 - hair) + clamp(rgb[2] * detail, 0, 255) * hair;
    }
    actx.putImageData(data, 0, 0);
    head.material.map = canvasTexture(atlas, base);
    head.material.needsUpdate = true;
  }

  const hair = new THREE.Mesh(geo, mat);
  hair.name = options ? (options.name ?? 'fitted') + '-1920s-hair' : 'rea-1920s-hair';
  hair.castShadow = true;
  hair.receiveShadow = true;
  anchor.add(hair);
}

/** Give the Town Chronicler's entire scalp the same salt-and-pepper color as his hair cards. */
export function restyleChroniclerHair(root: THREE.Object3D): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || Array.isArray(mesh.material)) return;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    if (!mat.name.toLowerCase().includes('head') || !mat.map) return;
    const base = mat.map;
    const [c, ctx, data] = copyAtlas(base);
    const d = data.data;
    for (let y = 0; y < 650; y++) for (let x = 0; x < 1024; x++) {
      const i = (y * 1024 + x) * 4;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      // Preserve eyebrows and eyes.
      if (y > 232 && x > 385 && x < 640) continue;
      const hair = (1 - smooth(65, 125, lum)) * (1 - smooth(500, 525, y));
      const gray = 112 + Math.min(1, lum / 65) * 58;
      d[i] = r * (1 - hair) + (gray + 3) * hair;
      d[i + 1] = g * (1 - hair) + (gray + 1) * hair;
      d[i + 2] = b * (1 - hair) + (gray - 3) * hair;
    }
    ctx.putImageData(data, 0, 0);
    mat.map = canvasTexture(c, base);
    mat.needsUpdate = true;
  });
}

/** Dedicated navy pinstripe suit, silver-gray hair, and a formal Homburg for Roy C. Martin. */
export function restyleMartin(
  root: THREE.Object3D,
  anchor: THREE.Group,
  hat: { baseY: number; centerZ: number; rx: number; rz: number; crownTop: number },
): void {
  const { head, body, cards } = surfaces(root, anchor);

  if (body?.material.map) {
    const base = body.material.map;
    const [c, ctx, data] = copyAtlas(base);
    const d = data.data;
    for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) {
      const i = (y * 1024 + x) * 4;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      if (r + g + b < 12) continue;

      // Preserve hands and shoes at the bottom of the atlas.
      if (y >= 845) {
        const tie = (x >= 375 && x <= 510 && y >= 875 && y <= 970) ||
          (x >= 518 && x <= 602 && y >= 958 && y <= 1018);
        if (tie && b >= r * 0.9) {
          const s = 0.65 + lum * 1.3;
          d[i] = clamp(126 * s, 0, 255);
          d[i + 1] = clamp(35 * s, 0, 255);
          d[i + 2] = clamp(43 * s, 0, 255);
        }
        continue;
      }

      // Shirt front, cuffs, and both halves of the folded collar.
      const shirtArea =
        (x > 450 && x < 575 && y > 425 && y < 575) ||
        (((x > 280 && x < 350) || (x > 675 && x < 745)) && y > 175 && y < 325) ||
        (((x > 250 && x < 380) || (x > 645 && x < 775)) && y > 435 && y < 640);
      if (shirtArea && lum > 0.27) {
        const s = 0.78 + 0.22 * clamp(lum / 0.7);
        d[i] = 239 * s; d[i + 1] = 230 * s; d[i + 2] = 207 * s;
        continue;
      }

      const shade = clamp(0.62 + lum * 2.0, 0.45, 1.45);
      const stripe = x % 16 === 0 ? 0.48 : 0;
      d[i] = clamp((39 + 65 * stripe) * shade, 0, 255);
      d[i + 1] = clamp((66 + 65 * stripe) * shade, 0, 255);
      d[i + 2] = clamp((112 + 62 * stripe) * shade, 0, 255);
    }
    ctx.putImageData(data, 0, 0);
    body.material.map = canvasTexture(c, base);
    body.material.color.set(0xffffff);
    body.material.needsUpdate = true;
  }

  if (head?.material.map) {
    const base = head.material.map;
    const [c, ctx, data] = copyAtlas(base);
    const d = data.data;
    for (let y = 0; y < 650; y++) for (let x = 0; x < 1024; x++) {
      const i = (y * 1024 + x) * 4;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (r + g + b < 15) continue;
      const eyes = y > 245 && y < 325 && x > 360 && x < 665;
      if (eyes) continue;
      const hair = (1 - smooth(65, 125, lum)) * (1 - smooth(430, 465, y));
      // Warm, slightly deeper complexion.
      const sr = r * 0.91, sg = g * 0.84, sb = b * 0.77;
      const gray = 112 + Math.min(1, lum / 90) * 65;
      d[i] = sr * (1 - hair) + (gray + 5) * hair;
      d[i + 1] = sg * (1 - hair) + gray * hair;
      d[i + 2] = sb * (1 - hair) + (gray - 6) * hair;
    }
    ctx.putImageData(data, 0, 0);
    head.material.map = canvasTexture(c, base);
    head.material.needsUpdate = true;
  }

  for (const card of cards) {
    if (!card.map) continue;
    const base = card.map;
    const [c, ctx, data] = copyAtlas(base);
    const d = data.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
      const v = 120 + Math.min(1, lum * 2) * 65;
      d[i] = v + 4; d[i + 1] = v; d[i + 2] = v - 6;
    }
    ctx.putImageData(data, 0, 0);
    card.map = canvasTexture(c, base);
    card.color.set(0xffffff);
    card.needsUpdate = true;
  }

  const group = new THREE.Group();
  group.name = 'roy-c-martin-homburg';
  group.position.set(0, hat.baseY + 0.015, hat.centerZ);
  group.rotation.x = -0.025;
  anchor.add(group);
  const felt = new THREE.MeshStandardMaterial({ color: 0xb8b2a3, roughness: 0.88, side: THREE.DoubleSide });
  const ribbon = new THREE.MeshStandardMaterial({ color: 0x702b35, roughness: 0.65, side: THREE.DoubleSide });
  const h = Math.max(0.34, hat.crownTop - hat.baseY + 0.065);

  const lathe = (profile: [number, number][], material: THREE.Material): THREE.Mesh => {
    const geo = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 48);
    const m = new THREE.Mesh(geo, material);
    m.scale.set(hat.rx, 1, hat.rz);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    return m;
  };
  lathe([
    [1.04, 0], [1.06, 0.08], [1.04, h * 0.48], [0.98, h * 0.72],
    [0.86, h * 0.88], [0.64, h * 0.97], [0.36, h * 0.96],
    [0.15, h * 0.91], [0, h * 0.90],
  ], felt);
  lathe([
    [0.98, 0.005], [1.22, -0.005], [1.43, 0.015], [1.56, 0.065],
    [1.59, 0.085], [1.53, 0.035], [1.40, -0.015], [1.20, -0.030], [0.98, -0.020],
  ], felt);
  lathe([[1.073, 0.018], [1.073, 0.105]], ribbon);

}
