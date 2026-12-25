import * as THREE from 'three';
import { LAYOUT, COURTHOUSE_OUTLINE } from '../data/layout';

/**
 * Courthouse lawn & foliage overhaul (Dec 2026):
 *  - organic, low-tiling procedural lawn texture with muted Southern Illinois summer tones,
 *    baked darker edges along walks and worn/shaded patches under the trees;
 *  - mature multi-branching shade trees (oak / elm / maple habit) built from tapered,
 *    slightly bent limbs and layered alpha-tested leaf-cluster cards;
 *  - mulch / bare-earth rings at trunk bases, foundation shrubs and beds along the
 *    courthouse brick base and entrance walks, and small grass tufts.
 * Tree positions reuse the earlier lawn layout; exact 1925 tree positions, species and
 * foundation plantings are not documented and are period-typical landscaping.
 */

const LAWN_Y = 0.06;
export const LAWN_TILE_FT = 64;

// ---------------------------------------------------------------- utils

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h = w): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  return [c, ctx];
}

/** Tileable value noise: lattice of gw x gh random values, smooth interpolation. */
function tileNoise(gw: number, gh: number, rnd: () => number) {
  const g = new Float32Array(gw * gh);
  for (let i = 0; i < g.length; i++) g[i] = rnd();
  return (u: number, v: number): number => {
    const x = u * gw;
    const y = v * gh;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const xa = ((x0 % gw) + gw) % gw;
    const xb = (xa + 1) % gw;
    const ya = ((y0 % gh) + gh) % gh;
    const yb = (ya + 1) % gh;
    const a = g[ya * gw + xa];
    const b = g[ya * gw + xb];
    const c = g[yb * gw + xa];
    const d = g[yb * gw + xb];
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  };
}

function fbm(u: number, v: number, octaves: Array<(u: number, v: number) => number>): number {
  let sum = 0;
  let amp = 1;
  let norm = 0;
  for (const o of octaves) {
    sum += o(u, v) * amp;
    norm += amp;
    amp *= 0.5;
  }
  return sum / norm;
}

// ---------------------------------------------------------------- lawn texture

export interface LawnOptions {
  lawnWest: number;
  lawnEast: number;
  lawnNorth: number;
  lawnSouth: number;
  walkWidth: number;
  trees: Array<[number, number, number]>;
}

export function courthouseLawnTexture(o: LawnOptions): THREE.CanvasTexture {
  const W = o.lawnEast - o.lawnWest;
  const D = o.lawnSouth - o.lawnNorth;
  const PX = 7; // pixels per foot
  const w = Math.round(W * PX);
  const h = Math.round(D * PX);
  const [c, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  const rnd = mulberry32(1925);
  const n1 = tileNoise(6, 6, rnd);
  const n2 = tileNoise(13, 13, rnd);
  const n3 = tileNoise(29, 30, rnd);
  const n4 = tileNoise(61, 62, rnd);
  const dry = tileNoise(9, 9, rnd);
  const clover = tileNoise(37, 38, rnd);

  // walkway segments in lawn-local feet: [x0,x1,z0,z1]
  const lw = o.walkWidth;
  const walks: Array<[number, number, number, number]> = [
    [0, W, 0, lw],
    [0, W, D - lw, D],
    [0, lw, lw, D - lw],
    [W - lw, W, lw, D - lw],
    [-4 - o.lawnWest, 4 - o.lawnWest, 0, D], // N–S entrance walk
    [0, W, 4 - o.lawnNorth, 12 - o.lawnNorth], // E–W entrance walk
  ];
  const distToWalks = (x: number, z: number): number => {
    let best = 1e9;
    for (const [x0, x1, z0, z1] of walks) {
      const dx = Math.max(x0 - x, 0, x - x1);
      const dz = Math.max(z0 - z, 0, z - z1);
      best = Math.min(best, Math.hypot(dx, dz));
    }
    return best;
  };
  const treeLocal = o.trees.map(([x, z, s]) => [x - o.lawnWest, z - o.lawnNorth, s] as const);

  // palette (muted summer lawn)
  const base = [86, 108, 58];
  const dark = [58, 80, 42];
  const light = [118, 132, 72];
  const dryC = [128, 120, 70];
  const cloverC = [52, 82, 44];

  for (let py = 0; py < h; py++) {
    const z = (py + 0.5) / PX;
    for (let px = 0; px < w; px++) {
      const x = (px + 0.5) / PX;
      const u = x / W;
      const v = z / D;
      const broad = fbm(u, v, [n1, n2, n3]);
      const fine = n4(u * 1.0, v * 1.0);
      let t = broad * 0.75 + fine * 0.25;
      let r = dark[0] + (light[0] - dark[0]) * t;
      let g = dark[1] + (light[1] - dark[1]) * t;
      let b = dark[2] + (light[2] - dark[2]) * t;
      // pull toward base
      r = r * 0.6 + base[0] * 0.4;
      g = g * 0.6 + base[1] * 0.4;
      b = b * 0.6 + base[2] * 0.4;
      // dry / sun-bleached patches
      const dp = dry(u, v);
      if (dp > 0.62) {
        const k = Math.min(1, (dp - 0.62) / 0.2) * 0.45;
        r += (dryC[0] - r) * k;
        g += (dryC[1] - g) * k;
        b += (dryC[2] - b) * k;
      }
      // clover / broadleaf patches (darker, cooler)
      const cp = clover(u, v);
      if (cp > 0.66) {
        const k = Math.min(1, (cp - 0.66) / 0.18) * 0.5;
        r += (cloverC[0] - r) * k;
        g += (cloverC[1] - g) * k;
        b += (cloverC[2] - b) * k;
      }
      // darker, slightly worn edges along walkways
      const dw = distToWalks(x, z);
      if (dw < 3.2) {
        const k = (1 - dw / 3.2) * 0.38;
        r *= 1 - k * 0.9;
        g *= 1 - k * 0.8;
        b *= 1 - k * 0.9;
        // a little bare earth right at the edge
        if (dw < 0.6) {
          const e = (1 - dw / 0.6) * 0.35;
          r += (104 - r) * e;
          g += (90 - g) * e;
          b += (62 - b) * e;
        }
      }
      // shade / wear under trees
      for (const [tx, tz, s] of treeLocal) {
        const d = Math.hypot(x - tx, z - tz);
        const rad = 11 * s;
        if (d < rad) {
          const k = (1 - d / rad) * 0.42;
          r *= 1 - k * 0.75;
          g *= 1 - k * 0.6;
          b *= 1 - k * 0.75;
        }
      }
      // fine blade speckle
      const sp = (rnd() - 0.5) * 16;
      const i = (py * w + px) * 4;
      img.data[i] = Math.max(0, Math.min(255, r + sp));
      img.data[i + 1] = Math.max(0, Math.min(255, g + sp * 1.1));
      img.data[i + 2] = Math.max(0, Math.min(255, b + sp * 0.7));
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // blade strokes: short thin lines in varied greens, following gentle local flow
  const blades = Math.round(W * D * 2.2);
  for (let i = 0; i < blades; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const len = (0.25 + rnd() * 0.45) * PX;
    const ang = -Math.PI / 2 + (rnd() - 0.5) * 1.3;
    const tone = rnd();
    ctx.strokeStyle =
      tone < 0.4
        ? 'rgba(48,70,36,0.45)'
        : tone < 0.75
          ? 'rgba(132,146,84,0.38)'
          : 'rgba(150,140,82,0.3)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  // clover trefoil dots
  for (let i = 0; i < W * D * 0.25; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(44,74,40,0.5)' : 'rgba(96,124,66,0.45)';
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + rnd();
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 1.4, y + Math.sin(a) * 1.4, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // scattered tiny earth / bare spots
  for (let i = 0; i < 260; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const rr = 2 + rnd() * 6;
    const grd = ctx.createRadialGradient(x, y, 0, x, y, rr);
    grd.addColorStop(0, 'rgba(112,96,64,0.35)');
    grd.addColorStop(1, 'rgba(112,96,64,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------- leaf cards

type LeafKind = 'oak' | 'elm' | 'maple';

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  kind: LeafKind,
  x: number,
  y: number,
  size: number,
  ang: number,
  fill: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = fill;
  ctx.beginPath();
  if (kind === 'oak') {
    // lobed oak leaf
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.55, -size * 0.95, size * 0.35, -size * 0.55, size * 0.6, -size * 0.4);
    ctx.bezierCurveTo(size * 0.3, -size * 0.2, size * 0.55, 0.05 * size, size * 0.42, size * 0.25);
    ctx.bezierCurveTo(size * 0.2, size * 0.3, size * 0.25, size * 0.7, 0, size * 0.8);
    ctx.bezierCurveTo(-size * 0.25, size * 0.7, -size * 0.2, size * 0.3, -size * 0.42, size * 0.25);
    ctx.bezierCurveTo(-size * 0.55, 0.05 * size, -size * 0.3, -size * 0.2, -size * 0.6, -size * 0.4);
    ctx.bezierCurveTo(-size * 0.35, -size * 0.55, -size * 0.55, -size * 0.95, 0, -size);
  } else if (kind === 'maple') {
    const pts = 5;
    for (let i = 0; i < pts * 2; i++) {
      const a = (i / (pts * 2)) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 === 0 ? size : size * 0.42;
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  } else {
    // elm: simple ovate, serrated suggestion
    ctx.ellipse(0, 0, size * 0.55, size, 0, 0, Math.PI * 2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Alpha-tested leaf-cluster card: an irregular sprig mass with lighter tops and darker undersides. */
function leafClusterTexture(kind: LeafKind, seed: number): THREE.CanvasTexture {
  const S = 256;
  const [c, ctx] = makeCanvas(S);
  const rnd = mulberry32(seed);
  const palettes: Record<LeafKind, string[][]> = {
    oak: [
      ['#2f4a24', '#3d5d2b', '#4b6d31'],
      ['#3a5828', '#4a6a30', '#5d7c38'],
      ['#46662c', '#587836', '#6f8c40'],
    ],
    elm: [
      ['#334f26', '#426330', '#52743a'],
      ['#3e5e2a', '#507434', '#64863e'],
      ['#4c6c30', '#62823a', '#7a9646'],
    ],
    maple: [
      ['#2c4a28', '#3a5c2e', '#4a6e34'],
      ['#375630', '#486a36', '#5a7c3c'],
      ['#44643a', '#587a40', '#6e8e48'],
    ],
  };
  const pal = palettes[kind];
  // shadow mass underneath (dark, slightly larger)
  const count = 150;
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < count; i++) {
      // cluster toward centre with irregular outline
      const a = rnd() * Math.PI * 2;
      const rr = Math.pow(rnd(), 0.6) * S * 0.4;
      const lump = 1 + 0.18 * Math.sin(a * 3 + seed) + 0.12 * Math.cos(a * 5 - seed);
      const x = S / 2 + Math.cos(a) * rr * lump * 1.08;
      const y = S / 2 + Math.sin(a) * rr * lump * 0.92;
      const size = 7 + rnd() * 9;
      const shade = pal[layer][Math.floor(rnd() * 3)];
      // leaves lower on the card are darker (underside), upper lighter (sunlit)
      const lift = 1 - y / S;
      const col = layer === 0 ? pal[0][0] : lift > 0.55 && rnd() < 0.45 ? pal[2][2] : shade;
      drawLeaf(ctx, kind, x, y + (2 - layer) * 2.5, size * (layer === 0 ? 1.15 : 1), rnd() * Math.PI * 2, col);
    }
  }
  // sunlit highlights on the upper part
  for (let i = 0; i < 40; i++) {
    const x = S * (0.2 + rnd() * 0.6);
    const y = S * (0.12 + rnd() * 0.35);
    drawLeaf(ctx, kind, x, y, 5 + rnd() * 5, rnd() * Math.PI * 2, 'rgba(150,168,92,0.75)');
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function barkTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 256);
  const rnd = mulberry32(77);
  ctx.fillStyle = '#4a3a2c';
  ctx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 128;
    const wdt = 1 + rnd() * 3.5;
    const dark = rnd() < 0.55;
    ctx.fillStyle = dark ? 'rgba(32,24,18,0.55)' : 'rgba(112,94,72,0.4)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y <= 256; y += 16) {
      ctx.lineTo(x + Math.sin(y * 0.05 + i) * 2.2 + (rnd() - 0.5) * 1.5, y);
    }
    ctx.lineWidth = wdt;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.anisotropy = 4;
  return tex;
}

// ---------------------------------------------------------------- geometry helpers

const UP = new THREE.Vector3(0, 1, 0);

function limb(
  group: THREE.Group,
  mat: THREE.Material,
  from: THREE.Vector3,
  to: THREE.Vector3,
  r0: number,
  r1: number,
  bend = 0.12,
  seed = 1,
): void {
  const dir = new THREE.Vector3().subVectors(to, from);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(r1, r0, len, 7, 4, false);
  // bend the limb slightly
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const rnd = mulberry32(seed);
  const ph = rnd() * 6.28;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / len + 0.5;
    pos.setX(i, pos.getX(i) + Math.sin(y * Math.PI + ph) * bend * len * 0.5 * Math.sin(y * Math.PI));
    pos.setZ(i, pos.getZ(i) + Math.cos(y * Math.PI * 0.7 + ph) * bend * len * 0.3 * Math.sin(y * Math.PI));
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(from).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(UP, dir.clone().normalize());
  m.castShadow = true;
  group.add(m);
}

interface Tip {
  p: THREE.Vector3;
  spread: number;
}

// ---------------------------------------------------------------- shade tree

export function buildShadeTree(
  kind: LeafKind,
  scale: number,
  seed: number,
  mats: FoliageMats,
): THREE.Group {
  const g = new THREE.Group();
  const rnd = mulberry32(seed);
  const bark = mats.bark;
  const H = (kind === 'elm' ? 15 : kind === 'oak' ? 11 : 12) * scale; // trunk to first fork
  const trunkTop = new THREE.Vector3((rnd() - 0.5) * 1.2, H, (rnd() - 0.5) * 1.2);

  // root flare
  const flare = new THREE.Mesh(new THREE.CylinderGeometry(1.15 * scale, 1.9 * scale, 1.6 * scale, 9), bark);
  flare.position.y = 0.8 * scale;
  flare.castShadow = true;
  g.add(flare);
  limb(g, bark, new THREE.Vector3(0, 0.6 * scale, 0), trunkTop, 1.2 * scale, 0.85 * scale, 0.06, seed);

  const tips: Tip[] = [];
  const mains = 3 + Math.floor(rnd() * 3); // 3–5 main limbs
  const baseAng = rnd() * Math.PI * 2;
  for (let i = 0; i < mains; i++) {
    const ang = baseAng + (i / mains) * Math.PI * 2 + (rnd() - 0.5) * 0.6;
    const tilt = (kind === 'elm' ? 0.32 : kind === 'oak' ? 0.75 : 0.55) + rnd() * 0.25; // from vertical
    const len = (kind === 'oak' ? 12 : 14) * scale * (0.85 + rnd() * 0.3);
    const dir = new THREE.Vector3(Math.sin(tilt) * Math.cos(ang), Math.cos(tilt), Math.sin(tilt) * Math.sin(ang));
    const start = trunkTop.clone().add(new THREE.Vector3(0, -1.5 * scale * rnd(), 0));
    const end = start.clone().addScaledVector(dir, len);
    limb(g, bark, start, end, 0.72 * scale, 0.4 * scale, 0.14, seed + i * 13);

    // secondary boughs
    const secs = 2 + Math.floor(rnd() * 2);
    for (let j = 0; j < secs; j++) {
      const t = 0.45 + (j / secs) * 0.5;
      const s0 = start.clone().lerp(end, t);
      const sang = ang + (rnd() - 0.5) * 1.6;
      const stilt = Math.max(0.12, tilt - 0.2 + rnd() * 0.35);
      const slen = len * (0.45 + rnd() * 0.3) * (j === secs - 1 ? 1.1 : 1);
      const sdir = new THREE.Vector3(Math.sin(stilt) * Math.cos(sang), Math.cos(stilt), Math.sin(stilt) * Math.sin(sang));
      const s1 = s0.clone().addScaledVector(sdir, slen);
      limb(g, bark, s0, s1, 0.36 * scale, 0.16 * scale, 0.18, seed + i * 31 + j);
      tips.push({ p: s1, spread: slen * 0.55 });
      // a small tertiary twig
      if (rnd() < 0.7) {
        const tang = sang + (rnd() - 0.5) * 1.8;
        const tdir = new THREE.Vector3(Math.sin(0.7) * Math.cos(tang), Math.cos(0.7), Math.sin(0.7) * Math.sin(tang));
        const t1 = s0.clone().lerp(s1, 0.6).addScaledVector(tdir, slen * 0.5);
        limb(g, bark, s0.clone().lerp(s1, 0.6), t1, 0.16 * scale, 0.07 * scale, 0.2, seed + j * 7 + i);
        tips.push({ p: t1, spread: slen * 0.38 });
      }
    }
    tips.push({ p: end, spread: len * 0.42 });
  }
  // elm: vase shape — add a central upright leader
  if (kind === 'elm') {
    const top = trunkTop.clone().add(new THREE.Vector3(0, 9 * scale, 0));
    limb(g, bark, trunkTop, top, 0.6 * scale, 0.25 * scale, 0.08, seed + 5);
    tips.push({ p: top, spread: 5 * scale });
  }

  // foliage cards around each tip and filling the crown
  const cards: Array<{ p: THREE.Vector3; s: number; tone: number }> = [];
  for (const tip of tips) {
    const n = 7 + Math.floor(rnd() * 4);
    for (let k = 0; k < n; k++) {
      const a = rnd() * Math.PI * 2;
      const rr = Math.pow(rnd(), 0.5) * tip.spread * 1.15;
      const p = tip.p.clone().add(
        new THREE.Vector3(Math.cos(a) * rr, (rnd() - 0.45) * tip.spread * 0.9, Math.sin(a) * rr),
      );
      cards.push({ p, s: (4.2 + rnd() * 3.2) * scale, tone: rnd() });
    }
  }
  // crown centre fill
  const centre = trunkTop.clone().add(new THREE.Vector3(0, 7 * scale, 0));
  for (let k = 0; k < 16; k++) {
    const a = rnd() * Math.PI * 2;
    const rr = rnd() * 6 * scale;
    cards.push({
      p: centre.clone().add(new THREE.Vector3(Math.cos(a) * rr, (rnd() - 0.5) * 6 * scale, Math.sin(a) * rr)),
      s: (5 + rnd() * 3) * scale,
      tone: rnd(),
    });
  }

  const leafMat = mats.leaves[kind];
  const geo = new THREE.PlaneGeometry(1, 1);
  const inst = new THREE.InstancedMesh(geo, leafMat, cards.length * 2);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const col = new THREE.Color();
  let idx = 0;
  for (const c of cards) {
    for (let cross = 0; cross < 2; cross++) {
      e.set((rnd() - 0.5) * 0.9, rnd() * Math.PI * 2 + cross * (Math.PI / 2), (rnd() - 0.5) * 0.5);
      q.setFromEuler(e);
      m4.compose(c.p, q, new THREE.Vector3(c.s, c.s * (0.8 + rnd() * 0.25), 1));
      inst.setMatrixAt(idx, m4);
      // height-based tone: upper leaves lighter, lower darker
      const hgt = THREE.MathUtils.clamp((c.p.y - H) / (16 * scale), 0, 1);
      const v = 0.72 + hgt * 0.3 + c.tone * 0.12;
      col.setRGB(v * (0.95 + c.tone * 0.08), v, v * 0.88);
      inst.setColorAt(idx, col);
      idx++;
    }
  }
  inst.castShadow = true;
  inst.receiveShadow = true;
  g.add(inst);
  return g;
}


// ---------------------------------------------------------------- shrubs, tufts, mulch

function shrubTexture(): THREE.CanvasTexture {
  const S = 128;
  const [c, ctx] = makeCanvas(S);
  const rnd = mulberry32(404);
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 170; i++) {
      const a = rnd() * Math.PI * 2;
      const rr = Math.pow(rnd(), 0.55) * S * 0.42;
      const x = S / 2 + Math.cos(a) * rr;
      const y = S * 0.55 + Math.sin(a) * rr * 0.85;
      const s = 3 + rnd() * 4;
      const lift = 1 - y / S;
      ctx.fillStyle =
        layer === 0
          ? '#22381f'
          : lift > 0.5 && rnd() < 0.4
            ? '#5f7c3e'
            : rnd() < 0.5
              ? '#34502a'
              : '#44622f';
      ctx.beginPath();
      ctx.ellipse(x, y + (2 - layer) * 1.5, s * 0.6, s, rnd() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function tuftTexture(): THREE.CanvasTexture {
  const S = 128;
  const [c, ctx] = makeCanvas(S);
  const rnd = mulberry32(909);
  for (let i = 0; i < 46; i++) {
    const x0 = S * (0.3 + rnd() * 0.4);
    const lean = (rnd() - 0.5) * S * 0.55;
    const top = S * (0.1 + rnd() * 0.45);
    ctx.strokeStyle = rnd() < 0.5 ? '#4c6634' : rnd() < 0.8 ? '#6b8244' : '#8a8a4e';
    ctx.lineWidth = 1.6 + rnd() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x0, S);
    ctx.quadraticCurveTo(x0 + lean * 0.3, (S + top) / 2, x0 + lean, top);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function mulchTexture(): THREE.CanvasTexture {
  const S = 128;
  const [c, ctx] = makeCanvas(S);
  const rnd = mulberry32(55);
  ctx.fillStyle = '#4a3a2a';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(30,22,16,0.5)' : 'rgba(110,88,60,0.45)';
    ctx.fillRect(x, y, 1.5 + rnd() * 3, 1 + rnd() * 2);
  }
  // fade to transparent at rim
  const grd = ctx.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S * 0.5);
  grd.addColorStop(0, 'rgba(0,0,0,1)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface FoliageMats {
  bark: THREE.MeshStandardMaterial;
  leaves: Record<LeafKind, THREE.MeshStandardMaterial>;
  shrub: THREE.MeshStandardMaterial;
  tuft: THREE.MeshStandardMaterial;
  mulch: THREE.MeshStandardMaterial;
}

export function createFoliageMats(): FoliageMats {
  const bark = new THREE.MeshStandardMaterial({ map: barkTexture(), roughness: 0.95 });
  const leafMat = (kind: LeafKind, seed: number) =>
    new THREE.MeshStandardMaterial({
      map: leafClusterTexture(kind, seed),
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.9,
      shadowSide: THREE.DoubleSide,
    });
  return {
    bark,
    leaves: { oak: leafMat('oak', 11), elm: leafMat('elm', 23), maple: leafMat('maple', 37) },
    shrub: new THREE.MeshStandardMaterial({
      map: shrubTexture(),
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.9,
    }),
    tuft: new THREE.MeshStandardMaterial({
      map: tuftTexture(),
      alphaTest: 0.4,
      side: THREE.DoubleSide,
      roughness: 1,
    }),
    mulch: new THREE.MeshStandardMaterial({
      map: mulchTexture(),
      transparent: true,
      depthWrite: false,
      roughness: 1,
    }),
  };
}

function crossedCards(
  mat: THREE.Material,
  spots: Array<{ x: number; z: number; w: number; h: number; y?: number }>,
  planes = 3,
): THREE.InstancedMesh {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  const inst = new THREE.InstancedMesh(geo, mat, spots.length * planes);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const rnd = mulberry32(spots.length * 17 + 3);
  let i = 0;
  for (const s of spots) {
    const base = rnd() * Math.PI;
    for (let p = 0; p < planes; p++) {
      q.setFromEuler(new THREE.Euler(0, base + (p * Math.PI) / planes, 0));
      m4.compose(new THREE.Vector3(s.x, s.y ?? LAWN_Y, s.z), q, new THREE.Vector3(s.w, s.h, 1));
      inst.setMatrixAt(i++, m4);
    }
  }
  inst.castShadow = true;
  return inst;
}

/** Distance from point to the courthouse outline edges (outside positive is not distinguished). */
function distToOutline(x: number, z: number): number {
  let best = 1e9;
  const pts = COURTHOUSE_OUTLINE;
  for (let i = 0; i < pts.length; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[(i + 1) % pts.length];
    const dx = bx - ax;
    const dz = bz - az;
    const l2 = dx * dx + dz * dz;
    const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    best = Math.min(best, Math.hypot(x - (ax + t * dx), z - (az + t * dz)));
  }
  return best;
}

function insideOutline(x: number, z: number): boolean {
  let inside = false;
  const pts = COURTHOUSE_OUTLINE;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, zi] = pts[i];
    const [xj, zj] = pts[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

// ---------------------------------------------------------------- concrete-clearance guard

/**
 * Every piece of lawn foliage must sit strictly on grass. Concrete surfaces on and around
 * the courthouse lawn:
 *  - the raised perimeter sidewalk ring around the lawn (LW = 6 ft),
 *  - the N–S entrance walk (x −4..4) and the E–W entrance walk (z 4..12),
 *  - the storefront sidewalks (well outside the lawn).
 * TREE_CLEARANCE: trunk / mulch-ring outer edge stays ≥ 6 ft from any concrete.
 * PLANT_CLEARANCE: shrub / tuft outer edge stays ≥ 3 ft from any concrete.
 */
export const TREE_CLEARANCE = 6;
export const PLANT_CLEARANCE = 3;
const PERIMETER_WALK = 6;

type Rect = [number, number, number, number]; // x0, x1, z0, z1

function concreteRects(): Rect[] {
  const lW = LAYOUT.lawnWest;
  const lE = LAYOUT.lawnEast;
  const lN = LAYOUT.lawnNorth;
  const lS = LAYOUT.lawnSouth;
  const P = PERIMETER_WALK;
  return [
    [lW, lE, lN, lN + P],
    [lW, lE, lS - P, lS],
    [lW, lW + P, lN, lS],
    [lE - P, lE, lN, lS],
    [-4, 4, lN, lS],
    [lW, lE, 4, 12],
  ];
}

const CONCRETE = concreteRects();

/**
 * Diagonal corner walks, exactly as rendered in streetscape.ts:
 * BoxGeometry(5.0 wide, …, len) centred on each segment and rotated by atan2(dx, dz).
 */
interface DiagWalk { x0: number; z0: number; x1: number; z1: number; halfW: number }
function diagonalWalks(): DiagWalk[] {
  const lW = LAYOUT.lawnWest;
  const lE = LAYOUT.lawnEast;
  const lN = LAYOUT.lawnNorth;
  const lS = LAYOUT.lawnSouth;
  const LW = PERIMETER_WALK;
  const segs: Array<[number, number, number, number]> = [
    [lW + LW * 0.5, lN + LW * 0.5, -28, -32],
    [lE - LW * 0.5, lN + LW * 0.5, 28, -32],
    [lW + LW * 0.5, lS - LW * 0.5, -28, 32],
    [lE - LW * 0.5, lS - LW * 0.5, 28, 32],
  ];
  return segs.map(([x0, z0, x1, z1]) => ({ x0, z0, x1, z1, halfW: 2.5 }));
}
const DIAGONALS = diagonalWalks();

/** Flagpole stone plinths on the south lawn (flags.ts: 3.2 ft square bases). */
const FLAGPOLE_PADS: Rect[] = [
  [10.5 - 1.6, 10.5 + 1.6, 50.5 - 1.6, 50.5 + 1.6],
  [-10.5 - 1.6, -10.5 + 1.6, 55.0 - 1.6, 55.0 + 1.6],
];

/** Distance from a point to an oriented diagonal walk rectangle (0 inside). */
function distToDiagonal(x: number, z: number, d: DiagWalk): number {
  const dx = d.x1 - d.x0;
  const dz = d.z1 - d.z0;
  const len = Math.hypot(dx, dz);
  const ux = dx / len;
  const uz = dz / len;
  const mx = (d.x0 + d.x1) / 2;
  const mz = (d.z0 + d.z1) / 2;
  const rx = x - mx;
  const rz = z - mz;
  const along = rx * ux + rz * uz;
  const across = -rx * uz + rz * ux;
  const oa = Math.max(Math.abs(along) - len / 2, 0);
  const oc = Math.max(Math.abs(across) - d.halfW, 0);
  return Math.hypot(oa, oc);
}

/** Shortest distance from a point to any concrete surface on the lawn (0 if on concrete). */
export function distToConcrete(x: number, z: number): number {
  let best = 1e9;
  for (const rect of CONCRETE) best = Math.min(best, distToRect(x, z, rect));
  for (const rect of FLAGPOLE_PADS) best = Math.min(best, distToRect(x, z, rect));
  for (const d of DIAGONALS) best = Math.min(best, distToDiagonal(x, z, d));
  return best;
}
const GRASS = {
  x0: LAYOUT.lawnWest + PERIMETER_WALK,
  x1: LAYOUT.lawnEast - PERIMETER_WALK,
  z0: LAYOUT.lawnNorth + PERIMETER_WALK,
  z1: LAYOUT.lawnSouth - PERIMETER_WALK,
};

/** Shortest distance from a point to a rectangle (0 if inside). */
function distToRect(x: number, z: number, [x0, x1, z0, z1]: Rect): number {
  const dx = Math.max(x0 - x, 0, x - x1);
  const dz = Math.max(z0 - z, 0, z - z1);
  return Math.hypot(dx, dz);
}

/** True if a disc of radius `r` centred at (x, z) lies on grass, at least `clearance` ft from all concrete, and outside the courthouse footprint. */
export function isOnGrass(x: number, z: number, r: number, clearance: number): boolean {
  const m = r + clearance;
  if (x - m < GRASS.x0 || x + m > GRASS.x1 || z - m < GRASS.z0 || z + m > GRASS.z1) return false;
  if (distToConcrete(x, z) < m) return false;
  if (insideOutline(x, z) || distToOutline(x, z) < r) return false;
  return true;
}

/** Move a tree the shortest distance so its mulch ring clears every concrete surface by TREE_CLEARANCE. */
function nudgeTreeToGrass(x: number, z: number, ringR: number): [number, number] {
  if (isOnGrass(x, z, ringR, TREE_CLEARANCE)) return [x, z];
  for (let step = 0.5; step <= 60; step += 0.5) {
    const cands: Array<[number, number]> = [
      [x, z + step], [x, z - step], [x + step, z], [x - step, z],
      [x + step, z + step], [x - step, z + step], [x + step, z - step], [x - step, z - step],
    ];
    for (const [cx, cz] of cands) if (isOnGrass(cx, cz, ringR, TREE_CLEARANCE)) return [cx, cz];
  }
  return [x, z];
}


export function buildLawnLandscaping(
  group: THREE.Group,
  trees: Array<[number, number, number]>,
  mats: FoliageMats,
): void {
  const rnd = mulberry32(1875);
  // mature shade trees + mulch rings
  const kinds: LeafKind[] = ['oak', 'elm', 'maple'];
  const placedTrees: Array<[number, number, number]> = [];
  trees.forEach(([ox, oz, s], i) => {
    const kind = kinds[i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2];
    const [x, z] = nudgeTreeToGrass(ox, oz, 3.4 * s);
    placedTrees.push([x, z, s]);
    const t = buildShadeTree(kind, s * 1.05, 1000 + i * 97, mats);
    t.position.set(x, LAWN_Y, z);
    t.rotation.y = rnd() * Math.PI * 2;
    group.add(t);
    const ring = new THREE.Mesh(new THREE.CircleGeometry(3.4 * s, 20), mats.mulch);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, LAWN_Y + 0.015, z);
    group.add(ring);
  });

  // foundation shrubs hugging the courthouse brick base (period-typical landscaping)
  const shrubs: Array<{ x: number; z: number; w: number; h: number }> = [];
  const step = 0.6;
  for (let x = -44; x <= 44; x += step) {
    for (let z = -42; z <= 42; z += step) {
      if (insideOutline(x, z)) continue;
      const d = distToOutline(x, z);
      if (d < 1.6 || d > 4.2) continue;
      // keep entrance walks clear: N–S walk |x|<4, E–W walk 4<z<12
      if (Math.abs(x) < 6.5) continue;
      if (z > 1.5 && z < 14.5) continue;
      if (rnd() < 0.45) continue;
      const big = rnd();
      const sx0 = x + (rnd() - 0.5) * 0.5;
      const sz0 = z + (rnd() - 0.5) * 0.5;
      const sw = 3.2 + big * 2.2;
      if (!isOnGrass(sx0, sz0, sw / 2, PLANT_CLEARANCE)) continue;
      shrubs.push({ x: sx0, z: sz0, w: sw, h: 2.4 + big * 1.8 });
    }
  }
  if (shrubs.length) group.add(crossedCards(mats.shrub, shrubs, 3));

  // low ornamental beds / rounded evergreens flanking the entrance walks
  const beds: Array<{ x: number; z: number; w: number; h: number }> = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-34, 34]) {
      beds.push({ x: sx * 7.2, z: sz, w: 3.4, h: 3.2 });
      beds.push({ x: sx * 9.6, z: sz + (sz > 0 ? 3 : -3), w: 2.8, h: 2.4 });
    }
    beds.push({ x: sx * 30, z: 1.6, w: 3.2, h: 2.8 });
    beds.push({ x: sx * 30, z: 14.4, w: 3.2, h: 2.8 });
  }
  const safeBeds = beds.filter((b) => isOnGrass(b.x, b.z, b.w / 2, PLANT_CLEARANCE));
  if (safeBeds.length) group.add(crossedCards(mats.shrub, safeBeds, 3));

  // grass tufts near tree bases and along walkway borders
  const tufts: Array<{ x: number; z: number; w: number; h: number }> = [];
  for (const [x, z, s] of placedTrees) {
    for (let k = 0; k < 7; k++) {
      const a = rnd() * Math.PI * 2;
      const rr = (3.6 + rnd() * 3.5) * s;
      tufts.push({ x: x + Math.cos(a) * rr, z: z + Math.sin(a) * rr, w: 1.6 + rnd(), h: 1.0 + rnd() * 0.7 });
    }
  }
  const lW = LAYOUT.lawnWest + 6;
  const lE = LAYOUT.lawnEast - 6;
  const lN = LAYOUT.lawnNorth + 6;
  const lS = LAYOUT.lawnSouth - 6;
  for (let x = lW; x < lE; x += 5) {
    for (const z of [lN + 3.6, lS - 3.6]) {
      if (Math.abs(x) < 6) continue;
      if (rnd() < 0.5) tufts.push({ x: x + rnd() * 2, z: z + (rnd() - 0.5) * 0.6, w: 1.5 + rnd(), h: 0.9 + rnd() * 0.6 });
    }
  }
  for (let z = lN; z < lS; z += 5) {
    for (const x of [lW + 3.6, lE - 3.6]) {
      if (z > 2 && z < 14) continue;
      if (rnd() < 0.5) tufts.push({ x: x + (rnd() - 0.5) * 0.6, z: z + rnd() * 2, w: 1.5 + rnd(), h: 0.9 + rnd() * 0.6 });
    }
  }
  const safeTufts = tufts.filter((t) => isOnGrass(t.x, t.z, t.w / 2, PLANT_CLEARANCE));
  if (safeTufts.length) group.add(crossedCards(mats.tuft, safeTufts, 2));

  // Audit (available in the browser console / automated checks).
  const audit = {
    trees: placedTrees.map(([x, z, s], i) => ({
      from: trees[i],
      at: [x, z],
      ok: isOnGrass(x, z, 3.4 * s, TREE_CLEARANCE),
    })),
    shrubsRejected: shrubs.length,
    bedsRejected: beds.length - safeBeds.length,
    tuftsRejected: tufts.length - safeTufts.length,
    tufts: safeTufts.map((t) => ({
      at: [t.x, t.z],
      edgeGap: distToConcrete(t.x, t.z) - t.w / 2,
    })),
    shrubs: shrubs.map((b) => ({ at: [b.x, b.z], edgeGap: distToConcrete(b.x, b.z) - b.w / 2 })),
    treeGaps: placedTrees.map(([x, z, sc]) => ({
      at: [x, z],
      ringGap: distToConcrete(x, z) - 3.4 * sc,
      flareGap: distToConcrete(x, z) - 1.9 * sc,
    })),
  };
  (globalThis as unknown as { __foliageAudit?: unknown }).__foliageAudit = audit;
}
