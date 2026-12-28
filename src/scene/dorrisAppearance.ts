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

// High-forehead, closely tapered 1920s hairline matching Sheriff Henry Dorris's 1922-1926 portrait.
const DORRIS_HAIRLINE: ReadonlyArray<readonly [number, number]> = [
  [0, 0.506],
  [22, 0.500],
  [42, 0.478],
  [58, 0.436],
  [68, 0.388],
  [75, 0.326], // neatly tapered temple/sideburn in front of the ear
  [82, 0.365],
  [90, 0.398], // tight above the ear
  [108, 0.390],
  [124, 0.325],
  [145, 0.240],
  [180, 0.195],
];

function dorrisHairline(angle: number): number {
  const a = Math.min(180, Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) * 180 / Math.PI);
  for (let i = 0; i < DORRIS_HAIRLINE.length - 1; i++) {
    const [a0, y0] = DORRIS_HAIRLINE[i], [a1, y1] = DORRIS_HAIRLINE[i + 1];
    if (a <= a1) {
      const t = (a - a0) / (a1 - a0);
      return y0 + (y1 - y0) * t;
    }
  }
  return 0.195;
}

/**
 * Portrait-matched 1925 appearance for Franklin County Sheriff Henry Dorris (1922-1926):
 * - Short dark 1920s hair with closely tapered sides, subtle gray wisps at the temples, and a high forehead.
 * - Clean-shaven, composed middle-aged 1920s complexion in the natural Rocketbox painterly style.
 * - Dark charcoal-black suit jacket, crisp white collared shirt, and dark tie.
 */
export function restyleDorris(root: THREE.Object3D, anchor: THREE.Group): void {
  const { head, body, cards } = surfaces(root, anchor);

  // 1) Dark 1920s suit jacket, crisp white collared shirt, dark tie on suit-02 body atlas.
  if (body?.material.map) {
    const base = body.material.map;
    const [c, ctx, data] = copyAtlas(base);
    const d = data.data;
    for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) {
      const i = (y * 1024 + x) * 4;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      if (r + g + b < 12) continue;

      // Preserve hands and shoes; restyle the tie region to dark charcoal-navy silk.
      if (y >= 845) {
        const tie = (x >= 375 && x <= 510 && y >= 875 && y <= 970) ||
          (x >= 518 && x <= 602 && y >= 958 && y <= 1018);
        if (tie && b >= r * 0.85) {
          const s = 0.48 + lum * 0.85;
          d[i] = clamp(32 * s, 0, 255);
          d[i + 1] = clamp(34 * s, 0, 255);
          d[i + 2] = clamp(42 * s, 0, 255);
        }
        continue;
      }

      // Crisp white collared shirt front, collar halves, and cuffs.
      const shirtArea =
        (x > 450 && x < 575 && y > 425 && y < 575) ||
        (((x > 280 && x < 350) || (x > 675 && x < 745)) && y > 175 && y < 325) ||
        (((x > 250 && x < 380) || (x > 645 && x < 775)) && y > 435 && y < 640);
      if (shirtArea && lum > 0.27) {
        const s = 0.84 + 0.16 * clamp(lum / 0.7);
        d[i] = clamp(244 * s, 0, 255);
        d[i + 1] = clamp(240 * s, 0, 255);
        d[i + 2] = clamp(230 * s, 0, 255);
        continue;
      }

      // Dark charcoal-black tailored 1920s suit fabric.
      const shade = clamp(0.55 + lum * 1.85, 0.36, 1.30);
      d[i] = clamp(34 * shade, 0, 255);
      d[i + 1] = clamp(36 * shade, 0, 255);
      d[i + 2] = clamp(42 * shade, 0, 255);
    }
    ctx.putImageData(data, 0, 0);
    body.material.map = canvasTexture(c, base);
    body.material.color.set(0xffffff);
    body.material.needsUpdate = true;
  }

  // 2) Clean-shaven, composed middle-aged complexion + dark hair with subtle gray temple wisps.
  if (head?.material.map) {
    const base = head.material.map;
    const [c, ctx, data] = copyAtlas(base);
    const d = data.data;
    for (let y = 0; y < 650; y++) for (let x = 0; x < 1024; x++) {
      const i = (y * 1024 + x) * 4;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (r + g + b < 15) continue;

      // Preserve the natural Rocketbox eyes cleanly.
      const eyes = y > 245 && y < 325 && x > 360 && x < 665;
      if (eyes) continue;

      // Dark scalp/side hair mask (keeping face skin untouched).
      const hairMask = (1 - smooth(65, 122, lum)) * (1 - smooth(420, 465, y));

      // Subtle gray wisps right at the temples (sides of the face atlas near the ears).
      const nearTemple = (x < 335 || x > 690) && y > 220 && y < 345;
      const templeWisp = nearTemple ? smooth(0.25, 0.85, hairMask) * 0.42 : 0;

      // Natural slightly weathered 1920s complexion (clean-shaven).
      const sr = clamp(r * 0.96 + 4, 0, 255);
      const sg = clamp(g * 0.91 + 2, 0, 255);
      const sb = clamp(b * 0.86, 0, 255);

      const darkHair = 32 + Math.min(1, lum / 110) * 32;
      const hr = darkHair * (1 - templeWisp) + 158 * templeWisp;
      const hg = darkHair * 0.95 * (1 - templeWisp) + 155 * templeWisp;
      const hb = darkHair * 0.90 * (1 - templeWisp) + 150 * templeWisp;

      d[i] = sr * (1 - hairMask) + hr * hairMask;
      d[i + 1] = sg * (1 - hairMask) + hg * hairMask;
      d[i + 2] = sb * (1 - hairMask) + hb * hairMask;
    }
    ctx.putImageData(data, 0, 0);
    head.material.map = canvasTexture(c, base);
    head.material.needsUpdate = true;
  }

  // Hide loose default hair cards so the custom cropped 1920s hair shell reads cleanly.
  for (const card of cards) {
    card.transparent = true;
    card.opacity = 0;
    card.depthWrite = false;
    card.needsUpdate = true;
  }

  // 3) Fitted short cropped 1920s dark hair cap with high forehead & tapered sides.
  if (!head) return;
  const hit = caster(head, (a, b, c) =>
    head.points[a].y > 0.08 && head.points[b].y > 0.08 && head.points[c].y > 0.08,
  );
  const center = new THREE.Vector3(0, 0.34, 0.02);
  const rows = 26;
  const cols = 64;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const phi = (u - 0.5) * Math.PI * 2; // 0 = front, +/-PI = back
      const edgeY = dorrisHairline(phi);
      const yMin = edgeY;
      const yMax = 0.64;
      const targetY = yMax - v * (yMax - yMin);
      const theta = Math.atan2(targetY - center.y, 0.32);
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.sin(theta),
        Math.cos(phi) * Math.cos(theta),
      ).normalize();
      if (r === 0) dir.set(0, 1, 0);

      const dist = hit(center, dir) ?? 0.32;
      // Short, neatly cropped 1920s silhouette: slight crown volume on top, very close taper on sides.
      const absDeg = Math.abs(phi) * 180 / Math.PI;
      const sideTaper = smooth(45, 95, absDeg) * (1 - smooth(135, 175, absDeg));
      const crownLift = (1 - smooth(0.35, 0.92, v)) * (1 - sideTaper * 0.55) * 0.024;
      const edgeFeather = 1 - smooth(0.84, 1.0, v);
      const thickness = 0.008 + crownLift * edgeFeather + (1 - sideTaper) * 0.008 * edgeFeather;

      const pt = center.clone().addScaledVector(dir, dist + thickness);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(u * 2.0, v);

      // Subtle silver-gray temple wisps near the sides (65..100 deg, lower half of hair cap).
      const templeZone =
        smooth(58, 75, absDeg) *
        (1 - smooth(96, 118, absDeg)) *
        smooth(0.55, 0.95, v);
      const shade = 0.88 + 0.12 * (1 - v) + templeZone * 0.38;
      colors.push(
        clamp(shade, 0, 1.25),
        clamp(shade * 0.98, 0, 1.25),
        clamp(shade * 0.96, 0, 1.25),
      );
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + 1;
      const d = a + (cols + 1);
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Dark brown-black 1920s short-cropped hair texture with fine strand grain & subtle gray flecks.
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 512;
  texCanvas.height = 512;
  const tctx = texCanvas.getContext('2d')!;
  tctx.fillStyle = '#24201c';
  tctx.fillRect(0, 0, 512, 512);
  let seed = 1922;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 2400; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const len = 35 + rnd() * 90;
    const r = rnd();
    tctx.strokeStyle =
      r > 0.92 ? 'rgba(170,166,158,0.42)' :
      r > 0.50 ? 'rgba(56,48,42,0.52)' :
                 'rgba(22,18,16,0.55)';
    tctx.lineWidth = 0.8 + rnd() * 1.4;
    tctx.beginPath();
    tctx.moveTo(x, y);
    tctx.lineTo(x + (rnd() - 0.5) * 6, y + len);
    tctx.stroke();
  }
  const hairTex = canvasTexture(texCanvas);
  hairTex.wrapS = THREE.RepeatWrapping;

  const hairMat = new THREE.MeshStandardMaterial({
    map: hairTex,
    bumpMap: hairTex,
    bumpScale: 0.0018,
    vertexColors: true,
    roughness: 0.82,
    metalness: 0,
  });
  hairMat.name = 'dorris-1920s-hair';

  const hairMesh = new THREE.Mesh(geo, hairMat);
  hairMesh.name = 'dorris-1920s-hair-mesh';
  hairMesh.castShadow = true;
  hairMesh.receiveShadow = true;
  anchor.add(hairMesh);
}
