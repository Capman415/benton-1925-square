import * as THREE from 'three';

function canvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  return [c, ctx];
}

function toTexture(c: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function hex(n: number): string {
  return `#${n.toString(16).padStart(6, '0')}`;
}

function shade(n: number, amt: number): string {
  const r = Math.min(255, Math.max(0, ((n >> 16) & 255) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amt));
  const b = Math.min(255, Math.max(0, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}

export function brickTexture(base: number, repeat = 4): THREE.CanvasTexture {
  const [c, ctx] = canvas(256);
  ctx.fillStyle = '#cbb8a0';
  ctx.fillRect(0, 0, 256, 256);
  const bw = 32;
  const bh = 14;
  for (let row = 0; row < 20; row++) {
    const offset = row % 2 === 0 ? 0 : bw / 2;
    for (let col = -1; col < 10; col++) {
      const x = col * bw + offset;
      const y = row * bh;
      const jitter = ((row * 17 + col * 13) % 18) - 9;
      ctx.fillStyle = shade(base, jitter);
      ctx.fillRect(x + 1, y + 1, bw - 2, bh - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x + 2, y + 2, bw - 6, 3);
    }
  }
  return toTexture(c, repeat, repeat);
}

export function limestoneTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(256);
  ctx.fillStyle = '#d9d0c0';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = (i * 47) % 256;
    const y = (i * 91) % 256;
    ctx.fillStyle = `rgba(120,110,90,${0.04 + (i % 5) * 0.015})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = 'rgba(90,80,70,0.18)';
  for (let y = 0; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  return toTexture(c, 2, 2);
}

export function roofTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(128);
  ctx.fillStyle = '#4a4038';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? '#3e362f' : '#554940';
    ctx.fillRect(0, y, 128, 7);
  }
  return toTexture(c, 4, 4);
}

export function grassTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(256);
  ctx.fillStyle = '#4f7a38';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = (i * 73) % 256;
    const y = (i * 37) % 256;
    ctx.fillStyle = i % 3 === 0 ? '#5d8a42' : i % 3 === 1 ? '#3f682c' : '#6a9448';
    ctx.fillRect(x, y, 2, 3);
  }
  return toTexture(c, 18, 18);
}

export function sidewalkTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(256);
  ctx.fillStyle = '#c5c0b4';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#a8a294';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = `rgba(90,86,78,${0.05 + (i % 4) * 0.02})`;
    ctx.fillRect((i * 29) % 256, (i * 53) % 256, 2, 2);
  }
  return toTexture(c, 8, 8);
}

export function pavingTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(256);
  ctx.fillStyle = '#6a5344';
  ctx.fillRect(0, 0, 256, 256);
  const bw = 18;
  const bh = 8;
  for (let row = 0; row < 36; row++) {
    const offset = row % 2 === 0 ? 0 : bw / 2;
    for (let col = -1; col < 16; col++) {
      const jitter = ((row * 11 + col * 7) % 16) - 8;
      ctx.fillStyle = shade(0x8a4a38, jitter);
      ctx.fillRect(col * bw + offset + 1, row * bh + 1, bw - 2, bh - 2);
    }
  }
  return toTexture(c, 22, 22);
}

export function windowTexture(lit: boolean, arched: boolean, panes = 2): THREE.CanvasTexture {
  const [c, ctx] = canvas(128);
  ctx.fillStyle = '#3a2a22';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#d8cfc0';
  if (arched) {
    ctx.beginPath();
    ctx.moveTo(10, 118);
    ctx.lineTo(10, 48);
    ctx.quadraticCurveTo(64, 4, 118, 48);
    ctx.lineTo(118, 118);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(8, 8, 112, 112);
  }
  ctx.fillStyle = lit ? '#f0c56a' : '#6f8ea3';
  if (arched) {
    ctx.beginPath();
    ctx.moveTo(18, 112);
    ctx.lineTo(18, 52);
    ctx.quadraticCurveTo(64, 16, 110, 52);
    ctx.lineTo(110, 112);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(16, 16, 96, 96);
  }
  ctx.strokeStyle = '#efe6d4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, arched ? 28 : 16);
  ctx.lineTo(64, 112);
  ctx.stroke();
  if (panes > 1) {
    ctx.beginPath();
    ctx.moveTo(16, 64);
    ctx.lineTo(112, 64);
    ctx.stroke();
  }
  if (lit) {
    ctx.fillStyle = 'rgba(255, 220, 140, 0.25)';
    ctx.fillRect(20, 20, 88, 88);
  }
  return toTexture(c, 1, 1);
}

export function storefrontTexture(lit: boolean): THREE.CanvasTexture {
  const [c, ctx] = canvas(256);
  ctx.fillStyle = '#2a221c';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#cfc4b0';
  ctx.fillRect(8, 8, 240, 240);
  ctx.fillStyle = lit ? '#e8b85a' : '#7f9aab';
  ctx.fillRect(18, 28, 100, 170);
  ctx.fillRect(138, 28, 100, 170);
  ctx.fillStyle = '#3a2c24';
  ctx.fillRect(118, 70, 20, 150);
  ctx.fillStyle = lit ? '#f2d48a' : '#9bb0bc';
  ctx.fillRect(122, 78, 12, 18);
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(8, 208, 240, 40);
  ctx.fillStyle = '#d8c8a8';
  ctx.fillRect(18, 12, 220, 14);
  return toTexture(c, 1, 1);
}

export function signTexture(text: string, bg = '#1d2a22', fg = '#f3e2b0'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = '#d4b36a';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 88);
  ctx.fillStyle = fg;
  ctx.font = 'bold 36px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = text.length > 22 ? `${text.slice(0, 21)}…` : text;
  ctx.fillText(label || ' ', 256, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function awningTexture(a: number, b: number): THREE.CanvasTexture {
  const [c, ctx] = canvas(128);
  for (let x = 0; x < 128; x += 16) {
    ctx.fillStyle = (x / 16) % 2 === 0 ? hex(a) : hex(b);
    ctx.fillRect(x, 0, 16, 128);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, 110, 128, 18);
  return toTexture(c, 2, 1);
}

export function marqueeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  ctx.fillStyle = '#1a120c';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.fillStyle = '#f4e6b8';
  ctx.font = 'bold 78px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CAPITOL  THEATRE', 512, 96);
  for (let x = 16; x < 1024; x += 28) {
    ctx.fillStyle = '#ffe7a0';
    ctx.beginPath();
    ctx.arc(x, 16, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, 176, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function posterTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  ctx.fillStyle = '#2a1810';
  ctx.fillRect(0, 0, 256, 384);
  ctx.fillStyle = '#c45c4a';
  ctx.fillRect(12, 12, 232, 360);
  ctx.fillStyle = '#f3e2b0';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCHOOL PALS', 128, 70);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('NOW PLAYING', 128, 120);
  ctx.fillText('CAPITOL', 128, 200);
  ctx.fillText('THEATRE', 128, 230);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('1925', 128, 320);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export class TextureBank {
  brick = new Map<number, THREE.CanvasTexture>();
  limestone = limestoneTexture();
  roof = roofTexture();
  grass = grassTexture();
  sidewalk = sidewalkTexture();
  paving = pavingTexture();
  windowDay = windowTexture(false, false);
  windowNight = windowTexture(true, false);
  archDay = windowTexture(false, true, 1);
  archNight = windowTexture(true, true, 1);
  storeDay = storefrontTexture(false);
  storeNight = storefrontTexture(true);
  awningRed = awningTexture(0x8b2e2e, 0xf0e6d0);
  awningGreen = awningTexture(0x2e4a32, 0xe8d8a8);
  marquee = marqueeTexture();
  poster = posterTexture();

  brickFor(color: number): THREE.CanvasTexture {
    const hit = this.brick.get(color);
    if (hit) return hit;
    const tex = brickTexture(color, 3);
    this.brick.set(color, tex);
    return tex;
  }
}
