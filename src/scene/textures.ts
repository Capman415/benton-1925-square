import * as THREE from 'three';
import { IS_IOS, LEAN_MOBILE, TIER_BUDGET } from './deviceProfile';

const PROC_SIZE = TIER_BUDGET.procSize;

function canvas(w = 512, h = w): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  return [c, ctx];
}

function toTexture(
  c: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function clamp(v: number): number {
  return Math.min(255, Math.max(0, Math.round(v)));
}

function shade(n: number, dr: number, dg = dr, db = dr): string {
  const r = clamp(((n >> 16) & 255) + dr);
  const g = clamp(((n >> 8) & 255) + dg);
  const b = clamp((n & 255) + db);
  return `rgb(${r},${g},${b})`;
}

function hash2(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Converts a grayscale height canvas into a compact 256x256 tangent-space normal map.
 * Keeps mobile startup fast and GPU memory light while giving crisp directional relief.
 */
function heightToNormalTexture(
  srcCanvas: HTMLCanvasElement,
  strength: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const S = 256;
  const [, tctx] = canvas(S, S);
  tctx.drawImage(srcCanvas, 0, 0, S, S);
  const srcData = tctx.getImageData(0, 0, S, S).data;

  const [out, octx] = canvas(S, S);
  const dst = octx.createImageData(S, S);
  const d = dst.data;

  const hAt = (x: number, y: number): number => {
    const wx = ((x % S) + S) % S;
    const wy = ((y % S) + S) % S;
    return srcData[(wy * S + wx) * 4] / 255;
  };

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = (hAt(x + 1, y) - hAt(x - 1, y)) * strength;
      const dy = (hAt(x, y + 1) - hAt(x, y - 1)) * strength;
      const nx = -dx;
      const ny = dy;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      const i = (y * S + x) * 4;
      d[i] = clamp((nx * invLen * 0.5 + 0.5) * 255);
      d[i + 1] = clamp((ny * invLen * 0.5 + 0.5) * 255);
      d[i + 2] = clamp((nz * invLen * 0.5 + 0.5) * 255);
      d[i + 3] = 255;
    }
  }
  octx.putImageData(dst, 0, 0);
  return toTexture(out, repeatX, repeatY, false);
}

/** Converts a grayscale height canvas into a 256x256 roughness map (low height = rougher mortar/joints). */
function heightToRoughnessTexture(
  srcCanvas: HTMLCanvasElement,
  lowHeightRough: number,
  highHeightRough: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const S = 256;
  const [, tctx] = canvas(S, S);
  tctx.drawImage(srcCanvas, 0, 0, S, S);
  const srcData = tctx.getImageData(0, 0, S, S).data;

  const [out, octx] = canvas(S, S);
  const dst = octx.createImageData(S, S);
  const d = dst.data;

  for (let i = 0; i < S * S; i++) {
    const h = srcData[i * 4] / 255;
    const rough = lowHeightRough + (highHeightRough - lowHeightRough) * h;
    const v = clamp(rough * 255);
    const o = i * 4;
    d[o] = v;
    d[o + 1] = v;
    d[o + 2] = v;
    d[o + 3] = 255;
  }
  octx.putImageData(dst, 0, 0);
  return toTexture(out, repeatX, repeatY, false);
}

export function brickTexture(base: number, repeat = 3): THREE.CanvasTexture {
  const S = PROC_SIZE;
  const [c, ctx] = canvas(S);
  // Warm weathered lime mortar
  ctx.fillStyle = '#c4b6a2';
  ctx.fillRect(0, 0, S, S);

  const cols = 12;
  const rows = 28;
  const bw = S / cols;
  const bh = S / rows;

  for (let row = 0; row < rows; row++) {
    const offset = row % 2 === 0 ? 0 : bw * 0.5;
    for (let col = -1; col <= cols; col++) {
      const x = col * bw + offset;
      const y = row * bh;
      const h = hash2(row, col + 17);
      const h2 = hash2(row * 3 + 5, col * 7);
      // Occasional darker kiln-fired brick
      const kiln = h > 0.88 ? -26 : h < 0.1 ? 14 : 0;
      const dr = (h - 0.5) * 26 + kiln;
      const dg = (h2 - 0.5) * 18 + kiln * 0.8;
      const db = (h - 0.5) * 14 + kiln * 0.6;
      ctx.fillStyle = shade(base, dr, dg, db);
      ctx.fillRect(x + 1.4, y + 1.4, bw - 2.8, bh - 2.8);

      // Subtle top highlight & bottom shadow edge per brick
      ctx.fillStyle = 'rgba(255,248,236,0.08)';
      ctx.fillRect(x + 2, y + 1.6, bw - 4, 2.2);
      ctx.fillStyle = 'rgba(25,15,10,0.12)';
      ctx.fillRect(x + 2, y + bh - 3.2, bw - 4, 1.8);
    }
  }

  // Subtle surface grain / weathering speckles
  for (let i = 0; i < 1600; i++) {
    const x = hash2(i, 1) * S;
    const y = hash2(i, 2) * S;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(30,20,14,0.06)' : 'rgba(240,230,210,0.05)';
    ctx.fillRect(x, y, 2.5, 2.5);
  }
  return toTexture(c, repeat, repeat, true);
}

export function brickBumpTexture(repeat = 3): THREE.CanvasTexture {
  const S = PROC_SIZE;
  const [c, ctx] = canvas(S);
  ctx.fillStyle = '#404040'; // recessed mortar
  ctx.fillRect(0, 0, S, S);
  const cols = 12;
  const rows = 28;
  const bw = S / cols;
  const bh = S / rows;
  for (let row = 0; row < rows; row++) {
    const offset = row % 2 === 0 ? 0 : bw * 0.5;
    for (let col = -1; col <= cols; col++) {
      const x = col * bw + offset;
      const y = row * bh;
      const v = Math.round(185 + (hash2(row, col) - 0.5) * 35);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x + 1.6, y + 1.6, bw - 3.2, bh - 3.2);
    }
  }
  return toTexture(c, repeat, repeat, false);
}

export function limestoneTexture(): THREE.CanvasTexture {
  const S = PROC_SIZE;
  const [c, ctx] = canvas(S);
  ctx.fillStyle = '#dcd3c2';
  ctx.fillRect(0, 0, S, S);

  // Ashlar stone courses
  const rows = 8;
  const rh = S / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    const cols = r % 2 === 0 ? 4 : 5;
    const cw = S / cols;
    for (let col = 0; col < cols; col++) {
      const x = col * cw;
      const delta = (hash2(r, col) - 0.5) * 16;
      ctx.fillStyle = shade(0xdcd3c2, delta, delta * 0.95, delta * 0.85);
      ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
      ctx.strokeStyle = 'rgba(110,100,84,0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.75, y + 0.75, cw - 1.5, rh - 1.5);
    }
  }
  // Fine limestone mineral speckles
  for (let i = 0; i < 2400; i++) {
    const x = hash2(i, 11) * S;
    const y = hash2(i, 13) * S;
    ctx.fillStyle =
      i % 3 === 0 ? 'rgba(95,86,72,0.08)' : 'rgba(255,252,244,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }
  return toTexture(c, 2, 2, true);
}

export function limestoneBumpTexture(): THREE.CanvasTexture {
  const S = PROC_SIZE;
  const [c, ctx] = canvas(S);
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(0, 0, S, S);
  const rows = 8;
  const rh = S / rows;
  ctx.strokeStyle = '#505050';
  ctx.lineWidth = 3;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y);
    ctx.stroke();
    const cols = r % 2 === 0 ? 4 : 5;
    const cw = S / cols;
    for (let col = 0; col < cols; col++) {
      ctx.beginPath();
      ctx.moveTo(col * cw, y);
      ctx.lineTo(col * cw, y + rh);
      ctx.stroke();
    }
  }
  return toTexture(c, 2, 2, false);
}

export function roofTexture(): THREE.CanvasTexture {
  // Charcoal slate shingles matching 2018 & 1916 courthouse roof
  const S = 256;
  const [c, ctx] = canvas(S);
  ctx.fillStyle = '#2d3035';
  ctx.fillRect(0, 0, S, S);
  const rows = 16;
  const cols = 10;
  const rh = S / rows;
  const cw = S / cols;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : cw * 0.5;
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset;
      const y = r * rh;
      const v = Math.round(46 + (hash2(r, col) - 0.5) * 18);
      ctx.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
      ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x, y + rh - 2, cw, 2);
    }
  }
  return toTexture(c, 5, 5, true);
}

export function grassTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(256);
  ctx.fillStyle = '#4e7837';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = hash2(i, 3) * 256;
    const y = hash2(i, 4) * 256;
    ctx.fillStyle = i % 3 === 0 ? '#5c8a41' : i % 3 === 1 ? '#3e662b' : '#6a9448';
    ctx.fillRect(x, y, 2, 3);
  }
  return toTexture(c, 18, 18, true);
}

export function sidewalkTexture(): THREE.CanvasTexture {
  // One tile = 12 ft x 12 ft of scored concrete: 4 ft slabs with tooled joints,
  // faint trowel mottling and light weathering.
  const S = PROC_SIZE;
  const [c, ctx] = canvas(S);
  ctx.fillStyle = '#c9c3b6';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    const x = (i * 97.3) % S;
    const y = (i * 211.7) % S;
    const a = 0.025 + (i % 5) * 0.012;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(110,104,92,' + a + ')' : 'rgba(235,230,220,' + a + ')';
    ctx.fillRect(x, y, 3 + (i % 4), 2 + (i % 3));
  }
  for (let i = 0; i < 40; i++) {
    const x = hash2(i, 3) * S;
    const y = hash2(i, 7) * S;
    const r = 14 + hash2(i, 11) * 34;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(120,112,98,0.10)');
    g.addColorStop(1, 'rgba(120,112,98,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const step = S / 3;
  for (let i = 0; i <= 3; i++) {
    const p = Math.round(i * step);
    ctx.fillStyle = 'rgba(92,87,78,0.85)';
    ctx.fillRect(p - 1, 0, 3, S);
    ctx.fillRect(0, p - 1, S, 3);
    ctx.fillStyle = 'rgba(236,232,222,0.35)';
    ctx.fillRect(p + 2, 0, 2, S);
    ctx.fillRect(0, p + 2, S, 2);
  }
  return toTexture(c, 1, 1, true);
}

export function sidewalkBumpTexture(): THREE.CanvasTexture {
  const S = PROC_SIZE;
  const [c, ctx] = canvas(S);
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 3000; i++) {
    const v = 180 + ((i * 37) % 60);
    ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
    ctx.fillRect((i * 97.3) % S, (i * 211.7) % S, 3, 2);
  }
  const step = S / 3;
  ctx.fillStyle = '#303030';
  for (let i = 0; i <= 3; i++) {
    const p = Math.round(i * step);
    ctx.fillRect(p - 1, 0, 3, S);
    ctx.fillRect(0, p - 1, S, 3);
  }
  return toTexture(c, 1, 1, false);
}

/**
 * Rectangular paving-brick surface in running bond (period pavers, ~8.5 x 4 in).
 * One tile = 8 ft x 8 ft. The material on the square itself is not documented, so this
 * follows the rectangular pavers visible on 1912 South Main Street.
 */
function drawPavers(ctx: CanvasRenderingContext2D, S: number, bump: boolean): void {
  const ft = S / 8;
  const bw = (8.5 / 12) * ft;
  const bh = (4 / 12) * ft;
  ctx.fillStyle = bump ? '#3a3a3a' : '#4a3a31';
  ctx.fillRect(0, 0, S, S);
  const rows = Math.round(S / bh);
  const rh = S / rows;
  const cols = Math.round(S / bw);
  const cw = S / cols;
  for (let row = 0; row < rows; row++) {
    const offset = row % 2 === 0 ? 0 : cw / 2;
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset;
      const y = row * rh;
      if (bump) {
        const v = 175 + Math.round((hash2(row, col) - 0.5) * 50);
        ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
        ctx.fillRect(x + 1.2, y + 1.2, cw - 2.4, rh - 2.4);
        ctx.fillStyle = 'rgba(235,235,235,0.35)';
        ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
      } else {
        const h = hash2(row + 1, col + 3);
        const base = h > 0.86 ? 0x8a4a36 : h < 0.14 ? 0x6b4033 : 0x7c4a3a;
        const jitter = (hash2(row * 3 + 5, col * 7 + 1) - 0.5) * 26;
        ctx.fillStyle = shade(base, jitter, jitter * 0.8, jitter * 0.7);
        ctx.fillRect(x + 1.1, y + 1.1, cw - 2.2, rh - 2.2);
        ctx.fillStyle = 'rgba(255,225,200,0.07)';
        ctx.fillRect(x + 1.1, y + 1.1, cw - 2.2, 1.2);
      }
    }
  }
  if (!bump) {
    for (let i = 0; i < 26; i++) {
      const x = hash2(i, 21) * S;
      const y = hash2(i, 33) * S;
      const r = 30 + hash2(i, 45) * 60;
      const g = ctx.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0, 'rgba(40,30,24,0.10)');
      g.addColorStop(1, 'rgba(40,30,24,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
}

export function pavingTexture(): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = canvas(S);
  drawPavers(ctx, S, false);
  return toTexture(c, 1, 1, true);
}

export function pavingBumpTexture(): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = canvas(S);
  drawPavers(ctx, S, true);
  return toTexture(c, 1, 1, false);
}

/** Vertical cast-iron fluting for lamp posts (grayscale bump). */
export function fluteBumpTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(128, 32);
  for (let x = 0; x < 128; x++) {
    const v = Math.round(128 + 110 * Math.cos((x / 128) * Math.PI * 2 * 12));
    ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
    ctx.fillRect(x, 0, 1, 32);
  }
  return toTexture(c, 1, 1, false);
}

export function windowTexture(
  night: boolean,
  arched = false,
  panesX = 2,
  frameColor = '#e9e2d2',
): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 384);
  ctx.clearRect(0, 0, 256, 384);

  // Outer shadow frame
  ctx.fillStyle = '#25211d';
  ctx.fillRect(0, 0, 256, 384);

  const drawGlass = () => {
    const grad = ctx.createLinearGradient(0, 0, 0, 384);
    if (night) {
      grad.addColorStop(0, '#f3c268');
      grad.addColorStop(0.55, '#d9993c');
      grad.addColorStop(1, '#9c6322');
    } else {
      grad.addColorStop(0, '#304356');
      grad.addColorStop(0.45, '#202e3b');
      grad.addColorStop(1, '#151d25');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(14, 14, 228, 356);

    // Recessed interior depth + subtle upper window shade + crisp diagonal sky reflection
    if (!night) {
      // Deep shadow cast inside the masonry reveal at top & left jambs
      const revealTop = ctx.createLinearGradient(0, 14, 0, 74);
      revealTop.addColorStop(0, 'rgba(8,10,14,0.62)');
      revealTop.addColorStop(1, 'rgba(8,10,14,0)');
      ctx.fillStyle = revealTop;
      ctx.fillRect(14, 14, 228, 60);

      // Rolled linen window shade in upper third
      ctx.fillStyle = 'rgba(216,204,180,0.22)';
      ctx.fillRect(18, 18, 220, 86);
      ctx.fillStyle = 'rgba(32,26,20,0.38)';
      ctx.fillRect(18, 102, 220, 4);

      // Sky reflection diagonal sheen across glass panes
      const refl = ctx.createLinearGradient(14, 14, 240, 360);
      refl.addColorStop(0, 'rgba(198,224,248,0.24)');
      refl.addColorStop(0.38, 'rgba(180,210,236,0.12)');
      refl.addColorStop(0.52, 'rgba(180,210,236,0.02)');
      refl.addColorStop(0.82, 'rgba(214,226,238,0.09)');
      refl.addColorStop(1, 'rgba(214,226,238,0)');
      ctx.fillStyle = refl;
      ctx.beginPath();
      ctx.moveTo(18, 14);
      ctx.lineTo(156, 14);
      ctx.lineTo(58, 370);
      ctx.lineTo(14, 370);
      ctx.closePath();
      ctx.fill();
    } else {
      // Warm interior glow hotspot
      const rg = ctx.createRadialGradient(128, 220, 10, 128, 220, 150);
      rg.addColorStop(0, 'rgba(255,244,200,0.55)');
      rg.addColorStop(1, 'rgba(255,180,70,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(14, 14, 228, 356);
    }
  };

  if (arched) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(128, 122, 110, Math.PI, 0, false);
    ctx.lineTo(238, 370);
    ctx.lineTo(18, 370);
    ctx.closePath();
    ctx.clip();
    drawGlass();
    ctx.restore();

    // Arched sash frame
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(128, 122, 108, Math.PI, 0, false);
    ctx.lineTo(236, 368);
    ctx.lineTo(20, 368);
    ctx.closePath();
    ctx.stroke();

    // Meeting rail + muntins
    ctx.fillStyle = frameColor;
    ctx.fillRect(18, 206, 220, 10);
    ctx.fillRect(18, 120, 220, 6);
    if (panesX >= 2) {
      ctx.fillRect(125, 16, 6, 352);
    }
  } else {
    drawGlass();
    // Outer sash
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, 228, 356);
    // Double-hung meeting rail
    ctx.fillStyle = frameColor;
    ctx.fillRect(14, 186, 228, 12);
    // Vertical muntins
    for (let i = 1; i < panesX; i++) {
      const mx = 14 + (228 * i) / panesX;
      ctx.fillRect(mx - 3, 14, 6, 356);
    }
    // Subtle upper muntin bar
    ctx.fillRect(14, 100, 228, 4);
  }

  return toTexture(c, 1, 1, true);
}

export function storefrontTexture(night: boolean): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 256);
  // Dark wood/cast-iron frame
  ctx.fillStyle = '#241d18';
  ctx.fillRect(0, 0, 512, 256);

  // Transom glass strip at top
  const transGrad = ctx.createLinearGradient(0, 10, 0, 58);
  if (night) {
    transGrad.addColorStop(0, '#e0a548');
    transGrad.addColorStop(1, '#b87624');
  } else {
    transGrad.addColorStop(0, '#445a6e');
    transGrad.addColorStop(1, '#263442');
  }
  ctx.fillStyle = transGrad;
  ctx.fillRect(14, 10, 484, 46);
  // Prismatic transom grid
  ctx.strokeStyle = 'rgba(220,210,190,0.38)';
  ctx.lineWidth = 2;
  for (let x = 14; x <= 498; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 10);
    ctx.lineTo(x, 56);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(14, 33);
  ctx.lineTo(498, 33);
  ctx.stroke();

  // Main display glass
  const glassGrad = ctx.createLinearGradient(0, 68, 0, 212);
  if (night) {
    glassGrad.addColorStop(0, '#eab962');
    glassGrad.addColorStop(0.6, '#c78834');
    glassGrad.addColorStop(1, '#7c4c1b');
  } else {
    glassGrad.addColorStop(0, '#2c3d4d');
    glassGrad.addColorStop(0.55, '#1d2730');
    glassGrad.addColorStop(1, '#151b21');
  }
  ctx.fillStyle = glassGrad;
  ctx.fillRect(14, 68, 484, 144);

  // Subtle interior merchandise silhouettes
  ctx.fillStyle = night ? 'rgba(65,36,14,0.35)' : 'rgba(12,15,18,0.45)';
  ctx.fillRect(42, 168, 92, 44);
  ctx.fillRect(184, 152, 118, 60);
  ctx.fillRect(356, 164, 104, 48);

  // Glass reflection streaks
  if (!night) {
    ctx.fillStyle = 'rgba(195,222,245,0.13)';
    ctx.beginPath();
    ctx.moveTo(50, 68);
    ctx.lineTo(135, 68);
    ctx.lineTo(80, 212);
    ctx.lineTo(18, 212);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(290, 68);
    ctx.lineTo(345, 68);
    ctx.lineTo(295, 212);
    ctx.lineTo(250, 212);
    ctx.closePath();
    ctx.fill();
  }

  // Mullion dividers
  ctx.fillStyle = '#2d251e';
  ctx.fillRect(168, 68, 10, 144);
  ctx.fillRect(334, 68, 10, 144);

  // Paneled wood/brick kickplate at bottom
  ctx.fillStyle = '#332820';
  ctx.fillRect(10, 216, 492, 34);
  ctx.strokeStyle = '#4e3f33';
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 222, 140, 22);
  ctx.strokeRect(184, 222, 144, 22);
  ctx.strokeRect(350, 222, 140, 22);

  return toTexture(c, 1, 1, true);
}

export function awningTexture(stripeA: number, stripeB: number): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 128);
  const w = 32;
  for (let i = 0; i < 8; i++) {
    const col = i % 2 === 0 ? stripeA : stripeB;
    ctx.fillStyle = shade(col, 0);
    ctx.fillRect(i * w, 0, w, 128);
    // Subtle stitched seam & light fold crease between canvas strips
    ctx.fillStyle = 'rgba(20,16,12,0.16)';
    ctx.fillRect(i * w, 0, 1.5, 128);
    ctx.fillStyle = 'rgba(255,250,240,0.08)';
    ctx.fillRect(i * w + 2, 0, 1.5, 128);
  }
  // Fine woven cotton duck canvas cross-hatch grain
  ctx.fillStyle = 'rgba(255,250,238,0.045)';
  for (let y = 0; y < 128; y += 3) ctx.fillRect(0, y, 256, 1);
  ctx.fillStyle = 'rgba(22,18,14,0.045)';
  for (let x = 0; x < 256; x += 3) ctx.fillRect(x, 0, 1, 128);

  // Subtle sun-faded upper slope -> deeper weathered lower valance hem
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, 'rgba(255,248,236,0.10)');
  grad.addColorStop(0.65, 'rgba(0,0,0,0.02)');
  grad.addColorStop(0.84, 'rgba(18,14,10,0.16)');
  grad.addColorStop(1, 'rgba(12,10,8,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  return toTexture(c, 2, 1, true);
}

export function awningBumpTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(128, 128);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? '#969696' : '#6c6c6c';
    ctx.fillRect(0, y, 128, 1);
  }
  for (let x = 0; x < 128; x += 2) {
    ctx.fillStyle = x % 4 === 0 ? 'rgba(170,170,170,0.5)' : 'rgba(90,90,90,0.5)';
    ctx.fillRect(x, 0, 1, 128);
  }
  // Ribbed seam lines every 16px
  ctx.fillStyle = '#484848';
  for (let x = 0; x < 128; x += 16) ctx.fillRect(x, 0, 1, 128);
  return toTexture(c, 2, 1, false);
}

export function signTexture(
  text: string,
  bg = '#241c15',
  fg = '#f0dfa8',
  aspect?: number,
): THREE.CanvasTexture {
  if (aspect) {
    const h = 128;
    const w = Math.round(h * aspect);
    const [c, ctx] = canvas(w, h);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.strokeStyle = 'rgba(240,223,168,0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(13, 13, w - 26, h - 26);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 76px Georgia, "Times New Roman", serif';
    ctx.fillText(text, w / 2, h / 2 + 3, w - 100);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }
  const [c, ctx] = canvas(512, 96);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 500, 84);
  ctx.strokeStyle = 'rgba(240,223,168,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(12, 12, 488, 72);

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = text.length > 18 ? 30 : text.length > 12 ? 36 : 42;
  ctx.font = `bold ${fontSize}px Georgia, "Times New Roman", serif`;
  ctx.fillText(text, 256, 50, 464);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function marqueeTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(1024, 192);
  // Dark iron marquee fascia matching 1924 Capitol photo
  ctx.fillStyle = '#1b1512';
  ctx.fillRect(0, 0, 1024, 192);

  // Ornate top & bottom trim lines
  ctx.fillStyle = '#3a2d22';
  ctx.fillRect(0, 0, 1024, 20);
  ctx.fillRect(0, 166, 1024, 26);

  // Scalloped decorative valence panels along bottom (matching 1924 photo!)
  ctx.fillStyle = '#2d231c';
  for (let x = 24; x < 1024; x += 48) {
    ctx.beginPath();
    ctx.arc(x, 166, 20, 0, Math.PI, false);
    ctx.fill();
  }

  // Glowing white block letters: CAPITOL • THEATRE
  ctx.fillStyle = '#fff9e6';
  ctx.shadowColor = '#ffd278';
  ctx.shadowBlur = 12;
  ctx.font = 'bold 78px "Trebuchet MS", Georgia, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CAPITOL   •   THEATRE', 512, 96);
  ctx.shadowBlur = 0;

  // Painted light bulb accents along fascia border
  for (let x = 20; x < 1024; x += 34) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, 28, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, 158, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function posterTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 448);
  // Dark theatrical poster frame matching 1924 "SCHOOL PALS" poster case
  ctx.fillStyle = '#181412';
  ctx.fillRect(0, 0, 256, 448);
  ctx.fillStyle = '#e7ddc5';
  ctx.fillRect(10, 10, 236, 428);

  // Vintage sepia/crimson silent-film illustration panel
  const grad = ctx.createLinearGradient(0, 20, 0, 280);
  grad.addColorStop(0, '#36231c');
  grad.addColorStop(1, '#7a3b2a');
  ctx.fillStyle = grad;
  ctx.fillRect(20, 20, 216, 260);

  // Stylized silhouettes of 1924 movie characters
  ctx.fillStyle = '#f2e6cc';
  ctx.beginPath();
  ctx.arc(96, 115, 32, 0, Math.PI * 2);
  ctx.arc(162, 128, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241814';
  ctx.beginPath();
  ctx.arc(96, 110, 24, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(58, 152, 76, 120);
  ctx.fillRect(130, 160, 68, 112);

  // Title banner at bottom (matching SCHOOL PALS in 1924 photo)
  ctx.fillStyle = '#181412';
  ctx.fillRect(20, 290, 216, 136);
  ctx.fillStyle = '#f7ecd0';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('SCHOOL', 128, 336);
  ctx.fillText('PALS', 128, 374);
  ctx.fillStyle = '#d4a652';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('MON — TUE', 128, 408);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function lobbyBannerTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 128);
  ctx.fillStyle = '#1d1612';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#e8d8a8';
  ctx.lineWidth = 4;
  ctx.strokeRect(5, 5, 502, 118);
  ctx.textAlign = 'center';
  // Keep every line centered inside the cream border with ~7% breathing room on each side.
  // The bottom credit line used to run almost edge to edge (and read as clipped on angled views).
  const bannerMargin = Math.round(512 * 0.07) + 7; // 7% plus the cream border stroke
  const bannerMaxW = 512 - 2 * bannerMargin;
  const fitLine = (text: string, font: (px: number) => string, px: number, y: number) => {
    ctx.font = font(px);
    const w = ctx.measureText(text).width;
    if (w > bannerMaxW) ctx.font = font(Math.floor(px * (bannerMaxW / w) * 10) / 10);
    ctx.fillText(text, 256, y);
  };
  ctx.fillStyle = '#f5ead0';
  fitLine('What Sort Of Girls Do Men Want?', (px) => `italic ${px}px Georgia, serif`, 20, 30);
  fitLine('The Perfect Flapper', (px) => `bold ${px}px Georgia, serif`, 34, 68);
  ctx.fillStyle = '#e2be70';
  fitLine('with COLLEEN MOORE  •  A First National Picture', (px) => `bold ${px}px Georgia, serif`, 21, 102);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}


export type StoreTheme =
  | 'woolworth'
  | 'drug'
  | 'victrola'
  | 'saddlery'
  | 'jeweler'
  | 'hardware'
  | 'clothing'
  | 'shoes'
  | 'candy'
  | 'books'
  | 'hotel'
  | 'bank'
  | 'generic';

/**
 * Rich 1925 trade-themed display window texture with transom glass, wooden framing,
 * recessed merchandise shelves/displays, and warm interior evening illumination.
 */
export function themedStorefrontTexture(theme: StoreTheme, night: boolean): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 256);

  // Outer storefront wood/iron casing
  ctx.fillStyle = theme === 'woolworth' ? '#5c1416' : '#261e18';
  ctx.fillRect(0, 0, 512, 256);

  // Upper transom glass band (y = 8..46)
  const transGrad = ctx.createLinearGradient(0, 8, 0, 46);
  if (night) {
    transGrad.addColorStop(0, '#ffd888');
    transGrad.addColorStop(1, '#c97e2a');
  } else {
    transGrad.addColorStop(0, '#445869');
    transGrad.addColorStop(1, '#263440');
  }
  ctx.fillStyle = transGrad;
  ctx.fillRect(10, 8, 492, 38);
  // Prism-glass transom mullions
  ctx.strokeStyle = 'rgba(255,244,210,0.22)';
  ctx.lineWidth = 2;
  for (let x = 36; x < 500; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 8);
    ctx.lineTo(x, 46);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3d2d20';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 8, 492, 38);

  // Two large flanking display windows + central recessed wooden doorway
  const wins: Array<[number, number, number, number]> = [
    [12, 54, 174, 152],
    [326, 54, 174, 152],
  ];

  // Center recessed door
  ctx.fillStyle = '#2d1e15';
  ctx.fillRect(194, 54, 124, 194);
  ctx.fillStyle = '#3f291c';
  ctx.fillRect(206, 62, 100, 182);
  // Door glass pane
  const doorGrad = ctx.createLinearGradient(0, 70, 0, 168);
  if (night) {
    doorGrad.addColorStop(0, '#ffda86');
    doorGrad.addColorStop(1, '#b86c22');
  } else {
    doorGrad.addColorStop(0, '#3a4b58');
    doorGrad.addColorStop(1, '#1d2730');
  }
  ctx.fillStyle = doorGrad;
  ctx.fillRect(216, 70, 80, 96);
  ctx.strokeStyle = '#d4af55';
  ctx.lineWidth = 2;
  ctx.strokeRect(216, 70, 80, 96);
  // Brass door handle & kickplate
  ctx.fillStyle = '#c89e44';
  ctx.fillRect(284, 174, 6, 18);
  ctx.fillRect(210, 224, 92, 16);

  // Lower masonry/wood bulkhead kickplates under windows
  ctx.fillStyle = theme === 'woolworth' ? '#6c1618' : '#332922';
  ctx.fillRect(12, 210, 174, 40);
  ctx.fillRect(326, 210, 174, 40);
  ctx.strokeStyle = theme === 'woolworth' ? '#c89c3c' : '#584738';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 217, 158, 26);
  ctx.strokeRect(334, 217, 158, 26);

  for (const [wx, wy, ww, wh] of wins) {
    // Window interior backing
    const bg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    if (night) {
      bg.addColorStop(0, '#ffe199');
      bg.addColorStop(0.55, '#d48d34');
      bg.addColorStop(1, '#6e4219');
    } else {
      bg.addColorStop(0, '#5a4e40');
      bg.addColorStop(0.45, '#463a2e');
      bg.addColorStop(1, '#2a221b');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(wx, wy, ww, wh);

    // Warm overhead window valance / ceiling light bar
    ctx.fillStyle = night ? 'rgba(255,245,205,0.85)' : 'rgba(235,220,185,0.28)';
    ctx.fillRect(wx + 6, wy + 4, ww - 12, 8);

    // Trade-specific display window art
    if (theme === 'woolworth') {
      // Tiered crimson & cream 5 & 10 dime-store notion shelves
      ctx.fillStyle = night ? '#8f1b1f' : '#631417';
      ctx.fillRect(wx + 4, wy + 12, ww - 8, 18);
      ctx.fillStyle = '#f5d97e';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('5¢  &  10¢  NOTIONS', wx + ww / 2, wy + 25);
      // 3 tiered display shelves with colorful penny goods
      const goods = ['#e05248', '#f2d06b', '#528f78', '#d98a4a', '#e8dfd0', '#48689c'];
      for (let row = 0; row < 3; row++) {
        const sy = wy + 64 + row * 34;
        ctx.fillStyle = '#f2e6cf';
        ctx.fillRect(wx + 8, sy, ww - 16, 6);
        for (let col = 0; col < 7; col++) {
          ctx.fillStyle = goods[(row * 3 + col) % goods.length];
          const gx = wx + 14 + col * 22;
          const gh = 14 + ((row + col) % 3) * 4;
          ctx.fillRect(gx, sy - gh, 16, gh);
        }
      }
    } else if (theme === 'drug' || theme === 'victrola') {
      // Hanging glowing apothecary show globes (red, cobalt, amber)
      const globeColors = [
        night ? '#ff3a2e' : '#b82820',
        night ? '#3d8bff' : '#2554a6',
        night ? '#ffbe30' : '#b88320',
      ];
      for (let i = 0; i < 3; i++) {
        const gx = wx + 32 + i * 55;
        ctx.strokeStyle = '#c9a64c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gx, wy + 8);
        ctx.lineTo(gx, wy + 34);
        ctx.stroke();
        ctx.fillStyle = globeColors[i];
        ctx.beginPath();
        ctx.arc(gx, wy + 44, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(gx - 4, wy + 40, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (theme === 'victrola') {
        // Vintage brass-horn Victrola phonograph on a velvet pedestal
        ctx.fillStyle = '#5a1f24';
        ctx.fillRect(wx + 42, wy + 118, 90, 30);
        // Mahogany cabinet
        ctx.fillStyle = '#5a2d18';
        ctx.fillRect(wx + 58, wy + 92, 58, 28);
        // Brass horn
        ctx.fillStyle = night ? '#ffd872' : '#c99d3b';
        ctx.beginPath();
        ctx.moveTo(wx + 86, wy + 92);
        ctx.lineTo(wx + 126, wy + 56);
        ctx.lineTo(wx + 132, wy + 82);
        ctx.closePath();
        ctx.fill();
        // Window card
        ctx.fillStyle = '#f5ead2';
        ctx.fillRect(wx + 14, wy + 124, 58, 22);
        ctx.fillStyle = '#241810';
        ctx.font = 'bold 9px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('VICTROLA', wx + 43, wy + 134);
        ctx.fillText('78 RPM', wx + 43, wy + 143);
      } else {
        // Walnut apothecary shelf & soda fountain poster
        ctx.fillStyle = '#4a2f1d';
        ctx.fillRect(wx + 10, wy + 106, ww - 20, 8);
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#d8c8a2' : '#6c8a6c';
          ctx.fillRect(wx + 16 + i * 24, wy + 82, 14, 24);
        }
        ctx.fillStyle = '#f6ebd4';
        ctx.fillRect(wx + 32, wy + 122, 110, 22);
        ctx.fillStyle = '#7d1c1c';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('ICE COLD SODA · 5¢', wx + 87, wy + 137);
      }
    } else if (theme === 'saddlery') {
      // Leather saddles on wooden stands & coiled harnesses
      ctx.fillStyle = '#3d281a';
      ctx.fillRect(wx + 8, wy + 114, ww - 16, 34);
      // Two leather saddles in profile
      for (const sx of [wx + 48, wx + 124]) {
        // Wooden sawhorse legs
        ctx.strokeStyle = '#6e4c2e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx - 18, wy + 144);
        ctx.lineTo(sx, wy + 100);
        ctx.lineTo(sx + 18, wy + 144);
        ctx.stroke();
        // Rich saddle leather seat + pommel
        ctx.fillStyle = '#7a3f1d';
        ctx.beginPath();
        ctx.ellipse(sx, wy + 96, 26, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9c562c';
        ctx.fillRect(sx - 20, wy + 82, 10, 14);
        // Brass stirrup
        ctx.strokeStyle = '#d4a84c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx + 4, wy + 120, 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Coiled leather harnesses hanging above
      ctx.strokeStyle = '#3c2112';
      ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(wx + 34 + i * 52, wy + 44, 16, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (theme === 'jeweler') {
      // Deep velvet tiered risers with gleaming watches & rings
      ctx.fillStyle = '#1e2236';
      ctx.fillRect(wx + 8, wy + 68, ww - 16, 80);
      ctx.fillStyle = '#2d1c2e';
      ctx.fillRect(wx + 18, wy + 96, ww - 36, 48);
      for (let i = 0; i < 5; i++) {
        const jx = wx + 28 + i * 29;
        // Gold pocket watch / ring stand
        ctx.fillStyle = night ? '#ffe382' : '#d8b454';
        ctx.beginPath();
        ctx.arc(jx, wy + 84, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff9e6';
        ctx.beginPath();
        ctx.arc(jx, wy + 84, 5, 0, Math.PI * 2);
        ctx.fill();
        // Velvet ring box
        ctx.fillStyle = '#5c1e28';
        ctx.fillRect(jx - 7, wy + 114, 14, 12);
        ctx.fillStyle = '#e8f4ff';
        ctx.fillRect(jx - 2, wy + 112, 4, 4);
      }
      ctx.fillStyle = '#f5ecd4';
      ctx.fillRect(wx + 36, wy + 132, 102, 16);
      ctx.fillStyle = '#1c1814';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('WATCHES · DIAMONDS', wx + 87, wy + 143);
    } else if (theme === 'hardware') {
      // Wooden crates, galvanized buckets & hanging hand tools
      // Hanging saws & wrenches on pegboard
      ctx.strokeStyle = '#9aa0a6';
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const tx = wx + 24 + i * 31;
        ctx.fillStyle = '#704422';
        ctx.fillRect(tx - 4, wy + 22, 8, 12);
        ctx.fillStyle = '#a8b0b8';
        ctx.fillRect(tx - 3, wy + 34, 6, 36);
      }
      // Wooden tool crates
      ctx.fillStyle = '#8b653c';
      ctx.fillRect(wx + 14, wy + 104, 58, 42);
      ctx.strokeStyle = '#543a1f';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx + 14, wy + 104, 58, 42);
      // Galvanized buckets
      for (const bx of [wx + 92, wx + 130]) {
        ctx.fillStyle = '#9ca4ac';
        ctx.fillRect(bx, wy + 110, 28, 36);
        ctx.strokeStyle = '#5a6066';
        ctx.strokeRect(bx, wy + 110, 28, 36);
      }
    } else if (theme === 'clothing') {
      // Tailored 1920s suit forms & straw boater hats
      for (const mx of [wx + 48, wx + 124]) {
        // Brass stand
        ctx.fillStyle = '#b89440';
        ctx.fillRect(mx - 2, wy + 108, 4, 38);
        ctx.fillRect(mx - 12, wy + 142, 24, 5);
        // Suit jacket / dress torso
        ctx.fillStyle = mx === wx + 48 ? '#2b3342' : '#4a3529';
        ctx.beginPath();
        ctx.moveTo(mx - 18, wy + 52);
        ctx.lineTo(mx + 18, wy + 52);
        ctx.lineTo(mx + 14, wy + 112);
        ctx.lineTo(mx - 14, wy + 112);
        ctx.closePath();
        ctx.fill();
        // White shirt & tie V
        ctx.fillStyle = '#eee6d4';
        ctx.beginPath();
        ctx.moveTo(mx - 6, wy + 52);
        ctx.lineTo(mx + 6, wy + 52);
        ctx.lineTo(mx, wy + 74);
        ctx.closePath();
        ctx.fill();
        // Straw boater hat above
        ctx.fillStyle = '#e5cf94';
        ctx.fillRect(mx - 14, wy + 34, 28, 10);
        ctx.fillRect(mx - 20, wy + 42, 40, 4);
        ctx.fillStyle = '#222222';
        ctx.fillRect(mx - 14, wy + 40, 28, 3);
      }
    } else if (theme === 'shoes') {
      // Tiered oak risers with lined-up 1920s leather boots & oxfords
      for (let row = 0; row < 3; row++) {
        const sy = wy + 68 + row * 34;
        ctx.fillStyle = '#6c492b';
        ctx.fillRect(wx + 12, sy, ww - 24, 7);
        for (let col = 0; col < 4; col++) {
          const sx = wx + 22 + col * 36;
          ctx.fillStyle = col % 2 === 0 ? '#2b1c14' : '#6e391c';
          ctx.fillRect(sx, sy - 16, 12, 16);
          ctx.fillRect(sx, sy - 7, 22, 7);
        }
      }
    } else if (theme === 'candy') {
      // Colorful rows of glass candy jars & ICE CREAM SODA card
      const jarCols = ['#e64545', '#f2b830', '#58b88a', '#f290a8', '#e8d8b0', '#7c52a8'];
      for (let row = 0; row < 2; row++) {
        const sy = wy + 66 + row * 38;
        ctx.fillStyle = '#efe2c8';
        ctx.fillRect(wx + 10, sy, ww - 20, 6);
        for (let col = 0; col < 6; col++) {
          const jx = wx + 18 + col * 24;
          ctx.fillStyle = jarCols[(row * 2 + col) % jarCols.length];
          ctx.fillRect(jx, sy - 22, 16, 22);
          ctx.fillStyle = '#d8e4ec';
          ctx.fillRect(jx + 2, sy - 26, 12, 4);
        }
      }
      ctx.fillStyle = '#fff5df';
      ctx.fillRect(wx + 24, wy + 122, 126, 22);
      ctx.fillStyle = '#8c1d2c';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('ICE CREAM SODA · 10¢', wx + 87, wy + 137);
    } else if (theme === 'books') {
      // Walnut bookshelves lined with clothbound volumes
      const spines = ['#7c2824', '#264638', '#263858', '#8a6828', '#523426', '#4a2b46'];
      for (let row = 0; row < 3; row++) {
        const sy = wy + 58 + row * 38;
        ctx.fillStyle = '#4e311d';
        ctx.fillRect(wx + 10, sy, ww - 20, 6);
        for (let col = 0; col < 12; col++) {
          ctx.fillStyle = spines[(row * 5 + col) % spines.length];
          const bh = 22 + ((row + col) % 3) * 4;
          ctx.fillRect(wx + 14 + col * 12, sy - bh, 10, bh);
        }
      }
    } else if (theme === 'hotel') {
      // Warm lace-curtained lobby windows with brass table lamp
      ctx.fillStyle = night ? 'rgba(255,234,175,0.45)' : 'rgba(220,210,190,0.32)';
      ctx.fillRect(wx + 10, wy + 10, 34, wh - 18);
      ctx.fillRect(wx + ww - 44, wy + 10, 34, wh - 18);
      ctx.fillStyle = night ? '#ffe699' : '#c8b07a';
      ctx.beginPath();
      ctx.arc(wx + ww / 2, wy + 96, 16, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#8a6a30';
      ctx.fillRect(wx + ww / 2 - 4, wy + 96, 8, 36);
    } else if (theme === 'bank') {
      // Frosted privacy glass with gold pinstripe border
      ctx.fillStyle = night ? 'rgba(255,220,145,0.38)' : 'rgba(205,212,216,0.28)';
      ctx.fillRect(wx + 12, wy + 46, ww - 24, wh - 56);
      ctx.strokeStyle = '#d4af55';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx + 16, wy + 50, ww - 32, wh - 64);
    } else {
      // Honest modest period general-merchandise / dry-goods window
      ctx.fillStyle = '#4e3c2c';
      ctx.fillRect(wx + 12, wy + 102, ww - 24, 7);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#9c8668' : '#6c5844';
        ctx.fillRect(wx + 20 + i * 36, wy + 78, 24, 24);
      }
    }

    // Subtle glass specular reflection diagonal
    ctx.fillStyle = night ? 'rgba(255,244,210,0.06)' : 'rgba(200,224,242,0.14)';
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + ww * 0.42, wy);
    ctx.lineTo(wx + ww * 0.14, wy + wh);
    ctx.lineTo(wx, wy + wh);
    ctx.closePath();
    ctx.fill();

    // Window sash frame
    ctx.strokeStyle = theme === 'woolworth' ? '#c89b3c' : '#3e2d20';
    ctx.lineWidth = 4;
    ctx.strokeRect(wx, wy, ww, wh);
  }

  return toTexture(c, 1, 1, true);
}

/** Iconic crimson-red fascia board with bold raised gold-leaf serif lettering for F. W. Woolworth Co. */
export function woolworthSignTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(1024, 160);
  // Deep Woolworth crimson red
  const grad = ctx.createLinearGradient(0, 0, 0, 160);
  grad.addColorStop(0, '#9e191e');
  grad.addColorStop(0.5, '#861317');
  grad.addColorStop(1, '#6d0e11');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 160);

  // Double raised gold-leaf border
  ctx.strokeStyle = '#f5cf68';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 1008, 144);
  ctx.strokeStyle = 'rgba(245,207,104,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, 988, 124);

  // Subtle drop shadow for raised gilt lettering
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 64px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#3c0608';
  ctx.fillText('F. W. WOOLWORTH CO.   5 & 10¢', 515, 84, 940);

  // Bold gold-leaf lettering
  const gText = ctx.createLinearGradient(0, 42, 0, 118);
  gText.addColorStop(0, '#fff0b2');
  gText.addColorStop(0.5, '#f4c856');
  gText.addColorStop(1, '#c89228');
  ctx.fillStyle = gText;
  ctx.fillText('F. W. WOOLWORTH CO.   5 & 10¢', 512, 81, 940);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** Crisp gold-leaf serif transom / window lettering on transparent glass. */
export function transomLetteringTexture(text: string): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 64);
  ctx.clearRect(0, 0, 512, 64);

  // Thin gold pinline accents above & below
  ctx.strokeStyle = 'rgba(244,209,112,0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 10);
  ctx.lineTo(492, 10);
  ctx.moveTo(20, 54);
  ctx.lineTo(492, 54);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const size = text.length > 26 ? 20 : text.length > 18 ? 24 : 28;
  ctx.font = `bold ${size}px Georgia, "Times New Roman", serif`;
  // Dark outline for legibility against bright or dark glass
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(22,14,8,0.82)';
  ctx.strokeText(text, 256, 33, 468);
  ctx.fillStyle = '#f8d878';
  ctx.fillText(text, 256, 33, 468);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Painted metal hanging blade sign texture (horizontal or vertical). */
export function bladeSignTexture(
  title: string,
  subtitle: string,
  bg: string,
  fg: string,
  vertical = false,
): THREE.CanvasTexture {
  const [c, ctx] = vertical ? canvas(128, 384) : canvas(256, 128);
  const W = c.width;
  const H = c.height;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 5;
  ctx.strokeRect(7, 7, W - 14, H - 14);
  ctx.strokeStyle = 'rgba(248,224,158,0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(14, 14, W - 28, H - 28);

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (vertical) {
    const chars = title.split('');
    const step = (H - 56) / Math.max(1, chars.length);
    ctx.font = 'bold 42px Georgia, "Times New Roman", serif';
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], W / 2, 34 + step * (i + 0.5));
    }
  } else {
    const size = title.length > 9 ? 30 : title.length > 6 ? 38 : 46;
    ctx.font = `bold ${size}px Georgia, "Times New Roman", serif`;
    ctx.fillText(title, W / 2, subtitle ? 50 : 65, W - 34);
    if (subtitle) {
      ctx.font = 'bold 17px Georgia, serif';
      ctx.fillText(subtitle, W / 2, 92, W - 34);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Weathered 1920s painted-brick ghost sign with aged fading & mortar bleed-through. */
export function ghostSignTexture(
  lines: string[],
  panelColor: string,
  textColor: string,
): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 256);
  ctx.clearRect(0, 0, 512, 256);

  // Soft weathered paint backing panel
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = panelColor;
  ctx.fillRect(14, 14, 484, 228);
  ctx.strokeStyle = textColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 464, 208);

  // Lettering
  ctx.globalAlpha = 0.86;
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const yPositions = lines.length === 3 ? [68, 130, 190] : [92, 166];
  lines.forEach((line, idx) => {
    const isMain = idx === 1 || lines.length === 1;
    const size = isMain ? (line.length > 16 ? 38 : 54) : 28;
    ctx.font = `bold ${size}px Georgia, "Times New Roman", serif`;
    ctx.fillText(line, 256, yPositions[idx] ?? 128, 436);
  });

  // Weathering: horizontal mortar lines + random paint flake wear
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  for (let y = 0; y < 256; y += 14) {
    ctx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 240; i++) {
    const rx = hash2(i, 17) * 512;
    const ry = hash2(i, 41) * 256;
    const rw = 4 + hash2(i, 73) * 18;
    const rh = 2 + hash2(i, 99) * 8;
    ctx.fillStyle = `rgba(0,0,0,${(0.18 + hash2(i, 131) * 0.34).toFixed(2)})`;
    ctx.fillRect(rx, ry, rw, rh);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** 1925 Capitol Theatre silent-film lobby poster textures. */
export function silentFilmPosterTexture(
  film: 'phantom' | 'goldrush' | 'bigparade' | 'program',
): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 512);

  if (film === 'phantom') {
    ctx.fillStyle = '#1b1420';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = '#d9b252';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 236, 492);
    // Dramatic crimson & gold arch backdrop
    ctx.fillStyle = '#7c181e';
    ctx.fillRect(24, 28, 208, 224);
    // Opera mask & cloak silhouette
    ctx.fillStyle = '#120d14';
    ctx.beginPath();
    ctx.arc(128, 172, 68, Math.PI, 0);
    ctx.lineTo(196, 252);
    ctx.lineTo(60, 252);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2ead4';
    ctx.beginPath();
    ctx.ellipse(128, 118, 28, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a121a';
    ctx.fillRect(114, 108, 10, 7);
    ctx.fillRect(132, 108, 10, 7);

    ctx.fillStyle = '#f5d472';
    ctx.textAlign = 'center';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('LON CHANEY IN', 128, 282);
    ctx.fillStyle = '#fff5dc';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText('THE PHANTOM', 128, 326);
    ctx.fillText('OF THE OPERA', 128, 362);
    ctx.fillStyle = '#d9b252';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('UNIVERSAL SUPER JEWEL', 128, 412);
    ctx.fillStyle = '#e8dec6';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('MATINEE 15¢ · EVE 25¢', 128, 466);
  } else if (film === 'goldrush') {
    ctx.fillStyle = '#1c2b3c';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = '#f2c84b';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 236, 492);
    // Snowy Klondike mountain peak & golden sun
    ctx.fillStyle = '#f2c84b';
    ctx.beginPath();
    ctx.arc(128, 128, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8eff5';
    ctx.beginPath();
    ctx.moveTo(24, 248);
    ctx.lineTo(108, 104);
    ctx.lineTo(156, 168);
    ctx.lineTo(192, 120);
    ctx.lineTo(232, 248);
    ctx.closePath();
    ctx.fill();
    // Little Tramp bowler & cane silhouette
    ctx.fillStyle = '#18181a';
    ctx.beginPath();
    ctx.arc(128, 182, 14, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(108, 182, 40, 4);
    ctx.fillRect(116, 198, 24, 46);

    ctx.fillStyle = '#f5d472';
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('CHARLIE CHAPLIN', 128, 286);
    ctx.fillStyle = '#fff8e2';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('THE GOLD', 128, 334);
    ctx.fillText('RUSH', 128, 374);
    ctx.fillStyle = '#d4c398';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('A Dramatic Comedy', 128, 416);
    ctx.fillStyle = '#f5d472';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('NOW SHOWING · 1925', 128, 466);
  } else if (film === 'bigparade') {
    ctx.fillStyle = '#2c2218';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = '#e0b050';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 236, 492);
    // Amber sunset horizon + marching silhouettes
    const sky = ctx.createLinearGradient(0, 28, 0, 248);
    sky.addColorStop(0, '#c25824');
    sky.addColorStop(1, '#f0b858');
    ctx.fillStyle = sky;
    ctx.fillRect(24, 28, 208, 220);
    ctx.fillStyle = '#211812';
    ctx.fillRect(24, 212, 208, 36);
    for (let i = 0; i < 5; i++) {
      const sx = 46 + i * 38;
      ctx.beginPath();
      ctx.arc(sx, 166, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(sx - 8, 176, 16, 38);
    }
    ctx.fillStyle = '#f2d488';
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('KING VIDOR PRODUCTION', 128, 284);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('THE BIG', 128, 334);
    ctx.fillText('PARADE', 128, 374);
    ctx.fillStyle = '#d9b252';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('JOHN GILBERT · RENÉE ADORÉE', 128, 418, 210);
    ctx.fillText('MATINEE 15¢ · EVE 25¢', 128, 466);
  } else {
    // Capitol Theatre Program & Admission Board
    ctx.fillStyle = '#1d1612';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = '#e5be62';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 236, 492);
    ctx.strokeStyle = 'rgba(229,190,98,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 216, 472);

    ctx.fillStyle = '#f5d472';
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('CAPITOL', 128, 72);
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('THEATRE · BENTON', 128, 102);

    ctx.fillStyle = '#fff5dc';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('MATINEE 15¢', 128, 178);
    ctx.fillText('EVENING 25¢', 128, 218);
    ctx.fillStyle = '#d9b252';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('Children Under 12 — 10¢', 128, 260);

    ctx.fillStyle = '#f5e8c8';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('THIS WEEK:', 128, 326);
    ctx.font = '16px Georgia, serif';
    ctx.fillText('The Phantom of the Opera', 128, 360);
    ctx.fillText('The Gold Rush', 128, 390);
    ctx.fillText('The Big Parade', 128, 420);
    ctx.fillStyle = '#e5be62';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('ORGAN & PIANO ACCOMPANIMENT', 128, 466, 208);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Classic diagonal red, white, and navy spiral barber-pole glass texture. */
export function barberPoleTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(128, 256);
  ctx.fillStyle = '#f6f2e8';
  ctx.fillRect(0, 0, 128, 256);

  const stripes: Array<[number, string]> = [
    [0, '#b82022'],
    [56, '#1f3664'],
    [112, '#b82022'],
    [168, '#1f3664'],
    [224, '#b82022'],
  ];
  for (const [offset, col] of stripes) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, offset);
    ctx.lineTo(128, offset - 64);
    ctx.lineTo(128, offset - 36);
    ctx.lineTo(0, offset + 28);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, offset + 128);
    ctx.lineTo(128, offset + 64);
    ctx.lineTo(128, offset + 92);
    ctx.lineTo(0, offset + 156);
    ctx.closePath();
    ctx.fill();
  }

  const tex = toTexture(c, 1, 1, true);
  return tex;
}

/** Classic white enamel Roman-numeral jeweler's sidewalk street clock face. */
export function jewelerClockFaceTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = '#f7f1de';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1e1b18';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = '#b89238';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#1a1714';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(romans[i], 128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
  }

  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('JEWELER', 128, 92);
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('BENTON, ILL.', 128, 168);

  // Clock hands set to 10:10
  ctx.strokeStyle = '#181512';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(86, 98);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(176, 86);
  ctx.stroke();
  ctx.fillStyle = '#b89238';
  ctx.beginPath();
  ctx.arc(128, 128, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function sandstoneCurbTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 128);
  // Warm quarried Southern Illinois buff sandstone curb blocks
  ctx.fillStyle = '#c8b494';
  ctx.fillRect(0, 0, 512, 128);
  const blocks = 4;
  const bw = 512 / blocks;
  for (let i = 0; i < blocks; i++) {
    const x = i * bw;
    const tone = (hash2(i, 19) - 0.5) * 18;
    ctx.fillStyle = shade(0xcbb796, tone, tone * 0.9, tone * 0.8);
    ctx.fillRect(x + 2, 2, bw - 4, 124);
    ctx.fillStyle = 'rgba(255,248,232,0.22)';
    ctx.fillRect(x + 2, 2, bw - 4, 12);
    ctx.fillStyle = 'rgba(78,64,46,0.22)';
    ctx.fillRect(x + 2, 114, bw - 4, 12);
    for (let s = 0; s < 55; s++) {
      const sx = x + 4 + hash2(i * 61 + s, 7) * (bw - 8);
      const sy = 6 + hash2(i * 61 + s, 13) * 116;
      ctx.fillStyle = s % 2 === 0 ? 'rgba(92,74,52,0.16)' : 'rgba(245,235,212,0.14)';
      ctx.fillRect(sx, sy, 3, 2);
    }
    ctx.fillStyle = '#7e6f58';
    ctx.fillRect(x, 0, 3, 128);
  }
  return toTexture(c, 1, 1, true);
}

/** Soft 32x64 linear ambient-occlusion strip (dark at v=0, fades to transparent at v=1). */
export function contactStripTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(32, 64);
  const g = ctx.createLinearGradient(0, 64, 0, 0);
  g.addColorStop(0.0, 'rgba(0,0,0,1.0)');
  g.addColorStop(0.28, 'rgba(0,0,0,0.62)');
  g.addColorStop(0.65, 'rgba(0,0,0,0.20)');
  g.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Soft 64x64 radial grounding contact shadow for trees, streetlamps, and vehicles. */
export function contactBlobTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 3, 32, 32, 31);
  g.addColorStop(0.0, 'rgba(0,0,0,0.92)');
  g.addColorStop(0.42, 'rgba(0,0,0,0.58)');
  g.addColorStop(0.75, 'rgba(0,0,0,0.18)');
  g.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

export class TextureBank {
  brick = new Map<number, THREE.CanvasTexture>();
  brickBump: THREE.CanvasTexture | null = IS_IOS ? null : brickBumpTexture(3);
  brickNormal: THREE.CanvasTexture | null = LEAN_MOBILE || !this.brickBump ? null : heightToNormalTexture(this.brickBump.image as HTMLCanvasElement, 2.2, 3, 3);
  brickRoughness: THREE.CanvasTexture | null = LEAN_MOBILE || !this.brickBump ? null : heightToRoughnessTexture(this.brickBump.image as HTMLCanvasElement, 0.96, 0.78, 3, 3);
  limestone = limestoneTexture();
  sandstoneCurb = sandstoneCurbTexture();
  limestoneBump: THREE.CanvasTexture | null = IS_IOS ? null : limestoneBumpTexture();
  limestoneNormal: THREE.CanvasTexture | null = LEAN_MOBILE || !this.limestoneBump ? null : heightToNormalTexture(this.limestoneBump.image as HTMLCanvasElement, 1.8, 2, 2);
  limestoneRoughness: THREE.CanvasTexture | null = LEAN_MOBILE || !this.limestoneBump ? null : heightToRoughnessTexture(this.limestoneBump.image as HTMLCanvasElement, 0.92, 0.64, 2, 2);
  roof = roofTexture();
  grass = grassTexture();
  sidewalk = sidewalkTexture();
  paving = pavingTexture();
  pavingBump: THREE.CanvasTexture | null = IS_IOS ? null : pavingBumpTexture();
  pavingNormal: THREE.CanvasTexture | null = LEAN_MOBILE || !this.pavingBump ? null : heightToNormalTexture(this.pavingBump.image as HTMLCanvasElement, 2.6, 1, 1);
  pavingRoughness: THREE.CanvasTexture | null = LEAN_MOBILE || !this.pavingBump ? null : heightToRoughnessTexture(this.pavingBump.image as HTMLCanvasElement, 0.96, 0.64, 1, 1);
  sidewalkBump: THREE.CanvasTexture | null = IS_IOS ? null : sidewalkBumpTexture();
  sidewalkNormal: THREE.CanvasTexture | null = LEAN_MOBILE || !this.sidewalkBump ? null : heightToNormalTexture(this.sidewalkBump.image as HTMLCanvasElement, 2.0, 1, 1);
  sidewalkRoughness: THREE.CanvasTexture | null = LEAN_MOBILE || !this.sidewalkBump ? null : heightToRoughnessTexture(this.sidewalkBump.image as HTMLCanvasElement, 0.96, 0.78, 1, 1);
  fluteBump: THREE.CanvasTexture | null = IS_IOS ? null : fluteBumpTexture();
  awningBump: THREE.CanvasTexture | null = LEAN_MOBILE ? null : awningBumpTexture();
  contactStrip = contactStripTexture();
  contactBlob = contactBlobTexture();
  windowDay = windowTexture(false, false, 2);
  windowNight = windowTexture(true, false, 2);
  archDay = windowTexture(false, true, 2);
  archNight = windowTexture(true, true, 2);
  storeDay = storefrontTexture(false);
  storeNight = storefrontTexture(true);
  awningRed = awningTexture(0x7e2524, 0xf2e6ce);
  awningGreen = awningTexture(0x264a32, 0xf0e4c8);
  awningNavy = awningTexture(0x1f314e, 0xefe4cc);
  awningTan = awningTexture(0x9b7e58, 0x5c4128);
  awningDark = awningTexture(0x2c2a28, 0x46423c);
  marquee = marqueeTexture();
  poster = posterTexture();
  posterPhantom = silentFilmPosterTexture('phantom');
  posterGoldRush = silentFilmPosterTexture('goldrush');
  posterBigParade = silentFilmPosterTexture('bigparade');
  posterProgram = silentFilmPosterTexture('program');
  lobbyBanner = lobbyBannerTexture();
  woolworthSign = woolworthSignTexture();
  barberPole = barberPoleTexture();
  jewelerClockFace = jewelerClockFaceTexture();
  private themedStore = new Map<string, THREE.CanvasTexture>();

  storeFor(theme: StoreTheme, night: boolean): THREE.CanvasTexture {
    const key = `${theme}:${night ? 'n' : 'd'}`;
    const hit = this.themedStore.get(key);
    if (hit) return hit;
    const tex = themedStorefrontTexture(theme, night);
    this.themedStore.set(key, tex);
    return tex;
  }

  brickFor(color: number): THREE.CanvasTexture {
    const hit = this.brick.get(color);
    if (hit) return hit;
    const tex = brickTexture(color, 3);
    this.brick.set(color, tex);
    return tex;
  }

  /** Scale texture anisotropy across all cached textures for Graphics quality tiers. */
  setAnisotropy(aniso: number): void {
    const clamped = Math.max(1, Math.round(aniso));
    const apply = (t: THREE.Texture | null | undefined) => {
      if (!t || t.anisotropy === clamped) return;
      t.anisotropy = clamped;
      if (!t.userData?.__canvasReleased) t.needsUpdate = true;
    };
    for (const t of this.brick.values()) apply(t);
    for (const t of this.themedStore.values()) apply(t);
    apply(this.brickBump);
    apply(this.brickNormal);
    apply(this.brickRoughness);
    apply(this.limestone);
    apply(this.sandstoneCurb);
    apply(this.limestoneBump);
    apply(this.limestoneNormal);
    apply(this.limestoneRoughness);
    apply(this.roof);
    apply(this.grass);
    apply(this.sidewalk);
    apply(this.sidewalkBump);
    apply(this.sidewalkNormal);
    apply(this.sidewalkRoughness);
    apply(this.paving);
    apply(this.pavingBump);
    apply(this.pavingNormal);
    apply(this.pavingRoughness);
    apply(this.awningRed);
    apply(this.awningGreen);
    apply(this.awningNavy);
    apply(this.awningTan);
    apply(this.awningDark);
    apply(this.awningBump);
  }
}
