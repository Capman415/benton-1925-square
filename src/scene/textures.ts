import * as THREE from 'three';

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

export function brickTexture(base: number, repeat = 3): THREE.CanvasTexture {
  const S = 512;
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
  const S = 512;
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
  const S = 512;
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
  const S = 512;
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
  const S = 512;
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
  const S = 512;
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

    // Subtle interior shade in upper third during day
    if (!night) {
      ctx.fillStyle = 'rgba(218,210,192,0.16)';
      ctx.fillRect(14, 14, 228, 92);
      // Sky reflection diagonal sheen
      ctx.fillStyle = 'rgba(180,212,240,0.14)';
      ctx.beginPath();
      ctx.moveTo(22, 14);
      ctx.lineTo(130, 14);
      ctx.lineTo(42, 370);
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
    ctx.fillStyle = shade(i % 2 === 0 ? stripeA : stripeB, 0);
    ctx.fillRect(i * w, 0, w, 128);
  }
  // Subtle canvas weave shading
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, 108, 256, 20);
  return toTexture(c, 2, 1, true);
}

export function signTexture(
  text: string,
  bg = '#241c15',
  fg = '#f0dfa8',
): THREE.CanvasTexture {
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
  ctx.fillStyle = '#f5ead0';
  ctx.textAlign = 'center';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('What Sort Of Girls Do Men Want?', 256, 30);
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('The Perfect Flapper', 256, 68);
  ctx.fillStyle = '#e2be70';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('with COLLEEN MOORE  •  A First National Picture', 256, 102);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export class TextureBank {
  brick = new Map<number, THREE.CanvasTexture>();
  brickBump = brickBumpTexture(3);
  limestone = limestoneTexture();
  limestoneBump = limestoneBumpTexture();
  roof = roofTexture();
  grass = grassTexture();
  sidewalk = sidewalkTexture();
  paving = pavingTexture();
  pavingBump = pavingBumpTexture();
  sidewalkBump = sidewalkBumpTexture();
  fluteBump = fluteBumpTexture();
  windowDay = windowTexture(false, false, 2);
  windowNight = windowTexture(true, false, 2);
  archDay = windowTexture(false, true, 2);
  archNight = windowTexture(true, true, 2);
  storeDay = storefrontTexture(false);
  storeNight = storefrontTexture(true);
  awningRed = awningTexture(0x7c2c28, 0xeee2ca);
  awningGreen = awningTexture(0x2b4a34, 0xe8d9b0);
  awningTan = awningTexture(0x9a8262, 0x8a7354);
  awningDark = awningTexture(0x2c2a28, 0x3a3734);
  marquee = marqueeTexture();
  poster = posterTexture();
  lobbyBanner = lobbyBannerTexture();

  brickFor(color: number): THREE.CanvasTexture {
    const hit = this.brick.get(color);
    if (hit) return hit;
    const tex = brickTexture(color, 3);
    this.brick.set(color, tex);
    return tex;
  }
}
