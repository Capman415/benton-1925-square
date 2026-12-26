import * as THREE from 'three';
import { FAMILY_LINEAGES } from '../data/familyLineages';

const SERIF = 'Georgia, "Times New Roman", serif';

function chartTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1536;
  const ctx = c.getContext('2d')!;
  const W = c.width;
  const H = c.height;

  const bg = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1250);
  bg.addColorStop(0, '#f6e9c9');
  bg.addColorStop(0.7, '#ecd9af');
  bg.addColorStop(1, '#d2b783');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Deterministic parchment grain.
  let seed = 1925;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(92,62,30,0.055)' : 'rgba(255,248,225,0.12)';
    ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 4, 1 + rnd() * 3);
  }

  const ink = '#3b2818';
  const red = '#7a3b2a';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 12;
  ctx.strokeRect(34, 34, W - 68, H - 68);
  ctx.lineWidth = 3;
  ctx.strokeRect(58, 58, W - 116, H - 116);
  ctx.lineWidth = 3;
  ctx.strokeRect(72, 72, W - 144, H - 144);

  // Engraved corner ornaments.
  for (const [x, y] of [[72, 72], [W - 72, 72], [72, H - 72], [W - 72, H - 72]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = red;
    ctx.fillRect(-22, -22, 44, 44);
    ctx.strokeStyle = '#f1e2bd';
    ctx.lineWidth = 4;
    ctx.strokeRect(-12, -12, 24, 24);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const text = (s: string, x: number, y: number, font: string, color = ink, max = W - 220) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(s, x, y, max);
  };

  text('FRANKLIN COUNTY COURTHOUSE  ·  BENTON, ILLINOIS', W / 2, 132, `600 40px ${SERIF}`, red);
  text('Benton Family Lineages', W / 2, 238, `bold 142px ${SERIF}`, ink, 1780);
  text('1839 – Present', W / 2, 352, `italic 66px ${SERIF}`, red);

  // Divider with central diamond.
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(250, 414); ctx.lineTo(W / 2 - 36, 414);
  ctx.moveTo(W / 2 + 36, 414); ctx.lineTo(W - 250, 414);
  ctx.stroke();
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.moveTo(W / 2, 396); ctx.lineTo(W / 2 + 20, 414); ctx.lineTo(W / 2, 432); ctx.lineTo(W / 2 - 20, 414);
  ctx.closePath(); ctx.fill();

  // Pedigree-style tree: founding root branching into family cartouches.
  const rootY = 486;
  ctx.fillStyle = '#3f2c1c';
  ctx.fillRect(W / 2 - 390, rootY - 44, 780, 88);
  ctx.strokeStyle = '#a77b3c';
  ctx.lineWidth = 4;
  ctx.strokeRect(W / 2 - 378, rootY - 33, 756, 66);
  text('THE PUBLIC SQUARE', W / 2, rootY + 2, `bold 50px ${SERIF}`, '#f6e9c9', 720);

  const count = FAMILY_LINEAGES.length;
  const cols = count <= 12 ? 3 : count <= 20 ? 4 : 5;
  const rows = Math.ceil(count / cols);
  const left = 130;
  const right = W - 130;
  const top = 600;
  const bottom = 1370;
  const gapX = 34;
  const gapY = 28;
  const bw = (right - left - gapX * (cols - 1)) / cols;
  const bh = (bottom - top - gapY * (rows - 1)) / rows;

  const centers = FAMILY_LINEAGES.map((_, i) => {
    const r = Math.floor(i / cols);
    const col = i % cols;
    const inRow = Math.min(cols, count - r * cols);
    const rowW = inRow * bw + (inRow - 1) * gapX;
    return {
      x: W / 2 - rowW / 2 + col * (bw + gapX) + bw / 2,
      y: top + r * (bh + gapY) + bh / 2,
    };
  });

  // Connector lines behind the cartouches.
  ctx.strokeStyle = 'rgba(80,52,29,0.78)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(W / 2, rootY + 44);
  ctx.lineTo(W / 2, top - 34);
  const firstRow = centers.slice(0, Math.min(cols, count));
  if (firstRow.length) {
    ctx.moveTo(firstRow[0].x, top - 34);
    ctx.lineTo(firstRow[firstRow.length - 1].x, top - 34);
  }
  centers.forEach((p, i) => {
    if (i < cols) {
      ctx.moveTo(p.x, top - 34);
      ctx.lineTo(p.x, p.y - bh / 2);
    } else {
      const above = centers[i - cols];
      ctx.moveTo(above.x, above.y + bh / 2);
      ctx.lineTo(p.x, p.y - bh / 2);
    }
  });
  ctx.stroke();

  FAMILY_LINEAGES.forEach((f, i) => {
    const { x, y } = centers[i];
    ctx.fillStyle = '#f7ecd0';
    ctx.fillRect(x - bw / 2, y - bh / 2, bw, bh);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(x - bw / 2, y - bh / 2, bw, bh);
    ctx.strokeStyle = 'rgba(122,59,42,0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - bw / 2 + 9, y - bh / 2 + 9, bw - 18, bh - 18);

    const place = f.sides[0] === 'Courthouse'
      ? 'Courthouse & Square'
      : f.sides[0] === 'Off the Square'
        ? 'Benton'
        : `${f.sides[0]} Side`;
    const nameSize = Math.min(62, bh * 0.43);
    text(f.shortName, x, y - bh * 0.13, `bold ${nameSize}px ${SERIF}`, ink, bw - 40);
    text(place, x, y + bh * 0.25, `italic ${Math.min(34, bh * 0.25)}px ${SERIF}`, red, bw - 40);
  });

  text('FOUNDING ROOTS   —   THE 1925 SQUARE   —   LATER GENERATIONS', W / 2, 1422, `600 38px ${SERIF}`, ink, 1740);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

function plaqueTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#e0bd72');
  g.addColorStop(0.5, '#c69c4c');
  g.addColorStop(1, '#a97f35');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 128);
  ctx.strokeStyle = '#5c401b';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 1008, 112);
  ctx.fillStyle = '#2d1d0e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 54px ${SERIF}`;
  ctx.fillText('OPEN THE FAMILY LINEAGES', 512, 67, 960);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Framed, clickable pedigree chart. Local origin is the wall surface; local +Z faces the room. */
export function buildFamilyLineageChart(mats: { darkWalnut: THREE.Material; walnut: THREE.Material; brass: THREE.Material }): THREE.Group {
  const g = new THREE.Group();
  g.name = 'benton-family-lineages-chart';
  g.userData.familyLineages = true;

  const w = 6.6;
  const h = 4.95;
  const box = (mat: THREE.Material, bw: number, bh: number, bd: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };

  // Backing board, dark wood molding, and inner brass liner.
  box(mats.darkWalnut, w + 0.64, h + 0.64, 0.16, 0, 0, 0.08);
  const rail = 0.3;
  box(mats.walnut, w + 0.64, rail, 0.3, 0, h / 2 + 0.17, 0.15);
  box(mats.walnut, w + 0.64, rail, 0.3, 0, -h / 2 - 0.17, 0.15);
  box(mats.walnut, rail, h + 0.04, 0.3, -w / 2 - 0.17, 0, 0.15);
  box(mats.walnut, rail, h + 0.04, 0.3, w / 2 + 0.17, 0, 0.15);
  box(mats.brass, w + 0.08, 0.07, 0.08, 0, h / 2 + 0.015, 0.25);
  box(mats.brass, w + 0.08, 0.07, 0.08, 0, -h / 2 - 0.015, 0.25);
  box(mats.brass, 0.07, h + 0.08, 0.08, -w / 2 - 0.015, 0, 0.25);
  box(mats.brass, 0.07, h + 0.08, 0.08, w / 2 + 0.015, 0, 0.25);

  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const corner = box(mats.brass, 0.2, 0.2, 0.06, sx * (w / 2 + 0.17), sy * (h / 2 + 0.17), 0.32);
      corner.rotation.z = Math.PI / 4;
    }
  }

  const tex = chartTexture();
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      map: tex,
      emissive: 0xffffff,
      emissiveMap: tex,
      emissiveIntensity: 0.38,
      roughness: 0.78,
    }),
  );
  face.name = 'benton-family-lineages-face';
  face.position.set(0, 0, 0.2);
  g.add(face);

  // Brass picture lamp above the frame.
  box(mats.brass, 0.1, 0.1, 0.62, 0, h / 2 + 0.48, 0.31);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.6, 16), mats.brass);
  lamp.rotation.z = Math.PI / 2;
  lamp.position.set(0, h / 2 + 0.48, 0.62);
  g.add(lamp);

  // Small brass plaque inviting visitors to open the chart.
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.4),
    new THREE.MeshStandardMaterial({ map: plaqueTexture(), roughness: 0.45, metalness: 0.15 }),
  );
  plaque.position.set(0, -h / 2 - 0.62, 0.06);
  g.add(plaque);
  box(mats.darkWalnut, 3.32, 0.5, 0.05, 0, -h / 2 - 0.62, 0.025);

  g.traverse((o) => {
    o.userData.familyLineages = true;
    o.userData.noBatch = true;
  });
  return g;
}
