import { CAVALLI_STORE } from '../data/cavalliStore';
import * as THREE from 'three';
import { LAYOUT } from '../data/layout';
import type { TextureBank } from './textures';
import type { TimeOfDay } from './atmosphere';
import { buildShadeTree, createFoliageMats } from './foliage';
import { IS_IOS, LEAN_MOBILE, scheduleCanvasReleaseAfterUpload, TIER_BUDGET } from './deviceProfile';

/**
 * Realistic sky, drifting cumulus clouds, extended 1925 Main Street vistas and the
 * 360° Southern Illinois horizon ring (Dec 2026). Everything here lives only in the
 * exterior World scene; the Courthouse Interior uses its own separate scene.
 */

export const SKY_RADIUS = 1600;
export const CLOUD_RADIUS_HIGH = 1250;
export const CLOUD_RADIUS_LOW = 1100;
export const RING_RADIUS = 950;
export const SKIRT_RADIUS = 1500;

// Horizon haze colours (sRGB) shared by the sky gradient bottom and the exterior fog.
export const HAZE: Record<TimeOfDay, number> = {
  day: 0xdfe6e4,
  golden: 0xefc79c,
  evening: 0xe9a67f,
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function tex(c: HTMLCanvasElement, repeatX = false): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = repeatX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 1;
  if (IS_IOS) scheduleCanvasReleaseAfterUpload(t);
  return t;
}

function hex(n: number): string {
  return '#' + n.toString(16).padStart(6, '0');
}

function rgba(n: number, a: number): string {
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}

// three.js SphereGeometry: u = phi / 2π, x = -cos(phi) sin(theta), z = sin(phi) sin(theta); v = 1 at the top.
function dirToUV(d: THREE.Vector3): [number, number] {
  const n = d.clone().normalize();
  const theta = Math.acos(THREE.MathUtils.clamp(n.y, -1, 1));
  let phi = Math.atan2(n.z, -n.x);
  if (phi < 0) phi += Math.PI * 2;
  return [phi / (Math.PI * 2), 1 - theta / Math.PI];
}

// ---------------------------------------------------------------- sky dome
function skyTexture(tod: TimeOfDay, sunDir: THREE.Vector3): THREE.CanvasTexture {
  const W = TIER_BUDGET.skyW;
  const H = TIER_BUDGET.skyH;
  const [c, ctx] = makeCanvas(W, H);
  const horizonV = 0.5; // v of the horizon line
  const yAt = (v: number) => (1 - v) * H;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (tod === 'day') {
    g.addColorStop(0.0, '#2f72b8');
    g.addColorStop(0.22, '#4d8fc9');
    g.addColorStop(0.38, '#7fb0d8');
    g.addColorStop(0.465, '#bcd2de');
    g.addColorStop(horizonV, hex(HAZE.day));
    g.addColorStop(0.62, '#d6dcd6');
    g.addColorStop(1.0, '#c9cfc6');
  } else if (tod === 'golden') {
    g.addColorStop(0.0, '#3f6296');
    g.addColorStop(0.25, '#6f86ad');
    g.addColorStop(0.4, '#b9a6a4');
    g.addColorStop(0.47, '#e8b98e');
    g.addColorStop(horizonV, hex(HAZE.golden));
    g.addColorStop(1.0, '#d9ad84');
  } else {
    g.addColorStop(0.0, '#141d3d');
    g.addColorStop(0.18, '#26305a');
    g.addColorStop(0.32, '#4a4878');
    g.addColorStop(0.42, '#8a6a8e');
    g.addColorStop(0.47, '#d58a80');
    g.addColorStop(horizonV, hex(HAZE.evening));
    g.addColorStop(0.6, '#c98b70');
    g.addColorStop(1.0, '#8a6a62');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const [su, sv] = dirToUV(sunDir);
  const sx = su * W;
  const sy = yAt(sv);

  if (tod === 'evening' || tod === 'golden') {
    // Broad warm sunset glow low along the western horizon, centred on the sun azimuth.
    const glowV = tod === 'evening' ? 0.5 : sv;
    const gy = yAt(glowV);
    for (const ox of [-W, 0, W]) {
      ctx.save();
      ctx.translate(sx + ox, gy);
      ctx.scale(1, 0.42);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.34);
      if (tod === 'evening') {
        rg.addColorStop(0, 'rgba(255,196,110,0.95)');
        rg.addColorStop(0.25, 'rgba(250,160,100,0.7)');
        rg.addColorStop(0.6, 'rgba(214,120,110,0.28)');
        rg.addColorStop(1, 'rgba(200,110,110,0)');
      } else {
        rg.addColorStop(0, 'rgba(255,226,170,0.9)');
        rg.addColorStop(0.3, 'rgba(255,196,130,0.5)');
        rg.addColorStop(1, 'rgba(255,190,130,0)');
      }
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, W * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // sun disc near the horizon
    for (const ox of [-W, 0, W]) {
      const disc = ctx.createRadialGradient(sx + ox, gy, 0, sx + ox, gy, tod === 'evening' ? 46 : 60);
      disc.addColorStop(0, 'rgba(255,246,214,1)');
      disc.addColorStop(0.35, 'rgba(255,214,140,0.85)');
      disc.addColorStop(1, 'rgba(255,190,110,0)');
      ctx.fillStyle = disc;
      ctx.beginPath();
      ctx.arc(sx + ox, gy, tod === 'evening' ? 46 : 60, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (tod === 'evening') {
    // faint early-evening stars high up
    const rnd = mulberry32(77);
    for (let i = 0; i < 420; i++) {
      const x = rnd() * W;
      const y = rnd() * H * 0.3;
      const fade = 1 - y / (H * 0.3);
      const a = (0.25 + rnd() * 0.6) * fade;
      const r = rnd() < 0.08 ? 1.8 : 1.0;
      ctx.fillStyle = 'rgba(255,250,235,' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (tod === 'day') {
    for (const ox of [-W, 0, W]) {
      const glow = ctx.createRadialGradient(sx + ox, sy, 0, sx + ox, sy, 330);
      glow.addColorStop(0, 'rgba(255,252,236,0.85)');
      glow.addColorStop(0.12, 'rgba(255,248,222,0.45)');
      glow.addColorStop(0.45, 'rgba(255,246,220,0.14)');
      glow.addColorStop(1, 'rgba(255,246,220,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx + ox, sy, 330, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return tex(c, true);
}

// ---------------------------------------------------------------- cumulus clouds
interface CloudPalette {
  top: number;
  mid: number;
  shade: number;
  rim: number;
}

const CLOUD_PALETTES: Record<TimeOfDay, CloudPalette> = {
  day: { top: 0xfffdf6, mid: 0xf1f0ec, shade: 0xbcc6d3, rim: 0xffffff },
  golden: { top: 0xffe6c4, mid: 0xf3cfae, shade: 0xa8989e, rim: 0xfff0d0 },
  evening: { top: 0xf9c39c, mid: 0xd99a92, shade: 0x6e6588, rim: 0xffd6a0 },
};

function puff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: number,
  alpha: number,
): void {
  const grd = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
  grd.addColorStop(0, rgba(color, alpha));
  grd.addColorStop(0.55, rgba(color, alpha * 0.82));
  grd.addColorStop(0.82, rgba(color, alpha * 0.35));
  grd.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Painted cumulus layer on an equirectangular canvas. Clouds occupy the band above the
 * horizon; each cloud is built from many soft fractal puffs with a flat shaded base,
 * pale grey-blue underside and sunlit warm-white tops.
 */
function cloudTexture(tod: TimeOfDay, seed: number, density: number, sunDir: THREE.Vector3): THREE.CanvasTexture {
  const W = TIER_BUDGET.skyW;
  const H = TIER_BUDGET.skyH;
  const [c, ctx] = makeCanvas(W, H);
  const rnd = mulberry32(seed);
  const pal = CLOUD_PALETTES[tod];
  const sun = sunDir.clone().normalize();
  // screen-space sun direction in canvas: +x right, canvas y down
  const lightX = 0.0;

  const count = Math.round(17 * density);
  for (let i = 0; i < count; i++) {
    const cx = rnd() * W;
    // elevation: keep clouds above ~8° and below ~75°
    const v = 0.54 + Math.pow(rnd(), 0.8) * 0.3;
    const cy = (1 - v) * H;
    const scale = (0.55 + rnd() * 0.9) * (1.25 - (v - 0.54));
    const cw = 190 * scale;
    const ch = 70 * scale;
    const lobes = 5 + Math.floor(rnd() * 5);

    const drawCloud = (ox: number) => {
      const x0 = cx + ox;
      // underside shadow band
      for (let k = 0; k < lobes * 3; k++) {
        const t = rnd();
        const x = x0 + (t - 0.5) * cw * 1.7;
        const y = cy + ch * (0.18 + rnd() * 0.22);
        puff(ctx, x, y, ch * (0.32 + rnd() * 0.25), pal.shade, 0.42);
      }
      // body
      for (let l = 0; l < lobes; l++) {
        const t = lobes === 1 ? 0.5 : l / (lobes - 1);
        const lx = x0 + (t - 0.5) * cw * 1.5;
        const hump = Math.sin(t * Math.PI);
        const lr = ch * (0.45 + hump * 0.55) * (0.8 + rnd() * 0.35);
        const ly = cy + ch * 0.15 - hump * ch * 0.35;
        puff(ctx, lx, ly + lr * 0.25, lr * 1.05, pal.mid, 0.75);
        // fractal sub-puffs
        const subs = 5;
        for (let s = 0; s < subs; s++) {
          const a = rnd() * Math.PI * 2;
          const d = rnd() * lr * 0.6;
          const px = lx + Math.cos(a) * d;
          const py = ly + Math.sin(a) * d * 0.7 - lr * 0.15;
          puff(ctx, px, py, lr * (0.45 + rnd() * 0.35), pal.mid, 0.7);
        }
        // sunlit tops
        puff(ctx, lx + lightX, ly - lr * 0.42, lr * 0.72, pal.top, 0.85);
        for (let s = 0; s < 3; s++) {
          puff(
            ctx,
            lx + (rnd() - 0.5) * lr * 0.9,
            ly - lr * (0.35 + rnd() * 0.35),
            lr * (0.3 + rnd() * 0.25),
            pal.rim,
            0.6,
          );
        }
      }
      // flat base
      const base = ctx.createLinearGradient(0, cy + ch * 0.1, 0, cy + ch * 0.55);
      base.addColorStop(0, rgba(pal.shade, 0));
      base.addColorStop(0.6, rgba(pal.shade, 0.28));
      base.addColorStop(1, rgba(pal.shade, 0));
      ctx.fillStyle = base;
      ctx.fillRect(x0 - cw * 1.05, cy + ch * 0.1, cw * 2.1, ch * 0.45);
    };
    drawCloud(0);
    if (cx < cw * 2.2) drawCloud(W);
    if (cx > W - cw * 2.2) drawCloud(-W);
  }

  // wispy high cirrus streaks
  for (let i = 0; i < 14; i++) {
    const x = rnd() * W;
    const y = H * (0.08 + rnd() * 0.2);
    const len = 120 + rnd() * 260;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.12);
    const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, len);
    grd.addColorStop(0, rgba(pal.top, tod === 'day' ? 0.32 : 0.4));
    grd.addColorStop(1, rgba(pal.top, 0));
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(0, 0, len, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  void sun;
  return tex(c, true);
}

// ---------------------------------------------------------------- horizon panorama ring
//
// The panorama is painted in fractions of the canvas height, so the desktop (2048x512)
// and LEAN_MOBILE (1024x256) rings show the same world-space silhouette. The ring is
// ringH = 900 world units tall, so 1 canvas-height fraction = 900 world units.
// Every horizontal term is an integer harmonic of u = x / W, and every stamped crown or
// roof is drawn three times (x - W, x, x + W), so the painting is exactly periodic and
// the cylinder's UV seam (which faces due south, down S. Main St.) is invisible.
function horizonTexture(tod: TimeOfDay): THREE.CanvasTexture {
  const W = TIER_BUDGET.horizonW;
  const H = TIER_BUDGET.horizonH;
  const [c, ctx] = makeCanvas(W, H);
  const rnd = mulberry32(1925);
  // canvas y: 0 top .. H bottom (bottom sits below ground level)
  const groundY = H * 0.86;
  const TAU = Math.PI * 2;
  const pal =
    tod === 'day'
      ? { far: 0x8ea3a6, mid: 0x6d8a72, near: 0x4f7048, roof: 0x6a5a58, haze: HAZE.day }
      : tod === 'golden'
        ? { far: 0xa39a92, mid: 0x7f7d62, near: 0x5c6444, roof: 0x6a5248, haze: HAZE.golden }
        : { far: 0x7a6478, mid: 0x5a4c5e, near: 0x3e3646, roof: 0x3a2e38, haze: HAZE.evening };

  // Low, flat Southern Illinois distant treeline. Heights are fractions of H above the ground line.
  // far canopy tops out around 0.05 H (~45 world units at radius 950, ~2.7 deg),
  // so it only gently peeks above / between the distant rooftops down the Main St. corridors.
  interface Layer {
    base: number; // mean canopy top above ground (fraction of H)
    amp: number; // gentle long-wavelength rise and fall
    crown: number; // crown radius (fraction of H)
    count: number; // crowns around the full 360 deg
    color: number;
    alpha: number;
  }
  const layers: Layer[] = [
    { base: 0.036, amp: 0.006, crown: 0.009, count: 150, color: pal.far, alpha: 0.9 },
    { base: 0.029, amp: 0.005, crown: 0.010, count: 120, color: pal.mid, alpha: 0.95 },
    { base: 0.020, amp: 0.004, crown: 0.011, count: 96, color: pal.near, alpha: 1 },
  ];

  const drawLayer = (L: Layer) => {
    const ph1 = rnd() * TAU;
    const ph2 = rnd() * TAU;
    const ph3 = rnd() * TAU;
    const f1 = 3 + Math.floor(rnd() * 3); // integer harmonics -> periodic
    const f2 = 7 + Math.floor(rnd() * 4);
    const f3 = 13 + Math.floor(rnd() * 6);
    const topAt = (x: number) => {
      const u = (x / W) * TAU;
      const wob =
        0.55 * Math.sin(u * f1 + ph1) + 0.3 * Math.sin(u * f2 + ph2) + 0.15 * Math.sin(u * f3 + ph3);
      return groundY - (L.base + L.amp * wob) * H;
    };
    ctx.fillStyle = rgba(L.color, L.alpha);
    // continuous canopy mass
    ctx.beginPath();
    ctx.moveTo(0, H);
    const step = Math.max(2, Math.round(W / 512));
    for (let x = 0; x <= W; x += step) ctx.lineTo(x, topAt(x));
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    // individual rounded deciduous crowns riding on the canopy line
    const r0 = L.crown * H;
    for (let i = 0; i < L.count; i++) {
      const x = ((i + 0.5 + (rnd() - 0.5) * 0.7) / L.count) * W;
      const r = r0 * (0.7 + rnd() * 0.6);
      const cy = topAt(x) + r * (0.35 + rnd() * 0.3);
      for (const ox of [-W, 0, W]) {
        ctx.beginPath();
        ctx.ellipse(x + ox, cy, r * 1.15, r, 0, 0, TAU);
        ctx.fill();
      }
    }
  };

  drawLayer(layers[0]);
  drawLayer(layers[1]);

  // distant peaked roofs nestled in the trees (kept below the far canopy tops)
  const roof = (x: number, w: number, h: number, baseY: number, color: number) => {
    ctx.fillStyle = rgba(color, 0.9);
    for (const ox of [-W, 0, W]) {
      ctx.beginPath();
      ctx.moveTo(x + ox - w / 2, baseY);
      ctx.lineTo(x + ox, baseY - h);
      ctx.lineTo(x + ox + w / 2, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(x + ox - w / 2 + 1, baseY - 1, w - 2, 0.03 * H);
    }
  };
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W;
    const w = (0.03 + rnd() * 0.035) * H;
    roof(x, w, w * (0.35 + rnd() * 0.25), groundY - (0.012 + rnd() * 0.008) * H, pal.roof);
  }
  drawLayer(layers[2]);

  // small distant landmarks, scaled to the low treeline (peeking just above the canopy)
  const stamp = (x: number, draw: (cx: number) => void) => {
    for (const ox of [-W, 0, W]) draw(x + ox);
  };
  // distant church spire
  {
    const x = W * 0.31;
    const base = groundY - 0.022 * H;
    const u = 0.0016 * H; // landmark unit
    ctx.fillStyle = rgba(pal.roof, 0.72);
    stamp(x, (cx) => {
      ctx.fillRect(cx - 2.2 * u, base - 11 * u, 4.4 * u, 15 * u);
      ctx.beginPath();
      ctx.moveTo(cx - 2.6 * u, base - 11 * u);
      ctx.lineTo(cx, base - 24 * u);
      ctx.lineTo(cx + 2.6 * u, base - 11 * u);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - 0.35 * u, base - 28 * u, 0.7 * u, 4 * u);
    });
  }
  // distant municipal water tower
  {
    const x = W * 0.68;
    const base = groundY - 0.016 * H;
    const u = 0.0016 * H;
    ctx.strokeStyle = rgba(pal.roof, 0.7);
    ctx.fillStyle = rgba(pal.roof, 0.7);
    ctx.lineWidth = Math.max(0.8, 0.7 * u);
    stamp(x, (cx) => {
      for (const dx of [-7, -2.5, 2.5, 7]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * u, base - 12 * u);
        ctx.lineTo(cx + dx * 1.25 * u, base + 4 * u);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - 9.5 * u, base - 12 * u);
      ctx.lineTo(cx - 9.5 * u, base - 18 * u);
      ctx.lineTo(cx - 6 * u, base - 20.5 * u);
      ctx.lineTo(cx + 6 * u, base - 20.5 * u);
      ctx.lineTo(cx + 9.5 * u, base - 18 * u);
      ctx.lineTo(cx + 9.5 * u, base - 12 * u);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 10.5 * u, base - 20 * u);
      ctx.lineTo(cx, base - 23 * u);
      ctx.lineTo(cx + 10.5 * u, base - 20 * u);
      ctx.closePath();
      ctx.fill();
    });
  }
  // distant coal-mine tipple silhouette (Southern Illinois mining country)
  {
    const x = W * 0.86;
    const base = groundY - 0.014 * H;
    const u = 0.0016 * H;
    ctx.fillStyle = rgba(pal.roof, 0.7);
    ctx.strokeStyle = rgba(pal.roof, 0.7);
    ctx.lineWidth = Math.max(0.8, 0.9 * u);
    stamp(x, (cx) => {
      ctx.beginPath();
      ctx.moveTo(cx - 11 * u, base + 3 * u);
      ctx.lineTo(cx - 3 * u, base - 20 * u);
      ctx.lineTo(cx + 3 * u, base - 20 * u);
      ctx.lineTo(cx + 11 * u, base + 3 * u);
      ctx.stroke();
      ctx.fillRect(cx - 5.5 * u, base - 22 * u, 11 * u, 2.5 * u);
      ctx.beginPath();
      ctx.arc(cx, base - 24 * u, 1.7 * u, 0, TAU);
      ctx.fill();
      ctx.fillRect(cx + 13 * u, base - 9 * u, 30 * u, 12 * u);
      ctx.beginPath();
      ctx.moveTo(cx + 11 * u, base - 9 * u);
      ctx.lineTo(cx + 45 * u, base - 11.5 * u);
      ctx.lineTo(cx + 45 * u, base - 9 * u);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = Math.max(1, 1.3 * u);
      ctx.beginPath();
      ctx.moveTo(cx + 2 * u, base - 19 * u);
      ctx.lineTo(cx + 50 * u, base - 5 * u);
      ctx.stroke();
    });
  }

  // fade the panorama bottom into the ground
  const fade = ctx.createLinearGradient(0, groundY + 0.02 * H, 0, H);
  fade.addColorStop(0, 'rgba(0,0,0,1)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, groundY + 0.02 * H);
  ctx.globalCompositeOperation = 'source-over';

  // atmospheric haze wash over the whole silhouette
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = rgba(pal.haze, tod === 'day' ? 0.28 : 0.3);
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';
  const t = tex(c, true);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

// ---------------------------------------------------------------- ground skirt
function townGroundTexture(): THREE.CanvasTexture {
  const S = TIER_BUDGET.groundSize;
  const [c, ctx] = makeCanvas(S, S);
  const rnd = mulberry32(414);
  ctx.fillStyle = '#7d8456';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const r = 4 + rnd() * 26;
    const tone = rnd();
    const col = tone < 0.35 ? 0x6d7848 : tone < 0.65 ? 0x8b8a5c : tone < 0.85 ? 0x7a7350 : 0x69704a;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, 0.35));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    for (const [ox, oy] of [[0, 0], [-S, 0], [S, 0], [0, -S], [0, S]]) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const t = tex(c, true);
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(SKIRT_RADIUS / 45, SKIRT_RADIUS / 45);
  return t;
}

// ---------------------------------------------------------------- distant facades
type FacadeMaterialKind = 'brick' | 'frame' | 'concrete';

interface FacadeStyle {
  brick: number;
  stories: number;
  bays: number;
  sign: string;
  signBg: number;
  awning: boolean;
  material?: FacadeMaterialKind;
}

function distantFacadeTexture(s: FacadeStyle, seed: number, night = false): THREE.CanvasTexture {
  const W = TIER_BUDGET.distantFacadeSize;
  const H = TIER_BUDGET.distantFacadeSize;
  const [c, ctx] = makeCanvas(W, H);
  const rnd = mulberry32(seed);
  const kind: FacadeMaterialKind = s.material ?? 'brick';
  ctx.fillStyle = hex(s.brick);
  ctx.fillRect(0, 0, W, H);

  if (kind === 'frame') {
    // horizontal painted clapboard siding (Sanborn yellow wood frame)
    for (let y = 0; y < H; y += 7) {
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(0, y, W, 1.3);
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.fillRect(0, y + 1.3, W, 1);
    }
    ctx.fillStyle = 'rgba(244,238,224,0.85)';
    ctx.fillRect(0, 8, W, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 14, W, 2);
  } else if (kind === 'concrete') {
    // rock-faced concrete block / hollow tile coursing (Sanborn blue)
    for (let y = 0; y < H; y += 10) {
      ctx.fillStyle = 'rgba(230,232,235,0.34)';
      ctx.fillRect(0, y, W, 1.4);
      const offset = (y / 10) % 2 === 0 ? 0 : 12;
      for (let x = offset; x < W; x += 24) {
        ctx.fillStyle = 'rgba(230,232,235,0.28)';
        ctx.fillRect(x, y, 1.3, 10);
        ctx.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)';
        ctx.fillRect(x + 2, y + 2, 20, 6);
      }
    }
    ctx.fillStyle = 'rgba(208,205,196,0.85)';
    ctx.fillRect(0, 8, W, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, 14, W, 3);
  } else {
    // brick coursing noise (Sanborn pink)
    for (let y = 0; y < H; y += 4) {
      ctx.fillStyle = 'rgba(0,0,0,' + (0.05 + rnd() * 0.08).toFixed(3) + ')';
      ctx.fillRect(0, y, W, 1);
    }
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,220,190,0.06)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(rnd() * W, rnd() * H, 6, 2.5);
    }
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = 'rgba(30,20,15,0.08)';
      ctx.fillRect(rnd() * W, 0, 3 + rnd() * 8, H * (0.3 + rnd() * 0.6));
    }
    // cornice band
    ctx.fillStyle = 'rgba(214,200,176,0.85)';
    ctx.fillRect(0, 8, W, 7);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 15, W, 3);
  }

  const storeTop = s.stories >= 2 ? H * 0.62 : H * 0.46;
  if (s.stories >= 2) {
    const rows = s.stories >= 3 ? 2 : 1;
    for (let r = 0; r < rows; r++) {
      const top = 30 + r * ((storeTop - 40) / rows);
      const hgt = (storeTop - 40) / rows - 16;
      for (let b = 0; b < s.bays; b++) {
        const bw = (W - 30) / s.bays;
        const x = 15 + b * bw + bw * 0.2;
        const w = bw * 0.6;
        ctx.fillStyle = kind === 'frame' ? '#efe8d8' : '#cdbf9f';
        ctx.fillRect(x - 2, top - 3, w + 4, hgt + 5);
        const lit = night && rnd() < 0.68;
        const wg = ctx.createLinearGradient(0, top, 0, top + hgt);
        if (lit) {
          wg.addColorStop(0, '#f8d482');
          wg.addColorStop(0.55, '#e8a848');
          wg.addColorStop(1, '#c47c2a');
        } else {
          wg.addColorStop(0, night ? '#27303c' : '#4b5560');
          wg.addColorStop(0.5, night ? '#1b212a' : '#2d343c');
          wg.addColorStop(1, night ? '#232a34' : '#3d444a');
        }
        ctx.fillStyle = wg;
        ctx.fillRect(x, top, w, hgt);
        ctx.fillStyle = 'rgba(220,210,180,0.6)';
        ctx.fillRect(x, top + hgt * 0.48, w, 1.5);
        ctx.fillRect(x + w / 2, top, 1.5, hgt);
      }
    }
  }

  // Verified 1925 signboard band OR understated blank transom/fascia molding
  const signY = storeTop - 4;
  if (s.sign.trim().length > 0) {
    ctx.fillStyle = hex(s.signBg);
    ctx.fillRect(8, signY, W - 16, 22);
    ctx.strokeStyle = 'rgba(230,214,170,0.65)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(11, signY + 3, W - 22, 16);
    ctx.fillStyle = '#ead9a6';
    ctx.font = 'bold 14px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.sign, W / 2, signY + 12, W - 30);
  } else {
    // Clean period 1925 transom & fascia band (no invented shop names)
    ctx.fillStyle = kind === 'frame' ? '#dfd6c2' : '#463a30';
    ctx.fillRect(10, signY, W - 20, 22);
    ctx.fillStyle = night ? 'rgba(240,188,100,0.52)' : 'rgba(92,102,112,0.72)';
    ctx.fillRect(14, signY + 4, W - 28, 14);
    ctx.fillStyle = kind === 'frame' ? 'rgba(238,232,216,0.7)' : 'rgba(70,58,48,0.85)';
    for (let tx = 38; tx < W - 24; tx += 36) {
      ctx.fillRect(tx, signY + 4, 2, 14);
    }
  }

  // storefront glazing
  const gy0 = signY + 26;
  ctx.fillStyle = '#2a2420';
  ctx.fillRect(10, gy0, W - 20, H - gy0 - 4);
  const glass = ctx.createLinearGradient(0, gy0, 0, H);
  if (night) {
    glass.addColorStop(0, '#f6c870');
    glass.addColorStop(1, '#b8762c');
  } else {
    glass.addColorStop(0, '#56606a');
    glass.addColorStop(1, '#2b3138');
  }
  ctx.fillStyle = glass;
  ctx.fillRect(16, gy0 + 4, W * 0.36, H - gy0 - 12);
  ctx.fillRect(W * 0.6, gy0 + 4, W * 0.34, H - gy0 - 12);
  ctx.fillStyle = '#4a3326';
  ctx.fillRect(W * 0.53, gy0 + 4, W * 0.07, H - gy0 - 8);
  if (s.awning) {
    ctx.fillStyle = 'rgba(40,38,36,0.92)';
    ctx.fillRect(4, gy0 - 2, W - 8, 9);
  }
  return tex(c);
}

function clapboardTexture(color: number): THREE.CanvasTexture {
  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = hex(color);
  ctx.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 7) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(0, y, S, 1.2);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, y + 1.2, S, 1);
  }
  return tex(c);
}

// ---------------------------------------------------------------- corridor geometry helpers
type Dir = 'W' | 'E' | 'N' | 'S';

interface Corridor {
  dir: Dir;
  /** street opening across-axis range */
  aMin: number;
  aMax: number;
  /** where the existing stub ends (along axis, signed distance from origin grows outward) */
  stubEnd: number;
  /** where new flanking buildings may begin */
  buildStart: number;
}

const NF = LAYOUT.northFront;
const SF = LAYOUT.southFront;
const WF = LAYOUT.westFront;
const EF = LAYOUT.eastFront;

const CORRIDORS: Corridor[] = [
  { dir: 'W', aMin: LAYOUT.wMainNorth, aMax: LAYOUT.wMainSouth, stubEnd: WF - 70, buildStart: -250 },
  { dir: 'E', aMin: LAYOUT.eMainNorth, aMax: LAYOUT.eMainSouth, stubEnd: EF + 94, buildStart: 262 },
  { dir: 'N', aMin: LAYOUT.nMainWest, aMax: LAYOUT.nMainEast, stubEnd: NF - 70, buildStart: -246 },
  { dir: 'S', aMin: LAYOUT.sMainWest, aMax: LAYOUT.sMainEast, stubEnd: SF + 70, buildStart: 266 },
];

const EXT_LEN = 560; // feet of extension beyond the existing stub end (> 400 ft)

function sign(d: Dir): number {
  return d === 'W' || d === 'N' ? -1 : 1;
}
function alongX(d: Dir): boolean {
  return d === 'W' || d === 'E';
}
/** Convert (along-axis signed coordinate, across-axis coordinate) to world x,z. */
function toWorld(d: Dir, along: number, across: number): [number, number] {
  return alongX(d) ? [along, across] : [across, along];
}

export interface SkyHorizon {
  group: THREE.Group;
  setTime: (tod: TimeOfDay) => void;
  update: (t: number) => void;
}

export function buildSkyAndHorizon(bank: TextureBank, tod: TimeOfDay): SkyHorizon {
  const group = new THREE.Group();
  group.name = 'sky-and-horizon';

  const sunDirs: Record<TimeOfDay, THREE.Vector3> = {
    day: new THREE.Vector3(120, 180, 80),
    golden: new THREE.Vector3(180, 48, 40),
    evening: new THREE.Vector3(-1, 0.04, 0.25), // low in the west
  };

  // ---- sky dome (lazy per TimeOfDay for lean mobile/iOS GPU memory)
  const skyMats: Partial<Record<TimeOfDay, THREE.MeshBasicMaterial>> = {};
  const getSkyMat = (k: TimeOfDay) => {
    if (!skyMats[k]) {
      skyMats[k] = new THREE.MeshBasicMaterial({
        map: skyTexture(k, sunDirs[k]),
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      });
    }
    return skyMats[k]!;
  };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(SKY_RADIUS, 36, 24), getSkyMat(tod));
  sky.renderOrder = -20;
  sky.frustumCulled = false;
  group.add(sky);

  // ---- drifting cloud layers (1 layer on LEAN_MOBILE, 2 on desktop; lazy per TimeOfDay)
  const cloudLayers: Array<{
    mesh: THREE.Mesh;
    getMat: (k: TimeOfDay) => THREE.MeshBasicMaterial;
    speed: number;
  }> = [];
  const layerDefs = LEAN_MOBILE
    ? [{ r: CLOUD_RADIUS_HIGH, seed: 11, density: 1.0, speed: 0.0022, opacity: 0.92 }]
    : [
        { r: CLOUD_RADIUS_HIGH, seed: 11, density: 1.0, speed: 0.0022, opacity: 0.95 },
        { r: CLOUD_RADIUS_LOW, seed: 29, density: 0.55, speed: 0.0036, opacity: 0.8 },
      ];
  for (const def of layerDefs) {
    const mats: Partial<Record<TimeOfDay, THREE.MeshBasicMaterial>> = {};
    const getMat = (k: TimeOfDay) => {
      if (!mats[k]) {
        mats[k] = new THREE.MeshBasicMaterial({
          map: cloudTexture(k, def.seed, def.density, sunDirs[k]),
          side: THREE.BackSide,
          transparent: true,
          opacity: def.opacity,
          depthWrite: false,
          fog: false,
          toneMapped: false,
        });
      }
      return mats[k]!;
    };
    const m = new THREE.Mesh(new THREE.SphereGeometry(def.r, 36, 24), getMat(tod));
    m.renderOrder = -15;
    m.frustumCulled = false;
    group.add(m);
    cloudLayers.push({ mesh: m, getMat, speed: def.speed });
  }

  // ---- 360° horizon panorama ring (lazy per TimeOfDay)
  const ringMats: Partial<Record<TimeOfDay, THREE.MeshBasicMaterial>> = {};
  const getRingMat = (k: TimeOfDay) => {
    if (!ringMats[k]) {
      ringMats[k] = new THREE.MeshBasicMaterial({
        map: horizonTexture(k),
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        fog: true,
      });
    }
    return ringMats[k]!;
  };
  const ringH = 900;
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(RING_RADIUS, RING_RADIUS, ringH, 72, 1, true), getRingMat(tod));
  // canvas ground line at 0.86H -> place so it lands near y = 0..-6
  ring.position.y = ringH * (0.86 - 0.5) - 4; // ground line of the painting sits just below street level
  ring.renderOrder = -10;
  group.add(ring);

  // ---- ground skirt
  const skirt = new THREE.Mesh(
    new THREE.CircleGeometry(SKIRT_RADIUS, 96),
    new THREE.MeshStandardMaterial({ map: townGroundTexture(), roughness: 1 }),
  );
  skirt.rotation.x = -Math.PI / 2;
  skirt.position.set(0, -0.08, 0);
  skirt.receiveShadow = true;
  group.add(skirt);

  // ---- materials reused from the Square streetscape
  const paving = new THREE.MeshStandardMaterial({ map: bank.paving, bumpMap: bank.pavingBump, bumpScale: 0.35, roughness: 0.9 });
  const walk = new THREE.MeshStandardMaterial({ map: bank.sidewalk, bumpMap: bank.sidewalkBump, bumpScale: 0.25, roughness: 0.9 });
  const curbMat = new THREE.MeshStandardMaterial({ map: bank.limestone, color: 0xd9d4c8, roughness: 0.82 });
  const yard = new THREE.MeshStandardMaterial({ color: 0x74804e, roughness: 1 });

  const rect = (
    mat: THREE.Material,
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    y0: number,
    y1: number,
  ) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.receiveShadow = true;
    group.add(m);
    return m;
  };
  /** Axis-aware slab: along range [s0,s1] (signed coords), across range [a0,a1]. */
  const cslab = (d: Dir, mat: THREE.Material, s0: number, s1: number, a0: number, a1: number, y0: number, y1: number) => {
    const [x0, z0] = toWorld(d, s0, a0);
    const [x1, z1] = toWorld(d, s1, a1);
    return rect(mat, x0, x1, z0, z1, y0, y1);
  };

  // town lots / yards covering the old outer brick slab beyond the building blocks
  const BX0 = -252;
  const BX1 = 262;
  const BZ0 = -248;
  const BZ1 = 266;
  const GX0 = -340;
  const GX1 = 380;
  const GZ0 = -340;
  const GZ1 = 380;
  const YT = 0.03;
  for (const cor of CORRIDORS) {
    const sg = sign(cor.dir);
    const outer = sg < 0 ? (alongX(cor.dir) ? GX0 : GZ0) : alongX(cor.dir) ? GX1 : GZ1;
    const inner = sg < 0 ? (alongX(cor.dir) ? BX0 : BZ0) : alongX(cor.dir) ? BX1 : BZ1;
    const crossMin = alongX(cor.dir) ? GZ0 : GX0;
    const crossMax = alongX(cor.dir) ? GZ1 : GX1;
    // yards on both sides of the street corridor, leaving the roadway + sidewalks exposed
    cslab(cor.dir, yard, inner, outer, crossMin, cor.aMin, -0.02, YT);
    cslab(cor.dir, yard, inner, outer, cor.aMax, crossMax, -0.02, YT);
  }
  // fill the corner bands outside BX where the four corridor bands don't reach (N/S bands span only BX0..BX1)
  rect(yard, GX0, BX0, GZ0, BZ0, -0.02, YT);
  rect(yard, BX1, GX1, GZ0, BZ0, -0.02, YT);
  rect(yard, GX0, BX0, BZ1, GZ1, -0.02, YT);
  rect(yard, BX1, GX1, BZ1, GZ1, -0.02, YT);

  // ---- extended streets, sidewalks, curbs
  const SSW = 5;
  const CW = 0.9;
  const distantLampGlobes: THREE.MeshStandardMaterial[] = [];
  const poleWood = new THREE.MeshStandardMaterial({ color: 0x4e3b2a, roughness: 0.95 });
  const wireMat = new THREE.LineBasicMaterial({ color: 0x1d1b19, transparent: true, opacity: 0.75 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x232323, roughness: 0.5, metalness: 0.5 });

  const foliageMats = createFoliageMats();
  const rnd = mulberry32(2025);

  const facadeCache = new Map<string, { day: THREE.CanvasTexture; night: THREE.CanvasTexture }>();
  const distantFacadeMats: Array<{ mat: THREE.MeshStandardMaterial; day: THREE.CanvasTexture; night: THREE.CanvasTexture }> = [];
  const brickSide = new Map<number, THREE.MeshStandardMaterial>();
  const sideMat = (col: number) => {
    let m = brickSide.get(col);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ map: bank.brickFor(col), roughness: 0.92 });
      brickSide.set(col, m);
    }
    return m;
  };
  const roofMat = new THREE.MeshStandardMaterial({ map: bank.roof, roughness: 0.95 });

  const BRICKS = [0x7a3a2c, 0x6b3328, 0x8a4634, 0x5e342a, 0x74402f, 0x82402f];
  const FRAME_COLS = [0xdfd8c3, 0xd4ccb2, 0xc9d0c4, 0xe3d8b8];
  const CONCRETE_COL = 0x8f949a;

  const clapSideCache = new Map<number, THREE.MeshStandardMaterial>();
  const frameSideMat = (col: number) => {
    let m = clapSideCache.get(col);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ map: clapboardTexture(col), roughness: 0.9 });
      clapSideCache.set(col, m);
    }
    return m;
  };
  const concreteSideMat = new THREE.MeshStandardMaterial({ color: CONCRETE_COL, roughness: 0.94 });
  const sharedCopingMat = new THREE.MeshStandardMaterial({ color: 0xc8bba2, roughness: 0.78 });
  const sharedAwningMats = [
    new THREE.MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: 0x4e3e2f, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: 0x263428, roughness: 0.9 }),
  ];

  const getCachedFacade = (
    material: FacadeMaterialKind,
    color: number,
    stories: number,
    bays: number,
    sign: string,
    awning: boolean,
    seed: number,
  ) => {
    const key = [material, color, stories, bays, sign, awning ? 1 : 0].join('|');
    let pair = facadeCache.get(key);
    if (!pair) {
      const fStyle: FacadeStyle = {
        brick: color,
        stories,
        bays,
        sign,
        signBg: seed % 2 === 0 ? 0x241c15 : 0x56201a,
        awning,
        material,
      };
      pair = {
        day: distantFacadeTexture(fStyle, seed, false),
        night: distantFacadeTexture(fStyle, seed, true),
      };
      facadeCache.set(key, pair);
    }
    return pair;
  };

  interface SanbornBlockSpec {
    s0: number;
    s1: number;
    depth: number;
    stories: number;
    h?: number;
    material?: FacadeMaterialKind;
    color?: number;
    sign?: string;
    awning?: boolean;
    setback?: number;
  }

  /**
   * 1925 Sanborn-accurate corridor commercial/civic building.
   * Reuses shared cached day/night facade textures & side materials for lean mobile GPU RAM.
   */
  const placeSanbornBlock = (d: Dir, front: number, side: -1 | 1, spec: SanbornBlockSpec, seed: number) => {
    const material: FacadeMaterialKind = spec.material ?? 'brick';
    const color =
      spec.color ??
      (material === 'frame'
        ? FRAME_COLS[seed % FRAME_COLS.length]
        : material === 'concrete'
          ? CONCRETE_COL
          : BRICKS[seed % BRICKS.length]);
    const sLo = Math.min(spec.s0, spec.s1);
    const sHi = Math.max(spec.s0, spec.s1);
    const span = sHi - sLo;
    const bays = Math.max(2, Math.min(5, Math.round(span / 12)));
    const signText = spec.sign ?? '';
    const hasAwning = spec.awning ?? (material === 'brick' && signText.length > 0);
    const pair = getCachedFacade(material, color, spec.stories, bays, signText, hasAwning, seed);

    const h = spec.h ?? (spec.stories >= 3 ? 38 : spec.stories === 2 ? 27 : 16);
    const sb = spec.setback ?? 0;
    const fLine = side < 0 ? front - sb : front + sb;
    const a0 = side < 0 ? fLine - spec.depth : fLine;
    const a1 = side < 0 ? fLine : fLine + spec.depth;
    const [x0, z0] = toWorld(d, sLo, a0);
    const [x1, z1] = toWorld(d, sHi, a1);

    const faceMat = new THREE.MeshStandardMaterial({ map: pair.day, roughness: 0.9 });
    distantFacadeMats.push({ mat: faceMat, day: pair.day, night: pair.night });
    const sm = material === 'frame' ? frameSideMat(color) : material === 'concrete' ? concreteSideMat : sideMat(color);

    let mats: THREE.Material[];
    if (alongX(d)) {
      mats = side < 0 ? [sm, sm, roofMat, sm, faceMat, sm] : [sm, sm, roofMat, sm, sm, faceMat];
    } else {
      mats = side < 0 ? [faceMat, sm, roofMat, sm, sm, sm] : [sm, faceMat, roofMat, sm, sm, sm];
    }
    const b = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), h, Math.abs(z1 - z0)), mats);
    b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    b.castShadow = true;
    b.receiveShadow = true;
    group.add(b);

    // Period parapet & coping (brick / concrete) or modest cornice trim (frame)
    const parH = material === 'frame' ? 1.2 : 2.1;
    const pd = 1.1;
    const pa0 = side < 0 ? fLine - pd : fLine;
    const pa1 = side < 0 ? fLine : fLine + pd;
    cslab(d, sm, sLo, sHi, pa0, pa1, h, h + parH);
    cslab(d, sharedCopingMat, sLo - 0.15, sHi + 0.15, pa0 - 0.15, pa1 + 0.15, h + parH, h + parH + 0.55);

    if (hasAwning && sb === 0) {
      const aw = sharedAwningMats[seed % sharedAwningMats.length];
      cslab(d, aw, sLo + 1.4, sHi - 1.4, side < 0 ? fLine : fLine - 4.0, side < 0 ? fLine + 4.0 : fLine, 9.2, 9.6);
    }
  };

  /**
   * 1925 Sanborn-accurate off-corridor / alley flanking building (explicit world bounds).
   * Reuses cached facade textures and never invents unverified signs.
   */
  const placeAlleyBlock = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    h: number,
    faces: Array<'+x' | '-x' | '+z' | '-z'>,
    opts: { material?: FacadeMaterialKind; color?: number; sign?: string; awning?: boolean; seed: number },
  ) => {
    const bw = Math.abs(x1 - x0);
    const bd = Math.abs(z1 - z0);
    const material: FacadeMaterialKind = opts.material ?? 'brick';
    const color =
      opts.color ??
      (material === 'frame'
        ? FRAME_COLS[opts.seed % FRAME_COLS.length]
        : material === 'concrete'
          ? CONCRETE_COL
          : BRICKS[opts.seed % BRICKS.length]);
    const sm = material === 'frame' ? frameSideMat(color) : material === 'concrete' ? concreteSideMat : sideMat(color);
    const stories = h >= 34 ? 3 : h >= 22 ? 2 : 1;
    const primarySpan = faces.includes('+z') || faces.includes('-z') ? bw : bd;
    const bays = Math.max(2, Math.min(5, Math.round(primarySpan / 12)));
    const signText = opts.sign ?? '';
    const hasAwning = opts.awning ?? false;
    const pair = getCachedFacade(material, color, stories, bays, signText, hasAwning, opts.seed);
    const faceMat = new THREE.MeshStandardMaterial({ map: pair.day, roughness: 0.88 });
    distantFacadeMats.push({ mat: faceMat, day: pair.day, night: pair.night });

    const mats: THREE.Material[] = [
      faces.includes('+x') ? faceMat : sm,
      faces.includes('-x') ? faceMat : sm,
      roofMat,
      sm,
      faces.includes('+z') ? faceMat : sm,
      faces.includes('-z') ? faceMat : sm,
    ];
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, h, bd), mats);
    mesh.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    const parH = material === 'frame' ? 1.1 : 1.8;
    const par = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.3, parH, bd + 0.3), sm);
    par.position.set((x0 + x1) / 2, h + parH / 2, (z0 + z1) / 2);
    group.add(par);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.8, 0.55, bd + 0.8), sharedCopingMat);
    cap.position.set((x0 + x1) / 2, h + parH + 0.28, (z0 + z1) / 2);
    group.add(cap);
  };

  const clapMats = [0xe6e0cf, 0xd9d2b8, 0xc9d0c4, 0xe3d8b0, 0xd6d6d2].map(
    (c) => new THREE.MeshStandardMaterial({ map: clapboardTexture(c), roughness: 0.9 }),
  );
  const shingle = new THREE.MeshStandardMaterial({ color: 0x4a4440, roughness: 0.95 });
  const house = (x: number, z: number, faceDir: Dir, seed: number) => {
    const r = mulberry32(seed);
    const w = 24 + r() * 8;
    const dpt = 28 + r() * 6;
    const h = r() < 0.4 ? 20 : 12;
    const g = new THREE.Group();
    const mat = clapMats[Math.floor(r() * clapMats.length)];
    const along = alongX(faceDir);
    const body = new THREE.Mesh(new THREE.BoxGeometry(along ? dpt : w, h, along ? w : dpt), mat);
    body.position.y = h / 2;
    body.castShadow = true;
    g.add(body);
    // gable roof: triangular prism via extruded shape
    const rw = (along ? w : dpt) + 3;
    const rd = (along ? dpt : w) + 3;
    const shape = new THREE.Shape();
    shape.moveTo(-rw / 2, 0);
    shape.lineTo(rw / 2, 0);
    shape.lineTo(0, 8);
    shape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: rd, bevelEnabled: false });
    roofGeo.translate(0, 0, -rd / 2);
    const roof = new THREE.Mesh(roofGeo, shingle);
    roof.position.y = h;
    if (along) roof.rotation.y = Math.PI / 2;
    roof.castShadow = true;
    g.add(roof);
    // porch
    const porch = new THREE.Mesh(new THREE.BoxGeometry(along ? 6 : w * 0.7, 0.6, along ? w * 0.7 : 6), shingle);
    porch.position.y = 9.5;
    g.add(porch);
    g.position.set(x, 0, z);
    group.add(g);
  };

  const tree = (x: number, z: number, s: number, seed: number) => {
    const kinds = ['oak', 'elm', 'maple'] as const;
    const t = buildShadeTree(kinds[seed % 3], s, seed, foliageMats);
    t.position.set(x, 0.03, z);
    t.rotation.y = (seed % 7) * 0.9;
    group.add(t);
  };

  const pole = (x: number, z: number, crossAlongX: boolean) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 34, 7), poleWood);
    p.position.set(x, 17, z);
    p.castShadow = true;
    group.add(p);
    for (const [yy, len] of [[32, 7], [29.6, 5.5]] as const) {
      const arm = new THREE.Mesh(
        crossAlongX ? new THREE.BoxGeometry(len, 0.4, 0.45) : new THREE.BoxGeometry(0.45, 0.4, len),
        poleWood,
      );
      arm.position.set(x, yy, z);
      group.add(arm);
    }
  };

  const distantLamp = (x: number, z: number) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 13, 8), ironMat);
    post.position.set(x, 0.5 + 6.5, z);
    group.add(post);
    const gm = new THREE.MeshStandardMaterial({ color: 0xf4ecd8, emissive: 0xffd9a0, emissiveIntensity: 0.08, roughness: 0.3 });
    distantLampGlobes.push(gm);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), gm);
    gl.position.set(x, 14.2, z);
    group.add(gl);
  };

  const car = (x: number, z: number, rot: number, color: number) => {
    const g = new THREE.Group();
    const bm = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.25 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(12.5, 2.4, 5.4), bm);
    body.position.y = 2.4;
    g.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.3, 5.1), bm);
    cabin.position.set(-0.6, 4.7, 0);
    g.add(cabin);
    const wm = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
    for (const [wx, wz] of [[-4, 2.6], [4, 2.6], [-4, -2.6], [4, -2.6]] as const) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.7, 10), wm);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 1.15, wz);
      g.add(wheel);
    }
    g.position.set(x, 0, z);
    g.rotation.y = rot;
    group.add(g);
  };

  // ---- Sept. 1925 Sanborn Map corridor building schedules (Sheets 2, 3, 4, 5, 20)
  // Every footprint, story height, material (brick / frame / concrete block), cross-street gap,
  // and occupancy label comes directly from the Sept. 1925 Sanborn sheets.
  const SANBORN_CORRIDORS: Record<Dir, { neg: SanbornBlockSpec[]; pos: SanbornBlockSpec[]; resStartNeg: number; resStartPos: number }> = {
    E: {
      // North side of E. Main (z = -18.2): 101-123 E. Main -> N. Commercial -> 206-208 -> N. Madison -> 301-307
      neg: [
        { s0: 262, s1: 302, depth: 70, stories: 2, h: 28, material: 'brick', color: 0x7a3a2c, sign: 'CLEANERS', awning: true },
        { s0: 302, s1: 344, depth: 70, stories: 2, h: 28, material: 'brick', color: 0x6b3328, awning: true },
        { s0: 344, s1: 378, depth: 92, stories: 1, h: 16, material: 'brick', color: 0x82402f, sign: 'PLUMBING', awning: false },
        { s0: 378, s1: 420, depth: 105, stories: 1, h: 16, material: 'brick', color: 0x74402f, awning: false },
        { s0: 420, s1: 438, depth: 86, stories: 1, h: 16, material: 'brick', color: 0x6b3328, awning: false },
        { s0: 438, s1: 454, depth: 36, stories: 1, h: 12, material: 'brick', color: 0x7a3a2c, awning: false },
        // Open corner lot + N. Commercial St. (454..536)
        { s0: 536, s1: 606, depth: 72, stories: 1, h: 16, material: 'brick', color: 0x74402f, sign: 'DRY CLEANING', awning: false },
        // N. Madison St. (606..652)
        { s0: 652, s1: 716, depth: 62, stories: 1, h: 16, material: 'brick', color: 0x6b3328, sign: 'FEED STORE', awning: false },
      ],
      // South side of E. Main (z = 31.5): 102-128 E. Main -> S. Commercial -> 202-206 Hotel Bennett
      pos: [
        { s0: 262, s1: 318, depth: 82, stories: 2, h: 26, material: 'brick', color: 0x7a3a2c, sign: 'DRUGS', awning: true },
        { s0: 318, s1: 338, depth: 84, stories: 1, h: 16, material: 'brick', color: 0x82402f, sign: 'PRINTING', awning: false },
        { s0: 338, s1: 378, depth: 84, stories: 1, h: 16, material: 'brick', color: 0x6b3328, awning: true },
        { s0: 378, s1: 430, depth: 84, stories: 1, h: 16, material: 'brick', color: 0x74402f, awning: false },
        { s0: 430, s1: 474, depth: 112, stories: 1, h: 18, material: 'brick', color: 0x5e342a, sign: 'MOVIES', awning: true },
        { s0: 474, s1: 524, depth: 112, stories: 1, h: 18, material: 'brick', color: 0x6b3328, sign: 'GARAGE', awning: false },
        // S. Commercial St. (524..574)
        { s0: 574, s1: 628, depth: 74, stories: 2, h: 28, material: 'brick', color: 0x7a3a2c, sign: 'HOTEL BENNETT', awning: true },
      ],
      resStartNeg: 736,
      resStartPos: 656,
    },
    W: {
      // North side of W. Main (z = -17.8): 101-103 brick -> 105 frame -> N. Maple -> 201 Town Hall -> 209 County Jail -> N. Pine -> houses
      neg: [
        { s0: -250, s1: -288, depth: 82, stories: 1, h: 18, material: 'brick', color: 0x7a3a2c, awning: true },
        { s0: -290, s1: -336, depth: 56, stories: 2, h: 22, material: 'frame', color: 0xdfd8c3, awning: false },
        // N. Maple St. (-338..-388)
        { s0: -390, s1: -436, depth: 66, stories: 2, h: 28, material: 'brick', color: 0x74402f, sign: 'TOWN HALL', awning: false, setback: 8 },
        { s0: -466, s1: -504, depth: 68, stories: 2, h: 26, material: 'brick', color: 0x6b3328, awning: false, setback: 10 },
      ],
      // South side of W. Main (z = 32.4): 104 W. Main (built separately below!) -> 106 frame -> S. Maple -> residential houses
      pos: [
        { s0: -292, s1: -336, depth: 52, stories: 2, h: 22, material: 'frame', color: 0xd4ccb2, awning: false, setback: 6 },
      ],
      resStartNeg: -556,
      resStartPos: -404,
    },
    N: {
      // West side of N. Main (x = -25.6): 101-103 frame -> 105-107 brick -> 113 brick -> W. Washington -> 201 filling -> 205-211 brick/garage -> 217-219 garage -> Stotlar-Herrin Lumber
      neg: [
        { s0: -246, s1: -268, depth: 36, stories: 1, h: 18, material: 'frame', color: 0xdfd8c3, awning: false },
        { s0: -268, s1: -312, depth: 82, stories: 2, h: 28, material: 'brick', color: 0x7a3a2c, awning: true },
        { s0: -328, s1: -362, depth: 46, stories: 1, h: 16, material: 'brick', color: 0x6b3328, awning: false },
        // W. Washington St. (-362..-412)
        { s0: -424, s1: -450, depth: 24, stories: 1, h: 12, material: 'concrete', color: CONCRETE_COL, awning: false, setback: 14 },
        { s0: -454, s1: -492, depth: 52, stories: 1, h: 16, material: 'brick', color: 0x74402f, awning: false },
        { s0: -492, s1: -514, depth: 42, stories: 2, h: 26, material: 'brick', color: 0x6b3328, awning: false },
        { s0: -514, s1: -558, depth: 54, stories: 1, h: 14, material: 'brick', color: 0x82402f, sign: 'GARAGE', awning: false },
        // Alley + 215 dwelling (-558..-610)
        { s0: -612, s1: -664, depth: 96, stories: 1, h: 16, material: 'brick', color: 0x7a3a2c, sign: 'GARAGE', awning: false },
        { s0: -682, s1: -746, depth: 92, stories: 1, h: 16, material: 'frame', color: 0xe3d8b8, sign: 'LUMBER', awning: false },
      ],
      // East side of N. Main (x = 25.6): 108 Post Office -> 112-114 brick -> E. Washington -> Dr. J. P. Brown open lots -> 214 filling/warehouse
      pos: [
        { s0: -246, s1: -290, depth: 58, stories: 2, h: 28, material: 'brick', color: 0x7a3a2c, sign: 'POST OFFICE', awning: true },
        { s0: -290, s1: -336, depth: 58, stories: 2, h: 26, material: 'brick', color: 0x6b3328, awning: false },
        // E. Washington St. (-336..-386) + Dr. J. P. Brown open lots with shade trees (-386..-544)
        { s0: -548, s1: -582, depth: 36, stories: 1, h: 13, material: 'brick', color: 0x74402f, awning: false, setback: 14 },
      ],
      resStartNeg: -770,
      resStartPos: -620,
    },
    S: {
      // West side of S. Main (x = -25.3): southMain.ts covers through z = 408 (807 wing + W. Church + 1922 First Baptist Church)
      neg: [
        { s0: 408, s1: 444, depth: 40, stories: 1, h: 15, material: 'frame', color: 0xd4ccb2, awning: false },
        { s0: 446, s1: 482, depth: 52, stories: 1, h: 15, material: 'frame', color: 0xdfd8c3, sign: 'GARAGE', awning: false },
      ],
      // East side of S. Main (x = 25.6): 104-108 Tin Shop -> Cavalli Grocery (291.84..327.07) -> 114-118 brick -> E. Church -> 200-220B -> Christian Church
      pos: [
        { s0: 250, s1: 291, depth: 64, stories: 2, h: 26, material: 'brick', color: 0x7a3a2c, sign: 'TIN SHOP', awning: true },
        // z = 291.84..327.07 reserved for CAVALLI_STORE
        { s0: 328, s1: 372, depth: 80, stories: 2, h: 28, material: 'brick', color: 0x6b3328, awning: false },
        // E. Church St. (372..422)
        { s0: 426, s1: 454, depth: 24, stories: 1, h: 12, material: 'brick', color: 0x74402f, awning: false, setback: 10 },
        { s0: 468, s1: 490, depth: 38, stories: 1, h: 15, material: 'frame', color: 0xd4ccb2, awning: false },
        { s0: 512, s1: 566, depth: 72, stories: 2, h: 22, material: 'frame', color: 0xe3d8b8, sign: 'LUMBER', awning: false },
        { s0: 566, s1: 646, depth: 60, stories: 1, h: 16, material: 'brick', color: 0x7a3a2c, awning: false },
        // E. Webster St. (652..694) -> 304 S. Main Christian Church
        { s0: 698, s1: 752, depth: 78, stories: 2, h: 28, material: 'brick', color: 0x6b3328, awning: false, setback: 8 },
      ],
      resStartNeg: 500,
      resStartPos: 774,
    },
  };

  const wirePoints: number[] = [];
  let treeSeed = 5000;
  const wMain104Span = 36;

  for (const cor of CORRIDORS) {
    const d = cor.dir;
    const sg = sign(d);
    const start = cor.stubEnd;
    const end = start + sg * EXT_LEN;
    const lo = Math.min(start, end);
    const hi = Math.max(start, end);
    const flagship = d === 'W';

    // roadway continuation past the old 720 ft brick slab (slab edges: x -340..380, z -340..380)
    const slabEdge = sg < 0 ? (alongX(d) ? GX0 : GZ0) : alongX(d) ? GX1 : GZ1;
    const r0 = Math.min(slabEdge - sg * 2, end);
    const r1 = Math.max(slabEdge - sg * 2, end);
    cslab(d, paving, r0, r1, cor.aMin + SSW, cor.aMax - SSW, -0.03, 0.012);

    // sidewalks + curbs continuing from the stub end
    cslab(d, walk, lo, hi, cor.aMin, cor.aMin + SSW, 0, 0.5);
    cslab(d, walk, lo, hi, cor.aMax - SSW, cor.aMax, 0, 0.5);
    cslab(d, curbMat, lo, hi, cor.aMin + SSW, cor.aMin + SSW + CW, 0, 0.56);
    cslab(d, curbMat, lo, hi, cor.aMax - SSW - CW, cor.aMax - SSW, 0, 0.56);

    const bs = cor.buildStart;
    const bEnd = end - sg * 40;
    const span = Math.abs(bEnd - bs);
    const plan = SANBORN_CORRIDORS[d];

    for (const side of [-1, 1] as const) {
      const front = side < 0 ? cor.aMin : cor.aMax;
      const blocks = side < 0 ? plan.neg : plan.pos;
      for (let i = 0; i < blocks.length; i++) {
        placeSanbornBlock(d, front, side, blocks[i], 300 + d.charCodeAt(0) * 19 + i * 17 + (side + 1) * 5);
      }
      // Shade trees along open Sanborn lots (e.g., Dr. J. P. Brown's lots on E side of N. Main)
      if (d === 'N' && side > 0) {
        for (const tz of [-414, -460, -508]) {
          tree(front + 24, tz, 1.05, treeSeed++);
        }
      }
      if (d === 'W' && side < 0) {
        tree(-451, front - 20, 0.95, treeSeed++);
      }
      if (d === 'W' && side > 0) {
        tree(-312, front + 16, 0.9, treeSeed++);
      }

      // residential stretch: clapboard houses set back behind small yards, with shade trees
      let hs = side < 0 ? plan.resStartNeg : plan.resStartPos;
      while (Math.abs(hs - bs) < span + 120) {
        const setback = 26;
        const across = side < 0 ? front - setback - 15 : front + setback + 15;
        const [hx, hz] = toWorld(d, hs, across);
        const face: Dir = alongX(d) ? (side < 0 ? 'S' : 'N') : side < 0 ? 'E' : 'W';
        house(hx, hz, face, treeSeed++);
        const tAcross = side < 0 ? front - 12 : front + 12;
        const [tx, tz] = toWorld(d, hs + sg * 22, tAcross);
        tree(tx, tz, 0.85 + rnd() * 0.3, treeSeed++);
        hs += sg * (58 + rnd() * 14);
      }
      // extra trees further out to taper into the treeline
      for (let k = 0; k < 4; k++) {
        const ts = bEnd + sg * (20 + k * 40);
        const tAcross = side < 0 ? front - 30 - k * 25 : front + 30 + k * 25;
        const [tx, tz] = toWorld(d, ts, tAcross);
        tree(tx, tz, 0.9 + rnd() * 0.35, treeSeed++);
      }
    }

    // utility poles with crossarms on the low-across sidewalk edge, receding in perspective
    const poleAcross = cor.aMin + 2.4;
    const poles: Array<[number, number]> = [];
    let ps = bs + sg * 12;
    while (Math.abs(ps - bs) < span + 60) {
      const [px, pz] = toWorld(d, ps, poleAcross);
      // Keep First Baptist Church's portico, steps, and W. Church St. corner clear.
      const inFrontOfBaptistChurch = d === 'S' && pz >= 295 && pz <= 385;
      if (!inFrontOfBaptistChurch) {
        pole(px, pz, !alongX(d));
        poles.push([px, pz]);
      }
      ps += sg * 78;
    }
    for (let i = 0; i + 1 < poles.length; i++) {
      const [ax, az] = poles[i];
      const [bx, bz] = poles[i + 1];
      // End each run at an existing pole rather than bridging the church frontage.
      if (d === 'S' && Math.min(az, bz) < 385 && Math.max(az, bz) > 295) continue;
      const crossIsX = !alongX(d);
      for (const [yy, off] of [[32, 3], [32, -3], [29.6, 2.2], [29.6, -2.2]] as const) {
        const sag = 1.6;
        const mx = (ax + bx) / 2 + (crossIsX ? off : 0);
        const mz = (az + bz) / 2 + (crossIsX ? 0 : off);
        wirePoints.push(ax + (crossIsX ? off : 0), yy, az + (crossIsX ? off : 0));
        wirePoints.push(mx, yy - sag, mz);
        wirePoints.push(mx, yy - sag, mz);
        wirePoints.push(bx + (crossIsX ? off : 0), yy, bz + (crossIsX ? off : 0));
      }
    }

    // distant streetlamps and parked 1920s cars
    const lampAcross = cor.aMax - 2.2;
    for (let k = 0; k < 3; k++) {
      // Keep the lamp at the end of Cavalli's storefront, clear of its sign and owners.
      const ls = d === 'S' && k === 0 ? CAVALLI_STORE.southZ - 0.8 : bs + sg * (40 + k * 120);
      const [lx, lz] = toWorld(d, ls, lampAcross);
      distantLamp(lx, lz);
    }
    const carAcross = cor.aMax - SSW - CW - 4.2;
    const carColors = [0x2a2a28, 0x3a2a22, 0x243040, 0x403028];
    for (let k = 0; k < (flagship ? 3 : 2); k++) {
      const cs = bs + sg * (25 + k * 95);
      const [cx, cz] = toWorld(d, cs, carAcross);
      car(cx, cz, alongX(d) ? 0 : Math.PI / 2, carColors[(k + d.charCodeAt(0)) % carColors.length]);
    }
  }


  // ---- TR-95: 104 W. Main (south side, immediately west of the Hart Block rear alley at x = -250)
  // Period 1925 1-story commercial storefront on W. Main, with the taller 2-story brick rear
  // volume rising behind it ~28 ft back from the sidewalk; the Hart covered bridge ties into it.
  {
    const g = new THREE.Group();
    g.name = 'w-main-104';
    const xE = -250.0;
    const xW = -250.0 - wMain104Span;
    const zF = LAYOUT.wMainSouth; // 32.4, W. Main south sidewalk front
    const splitZ = 32.4 + 28; // rear 2-story volume begins ~28 ft south of W. Main
    const zB = 92.2;
    const frontH = 14.2;
    const rearH = 28;
    const brick = sideMat(0x7a3a2c);
    const brickDark = sideMat(0x6b3328);
    const glass = new THREE.MeshStandardMaterial({ color: 0x1d2830, roughness: 0.18, metalness: 0.35, envMapIntensity: 1.0 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.7 });
    const stone = new THREE.MeshStandardMaterial({ color: 0xcfc3aa, roughness: 0.8 });
    const bulk = new THREE.MeshStandardMaterial({ color: 0x2f3a33, roughness: 0.75 });
    const add = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    const box = (mat: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      return add(m);
    };
    // 1-story front volume
    box(brick, xW, xE, 0, frontH, zF, splitZ);
    // simple brick corbel cornice + stone coping on the W. Main front
    box(brickDark, xW - 0.2, xE, frontH - 1.3, frontH - 0.5, zF - 0.45, zF);
    box(stone, xW - 0.3, xE + 0.1, frontH - 0.5, frontH + 0.25, zF - 0.6, zF + 0.1);
    // storefront: recessed central entry, two display windows, transom band, bulkheads, brick piers
    const w = xE - xW;
    const pier = 1.6;
    box(brick, xW, xW + pier, 0, frontH - 1.3, zF - 0.05, zF + 0.05);
    box(brick, xE - pier, xE, 0, frontH - 1.3, zF - 0.05, zF + 0.05);
    const sx0 = xW + pier, sx1 = xE - pier;
    const doorW = 4.2;
    const cx = (sx0 + sx1) / 2;
    // recessed entry
    box(wood, cx - doorW / 2, cx + doorW / 2, 0, 8.6, zF + 1.6, zF + 1.75);
    box(glass, cx - doorW / 2 + 0.4, cx + doorW / 2 - 0.4, 1.2, 7.8, zF + 1.55, zF + 1.6);
    // display windows either side
    for (const [a, b] of [[sx0 + 0.3, cx - doorW / 2 - 0.4], [cx + doorW / 2 + 0.4, sx1 - 0.3]] as const) {
      box(bulk, a, b, 0, 1.8, zF - 0.02, zF + 0.08);
      box(glass, a, b, 1.8, 8.8, zF + 0.02, zF + 0.06);
      box(wood, a - 0.15, a, 1.8, 8.8, zF - 0.06, zF + 0.06);
      box(wood, b, b + 0.15, 1.8, 8.8, zF - 0.06, zF + 0.06);
    }
    // transom band above the storefront
    box(glass, sx0, sx1, 9.1, 11.2, zF + 0.0, zF + 0.05);
    for (let tx = sx0; tx <= sx1 + 0.01; tx += (sx1 - sx0) / 6) box(wood, tx - 0.08, tx + 0.08, 9.1, 11.2, zF - 0.05, zF + 0.06);
    box(wood, sx0, sx1, 8.85, 9.1, zF - 0.08, zF + 0.08);
    // plain painted sign band (no lettering) under the cornice
    box(wood, sx0, sx1, 11.4, 12.7, zF - 0.06, zF + 0.02);
    // flat canvas awning, rolled up against the front (period, no mansard)
    const awn = new THREE.MeshStandardMaterial({ color: 0x4a4436, roughness: 0.9 });
    box(awn, sx0, sx1, 8.6, 9.0, zF - 0.5, zF);

    // 2-story brick rear volume behind the 1-story front
    box(brick, xW, xE, 0, rearH, splitZ, zB);
    box(brickDark, xW - 0.2, xE + 0.2, rearH, rearH + 1.4, splitZ - 0.3, splitZ + 0.2);
    box(stone, xW - 0.3, xE + 0.3, rearH + 1.4, rearH + 1.9, splitZ - 0.45, splitZ + 0.3);
    // glazed 1925 upper window bays on the north face of the rear volume (facing W. Main over the 1-story roof)
    const bays = Math.max(3, Math.round(w / 9));
    for (let i = 0; i < bays; i++) {
      const bx = xW + (w * (i + 0.5)) / bays;
      box(stone, bx - 1.9, bx + 1.9, 17.2, 17.6, splitZ - 0.35, splitZ);
      box(wood, bx - 1.7, bx + 1.7, 17.6, 24.6, splitZ - 0.12, splitZ + 0.02);
      box(glass, bx - 1.45, bx + 1.45, 17.85, 24.35, splitZ - 0.16, splitZ - 0.1);
      box(wood, bx - 0.07, bx + 0.07, 17.85, 24.35, splitZ - 0.2, splitZ - 0.14);
      box(wood, bx - 1.45, bx + 1.45, 21.0, 21.14, splitZ - 0.2, splitZ - 0.14);
    }
    group.add(g);
  }

  // scattered shade trees and houses in the blocks off the corridors, to fill the town
  for (let i = 0; i < 70; i++) {
    const ang = rnd() * Math.PI * 2;
    const rad = 330 + rnd() * 520;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;
    // keep clear of the four street corridors and all four open alley vistas
    const inCorrX = z > -70 && z < 85;
    const inCorrZ = x > -80 && x < 80;
    const inDuppeOrHickman = x > -176 && x < -136;
    const inStClairOrWard = x > 134 && x < 172;
    if (inCorrX || inCorrZ || inDuppeOrHickman || inStClairOrWard) continue;
    if (x > 120 && x < 300 && z > 140 && z < 300) continue; // Capitol Theatre block
    if (x > 300 && x < 520 && z > 136 && z < 192) continue; // Capitol alley vista east
    if (rnd() < 0.6) tree(x, z, 0.9 + rnd() * 0.5, treeSeed++);
    else house(x, z, 'S', treeSeed++);
  }

  // ---- 1925 Sanborn-accurate Corner / Alley Vistas (NW, NE, SW, SE) — NO fake dead-end caps!

  // 1) NW CORNER — Duppe Alley (26' wide north) & 16' west alley past w501 (Sept. 1925 Sanborn Sheet 2)
  rect(paving, -168, -144, -370, -153.5, -0.02, 0.04); // open Duppe Alley north to W. Washington
  rect(paving, -340, -168, -170, -153.9, -0.02, 0.04); // open 16' west alley to N. Maple
  // 401-409 Duppe Alley: 1-story brick commercial row on the west side of Duppe Alley
  placeAlleyBlock(-238, -168, -280, -170, 18, ['+x', '+z'], { material: 'brick', color: 0x7b3b2c, seed: 9101 });
  // 1-story frame shed & 108 N. Maple Tin Shop along the north side of the 16' west alley
  placeAlleyBlock(-286, -244, -184, -170, 12, ['+z'], { material: 'frame', color: 0xd4ccb2, seed: 9102 });
  placeAlleyBlock(-336, -292, -188, -170, 13, ['+z'], { material: 'frame', color: 0xdfd8c3, sign: 'TIN SHOP', seed: 9103 });
  // 2-story brick Hardware & Furniture Warehouse on east side of Duppe Alley north of n307
  placeAlleyBlock(-144, -86, -330, -255, 28, ['-x'], { material: 'brick', color: 0x6c3328, seed: 9104 });
  // Open vista beyond Duppe Alley & west alley: trees & clapboard houses
  tree(-184, -336, 1.0, 9111);
  tree(-130, -396, 1.05, 9112);
  tree(-186, -420, 0.95, 9113);
  house(-206, -372, 'E', 9114);
  tree(-362, -186, 1.0, 9115);
  pole(-168, -171, false);
  distantLamp(-164, -172);

  // 2) NE CORNER — St. Clair Alley (16' wide north) between n201 & n101 (Sept. 1925 Sanborn Sheet 2)
  rect(paving, 142, 162, -366, -153.5, -0.02, 0.04); // open St. Clair Alley north to E. Washington
  rect(paving, 162, 320, -172, -155, -0.02, 0.03);   // open 16' alley east behind Hudson Hotel
  // West side of St. Clair Alley: 102 E. Washington 1-story brick store
  placeAlleyBlock(122, 142, -335, -265, 16, ['+x'], { material: 'brick', color: 0x78392b, seed: 9201 });
  // East side of St. Clair Alley: 2-story tile/brick store + 104 E. Washington 2-story concrete-block (C.B.)
  placeAlleyBlock(162, 202, -280, -260, 24, ['-x'], { material: 'brick', color: 0x74402f, seed: 9202 });
  placeAlleyBlock(162, 202, -335, -292, 24, ['-x'], { material: 'concrete', color: CONCRETE_COL, seed: 9203 });
  // Beyond E. Washington: Dr. J. P. Brown's open green yards, shade trees & clapboard houses
  tree(132, -408, 1.05, 9211);
  tree(176, -424, 1.0, 9212);
  tree(152, -480, 0.95, 9213);
  house(206, -432, 'S', 9214);
  tree(296, -184, 0.95, 9215);
  distantLamp(159, -228);

  // 3) SW CORNER — Hickman Alley (26' wide south) & 16' west alley past w606 (Sept. 1925 Sanborn Sheet 2)
  rect(paving, -168, -144.9, 152, 368, -0.02, 0.04); // open Hickman Alley south to W. Church
  rect(paving, -340, -168, 152.3, 168.3, -0.02, 0.04); // open 16' west alley to S. Maple
  // West side of Hickman Alley: 2-story & 1-story frame dwellings (58 & 109 W. Church) + 1-story brick Garage behind
  placeAlleyBlock(-224, -178, 184, 248, 21, ['+x', '-z'], { material: 'frame', color: 0xdfd8c3, seed: 9301 });
  placeAlleyBlock(-224, -180, 294, 344, 13, ['+x'], { material: 'frame', color: 0xd4ccb2, seed: 9302 });
  placeAlleyBlock(-328, -242, 172, 282, 16, ['-z', '+x'], { material: 'brick', color: 0x6b3328, sign: 'GARAGE', seed: 9303 });
  // Open vista south across W. Church & west past S. Maple: shade trees & houses
  tree(-184, 386, 1.05, 9311);
  tree(-130, 412, 1.0, 9312);
  tree(-162, 464, 0.95, 9313);
  house(-204, 418, 'N', 9314);
  tree(-366, 160, 0.95, 9315);
  pole(-168, 173, false);
  distantLamp(-164, 174);

  // 4) SE CORNER — Ward Alley (16' wide south, NO dead-end cap!) & Capitol Theatre Alley east
  rect(paving, 144.9, 161.2, 167, 392, -0.02, 0.04); // open Ward Alley south to E. Church
  rect(paving, 214, 296, 150, 177, -0.02, 0.04);
  // West side of Ward Alley: 105-109 E. Church 1-story concrete-block AUTO REP. SHOP (C.B., 17')
  placeAlleyBlock(102, 144.9, 300, 364, 17, ['+x'], { material: 'concrete', color: CONCRETE_COL, sign: 'AUTO REP.', seed: 9401 });
  // East side of Ward Alley: 111-113 E. Church 1-story brick PRINTING (16')
  placeAlleyBlock(161.2, 204, 286, 364, 16, ['-x'], { material: 'brick', color: 0x7a3a2c, sign: 'PRINTING', seed: 9402 });
  // Beyond E. Church down Ward Alley: shade trees, yards & clapboard houses to flat horizon
  tree(132, 414, 1.0, 9411);
  tree(176, 428, 1.05, 9412);
  tree(152, 488, 0.95, 9413);
  house(206, 434, 'N', 9414);
  house(114, 466, 'N', 9415);

  // Capitol Theatre / e1101 alley vista east (Sept. 1925 Sanborn: 1-story brick WARE HO. north,
  // 1-story brick auto repair south, yards, shade trees and clapboard houses beyond)
  {
    const alleyPave = new THREE.MeshStandardMaterial({ map: bank.paving, color: 0x9c8e82, roughness: 1 });
    rect(alleyPave, 236, 372, 151.3, 176, -0.02, 0.03);
    const yardMat = new THREE.MeshStandardMaterial({ color: 0x7a8452, roughness: 1 });
    rect(yardMat, 300, 420, 112, 151.3, -0.03, 0.0);
    rect(yardMat, 318, 420, 176, 214, -0.03, 0.0);
    const glass = new THREE.MeshStandardMaterial({ color: 0x1d2830, roughness: 0.2, metalness: 0.3 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x3a2b20, roughness: 0.75 });
    const stone = new THREE.MeshStandardMaterial({ color: 0xcfc3aa, roughness: 0.8 });
    const lowBrick = (x0: number, x1: number, z0: number, z1: number, h: number, col: number, face: 'z+' | 'z-') => {
      const m = sideMat(col);
      const b = rect(m, x0, x1, z0, z1, 0, h);
      b.castShadow = true;
      rect(m, x0 - 0.2, x1 + 0.2, z0 - 0.2, z1 + 0.2, h, h + 1.1);
      rect(stone, x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3, h + 1.1, h + 1.5);
      // alley-facing openings: small windows + a freight / garage door
      const zf = face === 'z+' ? z1 : z0;
      const dir = face === 'z+' ? 1 : -1;
      const span = x1 - x0;
      for (let i = 0; i < 3; i++) {
        const wx = x0 + span * (0.2 + 0.3 * i);
        rect(wood, wx - 1.8, wx + 1.8, Math.min(zf, zf + dir * 0.12), Math.max(zf, zf + dir * 0.12), 5.2, 10.4);
        rect(glass, wx - 1.5, wx + 1.5, Math.min(zf + dir * 0.1, zf + dir * 0.16), Math.max(zf + dir * 0.1, zf + dir * 0.16), 5.5, 10.1);
      }
      const dx = x0 + span * 0.52;
      rect(wood, dx - 4.5, dx + 4.5, Math.min(zf, zf + dir * 0.14), Math.max(zf, zf + dir * 0.14), 0.1, 10.6);
    };
    // north side: 1-story brick warehouse behind e1101's rear (rear of east block ~ x 235)
    lowBrick(236, 300, 124, 151.0, 15, 0x74382a, 'z+');
    // south side: low 1-story brick auto garage / auto repair past the Capitol Theatre
    lowBrick(252, 318, 176.3, 204, 14, 0x6e3529, 'z-');
    // beyond: shade trees, clapboard houses and yards opening to the horizon
    tree(330, 134, 1.0, 9501);
    tree(352, 196, 1.1, 9502);
    tree(386, 128, 0.95, 9503);
    tree(404, 190, 1.05, 9504);
    tree(372, 214, 0.9, 9505);
    house(372, 124, 'S', 9511);
    house(392, 206, 'N', 9512);
    house(444, 112, 'S', 9513);
    house(452, 214, 'N', 9514);
  }
  distantLamp(156, 258);

    const wireGeo = new THREE.BufferGeometry();
  wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(wirePoints, 3));
  group.add(new THREE.LineSegments(wireGeo, wireMat));

  const setTime = (t: TimeOfDay) => {
    sky.material = getSkyMat(t);
    for (const l of cloudLayers) l.mesh.material = l.getMat(t);
    ring.material = getRingMat(t);
    for (const gm of distantLampGlobes) gm.emissiveIntensity = t === 'evening' ? 1.6 : t === 'golden' ? 0.45 : 0.08;
    const isEve = t === 'evening';
    for (const df of distantFacadeMats) {
      df.mat.map = isEve ? df.night : df.day;
      df.mat.emissive.setHex(isEve ? 0x663f12 : 0x000000);
      df.mat.emissiveIntensity = isEve ? 0.42 : 0;
      df.mat.needsUpdate = true;
    }
  };
  setTime(tod);

  const update = (t: number) => {
    for (const l of cloudLayers) l.mesh.rotation.y = t * l.speed;
  };

  return { group, setTime, update };
}
