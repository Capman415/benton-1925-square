import * as THREE from 'three';

/**
 * 1925 painted-brick side-wall advertisements, styled after Christopher's photo of the
 * Howard & Casey Wholesale Grocers warehouse in Benton: warm cream block lettering with
 * dark-brown border frames, rule lines and horizontal fascia bands, painted straight onto
 * dark red-brown brick. In 1925 these are freshly painted or only gently weathered, so the
 * paint stays solid and legible; only the brick/mortar grain shows faintly through.
 */

export interface PaintedBrickAdSpec {
  id: string;
  building: string;
  wall: string;
  lines: { text: string; size: number; band?: boolean }[];
  /** World-space placement of the decal center. */
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
}

const CREAM = '#f1e6c6';
const CREAM_BAND = '#efe2bf';
const DARK = '#2a1a12';

function hash(i: number, s: number): number {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function paintedBrickAdTexture(spec: PaintedBrickAdSpec): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round((W * spec.height) / spec.width);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  // Dark outer border frame + inner rule (reference: dark framed panels on brick)
  ctx.fillStyle = DARK;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 14;
  ctx.strokeStyle = DARK;
  ctx.strokeRect(16, 16, W - 32, H - 32);
  ctx.globalAlpha = 0.82;
  ctx.lineWidth = 4;
  ctx.strokeRect(38, 38, W - 76, H - 76);

  // Text rows
  const n = spec.lines.length;
  const top = 56;
  const bottom = H - 56;
  const weights = spec.lines.map((l) => (l.band ? 1.25 : 1) * (l.size / 60));
  const total = weights.reduce((a, b) => a + b, 0);
  let y = top;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  spec.lines.forEach((line, i) => {
    const rowH = ((bottom - top) * weights[i]) / total;
    const cy = y + rowH / 2;
    if (line.band) {
      // Cream horizontal fascia band with dark lettering (reference fascia bands)
      ctx.globalAlpha = 0.93;
      ctx.fillStyle = CREAM_BAND;
      ctx.fillRect(52, y + rowH * 0.08, W - 104, rowH * 0.84);
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = DARK;
      ctx.lineWidth = 5;
      ctx.strokeRect(52, y + rowH * 0.08, W - 104, rowH * 0.84);
      ctx.fillStyle = DARK;
    } else {
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = CREAM;
    }
    const px = Math.round((line.size / 60) * rowH * 0.62);
    ctx.font = `900 ${px}px "Arial Black", "Arial Bold", Impact, Arial, sans-serif`;
    // Slight dark drop edge for hand-painted depth
    if (!line.band) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = DARK;
      ctx.fillText(line.text, W / 2 + 4, cy + 4, W - 130);
      ctx.restore();
      ctx.fillStyle = CREAM;
      ctx.globalAlpha = 0.95;
    }
    ctx.fillText(line.text, W / 2, cy, W - 130);
    // Thin rule lines between rows
    if (i > 0 && !line.band && !spec.lines[i - 1].band) {
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = CREAM;
      ctx.fillRect(W * 0.3, y - 2, W * 0.4, 3);
    }
    y += rowH;
  });
  void n;

  // Gentle weathering: a few small worn flecks (not a faded ghost sign)
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 420; i++) {
    const rx = hash(i, 3) * W;
    const ry = hash(i, 7) * H;
    ctx.fillStyle = `rgba(0,0,0,${(0.08 + hash(i, 11) * 0.16).toFixed(2)})`;
    ctx.fillRect(rx, ry, 2 + hash(i, 13) * 7, 1 + hash(i, 17) * 3);
  }
  // Subtle brick-course mortar lines bleeding through the paint
  const course = H / Math.max(6, Math.round(spec.height / 0.36));
  for (let yy = course; yy < H; yy += course) {
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    ctx.fillRect(0, yy, W, 1.6);
  }
  // Vertical head joints, staggered per course
  let row = 0;
  for (let yy = 0; yy < H; yy += course, row++) {
    const brick = course * 3.1;
    const off = row % 2 ? brick / 2 : 0;
    for (let xx = off; xx < W; xx += brick) {
      ctx.fillStyle = 'rgba(0,0,0,0.09)';
      ctx.fillRect(xx, yy, 1.4, course);
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export const PAINTED_BRICK_ADS: PaintedBrickAdSpec[] = [
  {
    id: 'howard-casey',
    building: 'n301 (Rea Realty, NE corner of North Side on N. Main)',
    wall: 'east return wall facing North Main Street',
    lines: [
      { text: 'HOWARD & CASEY', size: 92 },
      { text: 'WHOLESALE GROCERS', size: 58 },
      { text: 'HO-CA-CO PURE FOODS', size: 52, band: true },
    ],
    position: [-26.6 + 0.1, 15.8, -174.5],
    rotationY: Math.PI / 2,
    width: 32,
    height: 15,
  },
  {
    id: 'campbell',
    building: 'e1106 (1106 East Side bank, corner on E. Main)',
    wall: 'north return wall facing East Main Street',
    lines: [
      { text: 'W. E. CAMPBELL', size: 88 },
      { text: 'HARDWARE & FURNITURE', size: 56, band: true },
      { text: '1101 PUBLIC SQUARE · BENTON', size: 40 },
    ],
    position: [216.5, 15.6, 31.5 - 0.1],
    rotationY: Math.PI,
    width: 34,
    height: 14,
  },
  {
    id: 'jackson',
    building: 'w601 (Hart Building, SW corner on W. Main)',
    wall: 'north return wall facing West Main Street',
    lines: [
      { text: 'A. D. JACKSON', size: 90 },
      { text: 'SADDLERY CO.', size: 70 },
      { text: 'HARNESS & LEATHER GOODS', size: 46, band: true },
    ],
    position: [-218.5, 15.8, 32.4 - 0.1],
    rotationY: Math.PI,
    width: 24,
    height: 12,
  },
  {
    id: 'walker',
    building: 'w506 (506 West Side, NW corner on W. Main)',
    wall: 'south return wall facing West Main Street (west/rear portion)',
    lines: [
      { text: 'J. V. WALKER & SONS', size: 84 },
      { text: 'QUALITY CLOTHIERS', size: 56, band: true },
      { text: 'SOUTH SIDE PUBLIC SQUARE', size: 40 },
    ],
    position: [-219, 15.6, -17.8 + 0.1],
    rotationY: 0,
    width: 28,
    height: 13,
  },
];

export function buildPaintedBrickAds(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'painted-brick-ads-1925';
  for (const spec of PAINTED_BRICK_ADS) {
    const mat = new THREE.MeshStandardMaterial({
      map: paintedBrickAdTexture(spec),
      transparent: true,
      roughness: 0.9,
      metalness: 0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.width, spec.height), mat);
    mesh.position.set(...spec.position);
    mesh.rotation.y = spec.rotationY;
    mesh.name = `painted-brick-ad-${spec.id}`;
    mesh.userData.paintedBrickAd = spec.id;
    group.add(mesh);
  }
  return group;
}
