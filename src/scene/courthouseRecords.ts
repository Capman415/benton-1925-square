import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Procedural 1925 county-records dressing for the Franklin County Courthouse interior:
 * bound record-book spines, archival boxes / steel record tins, and the Sheriff's notice board.
 * Everything is drawn on canvases at load time (no external assets).
 */

type Ctx = CanvasRenderingContext2D;
type Rect = { u0: number; v0: number; u1: number; v1: number };

function makeCanvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function toTexture(c: HTMLCanvasElement, anisotropy = 8): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  t.needsUpdate = true;
  return t;
}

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

// ---------------------------------------------------------------------------
// Records atlas: 8 x 4 spine cells (128 x 256), then box fronts, page edges, covers.
// ---------------------------------------------------------------------------

const ATLAS_W = 1024;
const ATLAS_H = 1792;
const CELL_W = 128;
const CELL_H = 256;

interface SpineSpec {
  title: string[];
  vol?: string;
  color: string;
  kind: 'leather' | 'buckram';
}

const SPINES: SpineSpec[] = [
  { title: ['DEEDS'], vol: '41', color: '#6b241c', kind: 'leather' },
  { title: ['DEEDS'], vol: '42', color: '#5a1f1a', kind: 'leather' },
  { title: ['DEEDS'], vol: '39', color: '#74302a', kind: 'leather' },
  { title: ['PROBATE'], vol: '17', color: '#1f2c48', kind: 'buckram' },
  { title: ['PROBATE', 'RECORD'], vol: '16', color: '#26324f', kind: 'buckram' },
  { title: ['CIRCUIT', 'COURT'], vol: '1925', color: '#23201d', kind: 'leather' },
  { title: ['TAX ROLL'], vol: '1925', color: '#2f4a33', kind: 'buckram' },
  { title: ['TAX', 'JUDGMENT'], vol: '1924', color: '#34543a', kind: 'buckram' },
  { title: ['MARRIAGES'], vol: '9', color: '#6e2a22', kind: 'leather' },
  { title: ['PLAT BOOK'], vol: '3', color: '#7a5a32', kind: 'buckram' },
  { title: ['MORTGAGES'], vol: '28', color: '#4a2a1c', kind: 'leather' },
  { title: ['CHANCERY'], vol: '12', color: '#1d2740', kind: 'buckram' },
  { title: ['WILLS'], vol: 'G', color: '#5c221c', kind: 'leather' },
  { title: ['BIRTHS'], vol: '4', color: '#2b3d2c', kind: 'buckram' },
  { title: ['INDEX', 'TO DEEDS'], color: '#6b5530', kind: 'buckram' },
  { title: ['COUNTY', 'BOARD'], vol: '1925', color: '#2a2622', kind: 'leather' },
  { title: ['DEEDS'], vol: '40', color: '#612019', kind: 'leather' },
  { title: ['MISC.', 'RECORDS'], vol: '7', color: '#3b2a20', kind: 'leather' },
  { title: ['SURVEYOR'], vol: '2', color: '#70522c', kind: 'buckram' },
  { title: ['ESTATES'], vol: '11', color: '#222e46', kind: 'buckram' },
  { title: ['ILL.', 'REPORTS'], vol: '312', color: '#7a5a2a', kind: 'buckram' },
  { title: ['ILL.', 'REPORTS'], vol: '313', color: '#6f5226', kind: 'buckram' },
  { title: ['ILL.', 'REPORTS'], vol: '314', color: '#806030', kind: 'buckram' },
  { title: ['COURT', 'DOCKET'], vol: '1925', color: '#1c1a18', kind: 'leather' },
  { title: ['DEEDS'], vol: '37', color: '#6d2820', kind: 'leather' },
  { title: ['DEEDS'], vol: '36', color: '#5e221b', kind: 'leather' },
  { title: ['LEVY', 'BOOK'], vol: '1924', color: '#2d4631', kind: 'buckram' },
  { title: ['MARRIAGE', 'INDEX'], color: '#722e24', kind: 'leather' },
  { title: ['JUDGMENT', 'DOCKET'], vol: '8', color: '#202020', kind: 'leather' },
  { title: ['SCHOOL', 'LANDS'], color: '#6a4e2a', kind: 'buckram' },
  { title: ['PROBATE'], vol: '18', color: '#24304c', kind: 'buckram' },
  { title: ['CIRCUIT', 'CLERK'], vol: '1924', color: '#2a2624', kind: 'leather' },
];

interface BoxSpec {
  label: string[];
  style: 'cardboard' | 'steel';
}

const BOXES: BoxSpec[] = [
  { label: ['1924–25', 'WARRANTS'], style: 'cardboard' },
  { label: ['VOTER', 'ROLLS'], style: 'steel' },
  { label: ['ESTATE', 'FILES'], style: 'cardboard' },
  { label: ['TAX BILLS', '1925'], style: 'steel' },
  { label: ['COURT', 'PAPERS'], style: 'cardboard' },
  { label: ['MARRIAGE', 'LICENSES'], style: 'steel' },
  { label: ['DEEDS', '1923–24'], style: 'cardboard' },
  { label: ['PROBATE', 'CLAIMS'], style: 'steel' },
];

// Regions in pixel coordinates (top-left origin).
const PAGE_RECT = { x: 0, y: 1536, w: 256, h: 256 };
const LEATHER_RECT = { x: 256, y: 1536, w: 256, h: 256 };
const BUCKRAM_RECT = { x: 512, y: 1536, w: 256, h: 256 };
const CARDBOARD_RECT = { x: 768, y: 1536, w: 128, h: 256 };
const STEEL_RECT = { x: 896, y: 1536, w: 128, h: 256 };

function pxRectToUV(r: { x: number; y: number; w: number; h: number }, inset = 2): Rect {
  return {
    u0: (r.x + inset) / ATLAS_W,
    u1: (r.x + r.w - inset) / ATLAS_W,
    v1: 1 - (r.y + inset) / ATLAS_H,
    v0: 1 - (r.y + r.h - inset) / ATLAS_H,
  };
}

function noise(ctx: Ctx, x: number, y: number, w: number, h: number, count: number, rnd: () => number, light: string, dark: string): void {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 2 ? light : dark;
    ctx.fillRect(x + rnd() * w, y + rnd() * h, 1 + rnd() * 2.5, 1 + rnd() * 2.5);
  }
}

function drawSpine(ctx: Ctx, x: number, y: number, spec: SpineSpec, rnd: () => number): void {
  const w = CELL_W;
  const h = CELL_H;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = spec.color;
  ctx.fillRect(x, y, w, h);

  if (spec.kind === 'leather') {
    noise(ctx, x, y, w, h, 520, rnd, 'rgba(255,220,180,0.07)', 'rgba(0,0,0,0.13)');
    // worn, lighter patches
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = 'rgba(210,170,120,0.06)';
      ctx.beginPath();
      ctx.ellipse(x + rnd() * w, y + rnd() * h, 8 + rnd() * 18, 6 + rnd() * 14, rnd() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // buckram cloth weave
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 3) {
      ctx.beginPath();
      ctx.moveTo(x + i, y);
      ctx.lineTo(x + i, y + h);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    for (let j = 0; j < h; j += 3) {
      ctx.beginPath();
      ctx.moveTo(x, y + j);
      ctx.lineTo(x + w, y + j);
      ctx.stroke();
    }
    noise(ctx, x, y, w, h, 160, rnd, 'rgba(255,255,255,0.05)', 'rgba(0,0,0,0.08)');
  }

  // Rounded spine shading: dark at the hinge edges, soft highlight down the middle
  const shade = ctx.createLinearGradient(x, 0, x + w, 0);
  shade.addColorStop(0, 'rgba(0,0,0,0.55)');
  shade.addColorStop(0.1, 'rgba(0,0,0,0.18)');
  shade.addColorStop(0.38, 'rgba(255,240,210,0.10)');
  shade.addColorStop(0.62, 'rgba(255,240,210,0.06)');
  shade.addColorStop(0.9, 'rgba(0,0,0,0.2)');
  shade.addColorStop(1, 'rgba(0,0,0,0.58)');
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, w, h);

  // Head and tail caps (slightly darker leather turned over the boards)
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x, y, w, 7);
  ctx.fillRect(x, y + h - 8, w, 8);

  // Raised spine ribs (hubs) with gilt lines
  const ribs = [30, 70, 186, 226];
  for (const ry of ribs) {
    const yy = y + ry;
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(x, yy + 5, w, 3);
    ctx.fillStyle = 'rgba(255,235,200,0.16)';
    ctx.fillRect(x, yy - 4, w, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, yy - 2, w, 7);
    ctx.fillStyle = '#c9a24e';
    ctx.fillRect(x + 4, yy, w - 8, 1.6);
  }

  // Gilt title panel between the middle ribs
  const gold = '#e2be62';
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(x + 12, y + 82, w - 24, 92);
  ctx.strokeStyle = '#b8903e';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 14, y + 84, w - 28, 88);
  ctx.strokeStyle = 'rgba(240,210,130,0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 18, y + 88, w - 36, 80);

  ctx.save();
  ctx.translate(x + w / 2, y + 128);
  ctx.rotate(-Math.PI / 2); // reads bottom-to-top, as on bound ledgers
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = gold;
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 2;
  ctx.shadowOffsetY = 1;
  const lines = spec.title;
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(lines.length > 1 ? 27 : 32, Math.floor(78 / Math.max(1, longest * 0.62)));
  ctx.font = `bold ${size}px Cinzel, "Libre Baskerville", serif`;
  if (lines.length === 1) {
    ctx.fillText(lines[0], 0, spec.vol ? -8 : 0, 80);
  } else {
    lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * (size + 3) + (spec.vol ? -9 : 0), 80));
  }
  ctx.restore();

  if (spec.vol) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = gold;
    ctx.font = 'bold 24px Cinzel, "Libre Baskerville", serif';
    ctx.fillText(spec.vol, x + w / 2, y + 206, w - 30);
  }
  // small gilt ornament near the head
  ctx.fillStyle = '#c9a24e';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 50, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBoxFront(ctx: Ctx, x: number, y: number, spec: BoxSpec, rnd: () => number): void {
  const w = CELL_W * 2;
  const h = CELL_H;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (spec.style === 'cardboard') {
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(x, y, w, h);
    noise(ctx, x, y, w, h, 900, rnd, 'rgba(255,230,190,0.08)', 'rgba(40,22,8,0.10)');
    // scuffed corners
    ctx.fillStyle = 'rgba(50,30,12,0.18)';
    ctx.fillRect(x, y + h - 14, w, 14);
  } else {
    ctx.fillStyle = '#4f5a3c';
    ctx.fillRect(x, y, w, h);
    // brushed enamel streaks
    for (let i = 0; i < 160; i++) {
      ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)';
      const yy = y + rnd() * h;
      ctx.beginPath();
      ctx.moveTo(x, yy);
      ctx.lineTo(x + w, yy + (rnd() - 0.5) * 2);
      ctx.stroke();
    }
    // corner rivets
    ctx.fillStyle = '#b9964a';
    for (const [rx, ry] of [[10, 40], [w - 10, 40], [10, h - 10], [w - 10, h - 10]]) {
      ctx.beginPath();
      ctx.arc(x + rx, y + ry, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // side shading
  const sh = ctx.createLinearGradient(x, 0, x + w, 0);
  sh.addColorStop(0, 'rgba(0,0,0,0.35)');
  sh.addColorStop(0.08, 'rgba(0,0,0,0)');
  sh.addColorStop(0.92, 'rgba(0,0,0,0)');
  sh.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = sh;
  ctx.fillRect(x, y, w, h);

  // Lid: overhanging lip with a seam shadow beneath
  ctx.fillStyle = spec.style === 'cardboard' ? '#96754a' : '#596545';
  ctx.fillRect(x, y, w, 30);
  ctx.fillStyle = 'rgba(255,240,210,0.18)';
  ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x, y + 30, w, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x, y + 35, w, 6);

  // Brass label holder with typed index card
  const lx = x + 34;
  const ly = y + 62;
  const lw = w - 68;
  const lh = 104;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(lx + 3, ly + 4, lw, lh);
  ctx.fillStyle = '#b08a3c';
  ctx.fillRect(lx, ly, lw, lh);
  ctx.fillStyle = '#e6c878';
  ctx.fillRect(lx, ly, lw, 3);
  const card = spec.style === 'cardboard' ? '#efe6cf' : '#e9e2cc';
  ctx.fillStyle = card;
  ctx.fillRect(lx + 9, ly + 9, lw - 18, lh - 18);
  ctx.strokeStyle = 'rgba(90,70,40,0.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const yy = ly + 9 + ((lh - 18) / 4) * i;
    ctx.beginPath();
    ctx.moveTo(lx + 14, yy);
    ctx.lineTo(lx + lw - 14, yy);
    ctx.stroke();
  }
  ctx.fillStyle = '#2a2622';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 27px "Special Elite", "Courier Prime", monospace';
  const n = spec.label.length;
  spec.label.forEach((l, i) => ctx.fillText(l, lx + lw / 2, ly + lh / 2 + (i - (n - 1) / 2) * 34, lw - 26));

  // Brass finger-pull ring
  const cx = x + w / 2;
  const cy = y + 204;
  ctx.fillStyle = '#a8843a';
  ctx.fillRect(cx - 16, cy - 14, 32, 12);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx + 2, cy + 12, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#d4ae55';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy + 10, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

let atlasTexture: THREE.CanvasTexture | null = null;

function recordsAtlas(): THREE.CanvasTexture {
  if (atlasTexture) return atlasTexture;
  const rnd = mulberry32(1925);
  const [c, ctx] = makeCanvas(ATLAS_W, ATLAS_H);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(0, 0, ATLAS_W, ATLAS_H);
  SPINES.forEach((s, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    drawSpine(ctx, col * CELL_W, row * CELL_H, s, rnd);
  });
  BOXES.forEach((b, i) => {
    const col = i % 4;
    const row = 4 + Math.floor(i / 4);
    drawBoxFront(ctx, col * CELL_W * 2, row * CELL_H, b, rnd);
  });

  // Page edges: cream paper with fine horizontal leaf lines
  ctx.fillStyle = '#e6dcc0';
  ctx.fillRect(PAGE_RECT.x, PAGE_RECT.y, PAGE_RECT.w, PAGE_RECT.h);
  for (let j = 0; j < PAGE_RECT.h; j += 3) {
    ctx.fillStyle = j % 9 === 0 ? 'rgba(120,95,60,0.35)' : 'rgba(140,115,75,0.18)';
    ctx.fillRect(PAGE_RECT.x, PAGE_RECT.y + j, PAGE_RECT.w, 1);
  }
  const pg = ctx.createLinearGradient(PAGE_RECT.x, 0, PAGE_RECT.x + PAGE_RECT.w, 0);
  pg.addColorStop(0, 'rgba(90,60,30,0.35)');
  pg.addColorStop(0.15, 'rgba(90,60,30,0)');
  pg.addColorStop(0.85, 'rgba(90,60,30,0)');
  pg.addColorStop(1, 'rgba(90,60,30,0.35)');
  ctx.fillStyle = pg;
  ctx.fillRect(PAGE_RECT.x, PAGE_RECT.y, PAGE_RECT.w, PAGE_RECT.h);

  // Plain leather / buckram cover patches for the sides of volumes
  ctx.fillStyle = '#4a2418';
  ctx.fillRect(LEATHER_RECT.x, LEATHER_RECT.y, LEATHER_RECT.w, LEATHER_RECT.h);
  noise(ctx, LEATHER_RECT.x, LEATHER_RECT.y, LEATHER_RECT.w, LEATHER_RECT.h, 1400, rnd, 'rgba(255,220,180,0.06)', 'rgba(0,0,0,0.12)');
  ctx.fillStyle = '#2a2622';
  ctx.fillRect(BUCKRAM_RECT.x, BUCKRAM_RECT.y, BUCKRAM_RECT.w, BUCKRAM_RECT.h);
  noise(ctx, BUCKRAM_RECT.x, BUCKRAM_RECT.y, BUCKRAM_RECT.w, BUCKRAM_RECT.h, 900, rnd, 'rgba(255,255,255,0.05)', 'rgba(0,0,0,0.1)');

  // Box sides
  ctx.fillStyle = '#7e6039';
  ctx.fillRect(CARDBOARD_RECT.x, CARDBOARD_RECT.y, CARDBOARD_RECT.w, CARDBOARD_RECT.h);
  noise(ctx, CARDBOARD_RECT.x, CARDBOARD_RECT.y, CARDBOARD_RECT.w, CARDBOARD_RECT.h, 500, rnd, 'rgba(255,230,190,0.08)', 'rgba(40,22,8,0.1)');
  ctx.fillStyle = '#485336';
  ctx.fillRect(STEEL_RECT.x, STEEL_RECT.y, STEEL_RECT.w, STEEL_RECT.h);
  noise(ctx, STEEL_RECT.x, STEEL_RECT.y, STEEL_RECT.w, STEEL_RECT.h, 300, rnd, 'rgba(255,255,255,0.04)', 'rgba(0,0,0,0.08)');

  atlasTexture = toTexture(c, 8);
  return atlasTexture;
}

let recordsMaterial: THREE.MeshStandardMaterial | null = null;
export function recordsMaterialShared(): THREE.MeshStandardMaterial {
  if (!recordsMaterial) {
    recordsMaterial = new THREE.MeshStandardMaterial({ map: recordsAtlas(), roughness: 0.7, metalness: 0.04 });
  }
  return recordsMaterial;
}

/** Olive-enamel steel with subtle brushed streaks and speckle, for vault shelving. */
export function shelfSteelTexture(): THREE.CanvasTexture {
  const S = 256;
  const rnd = mulberry32(77);
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#4a5846';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 420; i++) {
    ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    const y = rnd() * S;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y + (rnd() - 0.5) * 3);
    ctx.stroke();
  }
  noise(ctx, 0, 0, S, S, 700, rnd, 'rgba(220,230,200,0.05)', 'rgba(10,15,8,0.09)');
  // faint vertical panel seams
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.fillRect(0, 0, 2, S);
  ctx.fillRect(S - 2, 0, 2, S);
  const t = toTexture(c, 4);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------

type FaceRects = [Rect, Rect, Rect, Rect, Rect, Rect]; // +x, -x, +y, -y, +z, -z

function mappedBox(w: number, h: number, d: number, faces: FaceRects): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  faces.forEach((r, f) => {
    const b = f * 4;
    uv.setXY(b + 0, r.u0, r.v1);
    uv.setXY(b + 1, r.u1, r.v1);
    uv.setXY(b + 2, r.u0, r.v0);
    uv.setXY(b + 3, r.u1, r.v0);
  });
  return g;
}

function spineRect(i: number): Rect {
  const col = i % 8;
  const row = Math.floor(i / 8);
  return pxRectToUV({ x: col * CELL_W, y: row * CELL_H, w: CELL_W, h: CELL_H }, 1);
}

function boxFrontRect(i: number): Rect {
  const col = i % 4;
  const row = 4 + Math.floor(i / 4);
  return pxRectToUV({ x: col * CELL_W * 2, y: row * CELL_H, w: CELL_W * 2, h: CELL_H }, 1);
}

/**
 * Fills one vault shelf with bound county ledgers and archival boxes / record tins.
 * Local frame: shelf front faces +z, boards at y = 1.1 + s*1.55 (thickness 0.12), width w, depth 1.6.
 */
export function buildShelfContents(w: number, seed: number, kind: 'records' | 'law' = 'records'): THREE.Mesh {
  const rnd = mulberry32(seed);
  const geos: THREE.BufferGeometry[] = [];
  const page = pxRectToUV(PAGE_RECT, 6);
  const leather = pxRectToUV(LEATHER_RECT, 6);
  const buckram = pxRectToUV(BUCKRAM_RECT, 6);
  const cardboard = pxRectToUV(CARDBOARD_RECT, 6);
  const steel = pxRectToUV(STEEL_RECT, 6);
  const lawSpines = [20, 21, 22, 5, 23, 28, 11, 19];
  const recordSpines = SPINES.map((_, i) => i).filter((i) => !lawSpines.includes(i) || i === 5);

  const left = -w / 2 + 0.2;
  const right = w / 2 - 0.2;
  for (let s = 0; s < 5; s++) {
    const boardTop = 1.1 + s * 1.55 + 0.06;
    let x = left;
    // Each row: mostly books, with a run of boxes/tins on some rows.
    const boxRow = kind === 'records' && (s === 1 || s === 3 || (s === 4 && rnd() > 0.5));
    const boxStart = boxRow ? left + (right - left) * (0.25 + rnd() * 0.4) : Infinity;
    let boxesPlaced = 0;
    const boxTarget = 2 + Math.floor(rnd() * 2);
    while (x < right - 0.25) {
      const remaining = right - x;
      if (boxRow && x >= boxStart && boxesPlaced < boxTarget && remaining > 1.0) {
        const bi = Math.floor(rnd() * BOXES.length);
        const bw = Math.min(remaining - 0.04, 0.95 + rnd() * 0.3);
        const bh = 0.98 + rnd() * 0.12;
        const bd = 1.3;
        const front = boxFrontRect(bi);
        const side = BOXES[bi].style === 'cardboard' ? cardboard : steel;
        const g = mappedBox(bw, bh, bd, [side, side, side, side, front, side]);
        // lid overhang: a thin slab slightly larger than the box at the top
        const lid = mappedBox(bw + 0.05, 0.07, bd + 0.05, [side, side, side, side, side, side]);
        g.translate(x + bw / 2, boardTop + bh / 2, 0.02);
        lid.translate(x + bw / 2, boardTop + bh - 0.02, 0.02);
        geos.push(g, lid);
        x += bw + 0.05;
        boxesPlaced++;
        continue;
      }
      // occasional small gap
      if (rnd() < 0.06 && x > left) x += 0.08 + rnd() * 0.12;
      const pool = kind === 'law' ? lawSpines : recordSpines;
      const si = pool[Math.floor(rnd() * pool.length)];
      const thick = 0.3 + rnd() * 0.32;
      if (thick > remaining) break;
      const bh = 1.08 + rnd() * 0.24;
      const bd = 1.12 + rnd() * 0.14;
      const spec = SPINES[si];
      const cover = spec.kind === 'leather' ? leather : buckram;
      const lean = rnd() < 0.05 && remaining > thick + 0.5;
      const g = mappedBox(thick, bh, bd, [cover, cover, page, page, spineRect(si), page]);
      if (lean) {
        const ang = 0.16 + rnd() * 0.08;
        g.translate(0, bh / 2, 0);
        g.rotateZ(-ang);
        g.translate(x + thick / 2 + Math.sin(ang) * bh * 0.5, boardTop, 0.04);
        x += thick + Math.sin(ang) * bh + 0.03;
      } else {
        g.translate(x + thick / 2, boardTop + bh / 2, 0.06);
        x += thick + 0.012 + rnd() * 0.02;
      }
      geos.push(g);
    }
  }
  const merged = mergeGeometries(geos, false)!;
  for (const g of geos) g.dispose();
  const mesh = new THREE.Mesh(merged, recordsMaterialShared());
  mesh.name = 'shelf-records';
  return mesh;
}

/** A flat bound ledger lying on a desk or counter, with a gilt-ruled leather cover and page block. */
export function buildFlatLedger(w: number, h: number, d: number, color: 'red' | 'tan' | 'blue' | 'black', title: string): THREE.Mesh {
  const [c, ctx] = makeCanvas(256, 256);
  const base = { red: '#64231d', tan: '#7d6440', blue: '#23314c', black: '#23201d' }[color];
  ctx.fillStyle = '#e4d9bc';
  ctx.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 256; j += 3) {
    ctx.fillStyle = 'rgba(130,105,70,0.25)';
    ctx.fillRect(0, j, 256, 1);
  }
  // cover inset, leaving page edges visible on three sides
  ctx.fillStyle = base;
  ctx.fillRect(0, 8, 240, 240);
  const rnd = mulberry32(title.length * 31 + w * 7);
  noise(ctx, 0, 8, 240, 240, 700, rnd, 'rgba(255,220,180,0.06)', 'rgba(0,0,0,0.12)');
  ctx.fillStyle = '#2a1a12';
  ctx.fillRect(0, 8, 26, 240); // spine edge
  ctx.strokeStyle = '#c9a24e';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 22, 186, 212);
  ctx.lineWidth = 1;
  ctx.strokeRect(47, 29, 172, 198);
  ctx.fillStyle = '#e2be62';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 26px Cinzel, "Libre Baskerville", serif';
  const words = title.split(' ');
  words.forEach((wd, i) => ctx.fillText(wd, 133, 128 + (i - (words.length - 1) / 2) * 32, 160));
  const tex = toTexture(c, 4);
  const cover = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.68 });
  // Page edges on the sides, darker leather on the spine edge (-x)
  const pages = new THREE.MeshStandardMaterial({ map: pageEdgeTexture(), roughness: 0.85 });
  const spine = new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.6 });
  const geo = new THREE.BoxGeometry(w, h, d);
  // Face order: +x, -x, +y, -y, +z, -z
  return new THREE.Mesh(geo, [pages, spine, cover, cover, pages, pages]);
}

let pageEdgeTex: THREE.CanvasTexture | null = null;
function pageEdgeTexture(): THREE.CanvasTexture {
  if (pageEdgeTex) return pageEdgeTex;
  const [c, ctx] = makeCanvas(128, 64);
  ctx.fillStyle = '#e6dcc0';
  ctx.fillRect(0, 0, 128, 64);
  for (let j = 0; j < 64; j += 3) {
    ctx.fillStyle = j % 9 === 0 ? 'rgba(120,95,60,0.38)' : 'rgba(140,115,75,0.2)';
    ctx.fillRect(0, j, 128, 1);
  }
  pageEdgeTex = toTexture(c, 4);
  return pageEdgeTex;
}

// ---------------------------------------------------------------------------
// Sheriff's notice board
// ---------------------------------------------------------------------------

interface DocSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  paper: string;
  pins: 'top' | 'corners';
  draw: (ctx: Ctx, w: number, h: number) => void;
}

function rule(ctx: Ctx, x0: number, x1: number, y: number, color = '#3a2c20', lw = 2): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x1, y);
  ctx.stroke();
}

function centered(ctx: Ctx, text: string, x: number, y: number, font: string, color = '#221a12', maxW?: number): void {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y, maxW);
}

function leftText(ctx: Ctx, text: string, x: number, y: number, font: string, color = '#2a2118', maxW?: number): void {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.fillText(text, x, y, maxW);
}

function stamp(ctx: Ctx, x: number, y: number, r: number, top: string, mid: string, bot: string, rot = -0.2): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = 'rgba(140,32,28,0.78)';
  ctx.fillStyle = 'rgba(140,32,28,0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r - 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `bold ${Math.round(r * 0.26)}px "Libre Baskerville", serif`;
  ctx.fillText(top, 0, -r * 0.38, r * 1.6);
  ctx.font = `bold ${Math.round(r * 0.34)}px "Libre Baskerville", serif`;
  ctx.fillText(mid, 0, r * 0.1, r * 1.6);
  ctx.font = `bold ${Math.round(r * 0.22)}px "Libre Baskerville", serif`;
  ctx.fillText(bot, 0, r * 0.52, r * 1.6);
  ctx.restore();
}

function seal(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(40,32,24,0.75)';
  ctx.fillStyle = 'rgba(40,32,24,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `bold ${Math.round(r * 0.2)}px Cinzel, serif`;
  ctx.fillText('FRANKLIN COUNTY', 0, -r * 0.3, r * 1.3);
  ctx.font = `bold ${Math.round(r * 0.22)}px Cinzel, serif`;
  ctx.fillText('★ SEAL ★', 0, r * 0.08, r * 1.3);
  ctx.font = `bold ${Math.round(r * 0.18)}px Cinzel, serif`;
  ctx.fillText('ILLINOIS · 1818', 0, r * 0.42, r * 1.3);
  ctx.restore();
}

const SERIF = '"Libre Baskerville", Georgia, serif';
const TYPE = '"Special Elite", "Courier Prime", monospace';

function drawSheriffNotice(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  centered(ctx, "SHERIFF'S NOTICE", cx, 58, 'bold 40px Cinzel, serif');
  centered(ctx, 'FRANKLIN COUNTY, ILLINOIS', cx, 92, `bold 21px ${SERIF}`);
  rule(ctx, 40, w - 40, 106, '#3a2c20', 3);
  rule(ctx, 40, w - 40, 112, '#3a2c20', 1);
  const lines = [
    'Notice is hereby given that the',
    'Sheriff\'s Office, east wing of the',
    'Court House on the Public Square,',
    'will receive taxes, serve writs and',
    'attend to all county business',
    'between the hours of 8 o\'clock A. M.',
    'and 5 o\'clock P. M., daily.',
  ];
  lines.forEach((l, i) => centered(ctx, l, cx, 150 + i * 33, `22px ${SERIF}`));
  centered(ctx, 'HENRY DORRIS', cx, 412, `bold 28px ${SERIF}`);
  centered(ctx, 'Sheriff of Franklin County', cx, 440, `italic 20px ${SERIF}`);
  leftText(ctx, 'Benton, Ill., Sept. 1925', 34, h - 26, `italic 19px ${SERIF}`);
  seal(ctx, w - 58, h - 58, 36);
}

function drawCourtTerm(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  centered(ctx, 'FRANKLIN COUNTY', cx, 50, 'bold 30px Cinzel, serif');
  centered(ctx, 'CIRCUIT COURT', cx, 88, 'bold 36px Cinzel, serif');
  centered(ctx, 'SEPTEMBER TERM, 1925', cx, 122, `bold 22px ${SERIF}`);
  rule(ctx, 36, w - 36, 136, '#3a2c20', 3);
  const lines = [
    'Hon. Charles H. Miller, Judge',
    'Second Judicial Circuit',
    '',
    'Court convenes Monday,',
    'September 14, 1925, at 9 A. M.',
    'in the Grand Court Room,',
    'Second Floor, Court House.',
    '',
    'Petit jurors will report',
    'on the first day of term.',
  ];
  lines.forEach((l, i) => centered(ctx, l, cx, 172 + i * 31, i === 0 ? `bold 23px ${SERIF}` : `21px ${SERIF}`));
  centered(ctx, 'Mary Y. Runnels, Circuit Clerk', cx, h - 30, `italic 20px ${SERIF}`);
}

function drawWarrantList(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  centered(ctx, 'WARRANT LIST', cx, 50, 'bold 34px Cinzel, serif');
  centered(ctx, 'County Clerk\'s Office', cx, 80, `italic 20px ${SERIF}`);
  rule(ctx, 30, w - 30, 92, '#3a2c20', 2);
  const rows: Array<[string, string, string]> = [
    ['No.', 'In Favor Of', 'Amount'],
    ['1841', 'Road & Bridge Fund', '$412.60'],
    ['1842', 'Court House Janitor', '$85.00'],
    ['1843', 'Benton Evening News', '$36.40'],
    ['1844', 'County Jail Supplies', '$128.75'],
    ['1845', 'Election Judges', '$210.00'],
    ['1846', 'Jurors & Witnesses', '$347.20'],
    ['1847', 'Township Treasurers', '$96.15'],
  ];
  ctx.font = `19px ${TYPE}`;
  rows.forEach((r, i) => {
    const y = 124 + i * 36;
    const bold = i === 0;
    ctx.fillStyle = '#241c14';
    ctx.font = `${bold ? 'bold ' : ''}19px ${TYPE}`;
    ctx.textAlign = 'left';
    ctx.fillText(r[0], 30, y);
    ctx.fillText(r[1], 92, y, w - 220);
    ctx.textAlign = 'right';
    ctx.fillText(r[2], w - 30, y);
    if (bold) rule(ctx, 28, w - 28, y + 8, '#3a2c20', 1.5);
  });
  stamp(ctx, w - 70, h - 50, 32, 'PAID', 'COUNTY', 'CLERK', 0.18);
  leftText(ctx, 'Fred Bagley, County Clerk', 30, h - 22, `italic 18px ${SERIF}`);
}

function drawReward(ctx: Ctx, w: number, _h: number): void {
  const cx = w / 2;
  centered(ctx, 'REWARD', cx, 60, 'bold 52px "Playfair Display", Cinzel, serif', '#1c140c');
  centered(ctx, '$250', cx, 118, 'bold 54px "Playfair Display", serif', '#7a1f1a');
  rule(ctx, 40, w - 40, 134, '#3a2c20', 3);
  const lines = [
    'Will be paid for information',
    'leading to the arrest and',
    'conviction of any person',
    'guilty of breaking into or',
    'robbing stores and dwellings',
    'in Franklin County.',
  ];
  lines.forEach((l, i) => centered(ctx, l, cx, 160 + i * 22, `21px ${SERIF}`));
  centered(ctx, 'HENRY DORRIS, Sheriff  ·  Benton, Illinois — 1925', cx, _h - 14, `bold 19px ${SERIF}`, '#2a2118', w - 40);
}

function drawDocket(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  centered(ctx, '1925 COURT DOCKET', cx, 48, 'bold 32px Cinzel, serif');
  centered(ctx, 'September Term — Call of Cases', cx, 78, `italic 20px ${SERIF}`);
  rule(ctx, 30, w - 30, 90, '#3a2c20', 2);
  const rows: Array<[string, string]> = [
    ['Mon. 14', 'Grand Jury impaneled'],
    ['Tue. 15', 'Criminal docket'],
    ['Wed. 16', 'Chancery & probate appeals'],
    ['Thu. 17', 'Common law jury trials'],
    ['Fri. 18', 'Motions & petitions'],
    ['Sat. 19', 'Judgments & decrees'],
  ];
  rows.forEach((r, i) => {
    const y = 118 + i * 31;
    leftText(ctx, r[0], 32, y, `bold 21px ${TYPE}`);
    leftText(ctx, r[1], 150, y, `21px ${TYPE}`, '#2a2118', w - 180);
    rule(ctx, 30, w - 30, y + 12, 'rgba(80,60,40,0.35)', 1);
  });
  leftText(ctx, 'By order of the Court', 32, h - 16, `italic 19px ${SERIF}`);
}

function drawClerkHours(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  centered(ctx, 'COUNTY CLERK', cx, 46, 'bold 34px Cinzel, serif');
  centered(ctx, 'Deed & Tax Recording', cx, 76, `italic 22px ${SERIF}`);
  rule(ctx, 34, w - 34, 88, '#3a2c20', 2);
  const lines: Array<[string, boolean]> = [
    ['Office Hours: 8:30 A. M. – 5:00 P. M.', true],
    ['Deeds, mortgages and plats recorded', false],
    ['in the order received.', false],
    ['Marriage licenses issued at the', false],
    ['west office window.', false],
    ["Tax records kept in the County Clerk's Vaults.", false],
  ];
  lines.forEach(([l, bold], i) => centered(ctx, l, cx, 122 + i * 31, `${bold ? 'bold ' : ''}21px ${SERIF}`, '#2a2118', w - 50));
  centered(ctx, 'Fred Bagley, County Clerk', cx, h - 18, `italic 20px ${SERIF}`);
}

function drawPin(ctx: Ctx, x: number, y: number): void {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.arc(x + 3, y + 4, 9, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, 9);
  g.addColorStop(0, '#fff1b8');
  g.addColorStop(0.45, '#d9ae4e');
  g.addColorStop(1, '#7a5a1e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,10,0.6)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

export function sheriffNoticeBoardTexture(): THREE.CanvasTexture {
  const W = 1536;
  const H = 933;
  const rnd = mulberry32(425);
  const [c, ctx] = makeCanvas(W, H);

  // Cork backing
  ctx.fillStyle = '#a87b4c';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const t = rnd();
    ctx.fillStyle = t < 0.4 ? 'rgba(80,50,25,0.28)' : t < 0.75 ? 'rgba(225,190,140,0.25)' : 'rgba(120,80,40,0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, 1.5 + rnd() * 5, 1 + rnd() * 3, rnd() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // old pin holes
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = 'rgba(40,22,10,0.45)';
    ctx.beginPath();
    ctx.arc(40 + rnd() * (W - 80), 40 + rnd() * (H - 80), 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  const docs: DocSpec[] = [
    { x: 70, y: 62, w: 440, h: 480, rot: -0.025, paper: '#f1e8d2', pins: 'corners', draw: drawSheriffNotice },
    { x: 548, y: 50, w: 440, h: 500, rot: 0.018, paper: '#ece2c8', pins: 'top', draw: drawCourtTerm },
    { x: 1030, y: 66, w: 430, h: 470, rot: -0.015, paper: '#f3ead6', pins: 'corners', draw: drawWarrantList },
    { x: 84, y: 566, w: 430, h: 326, rot: 0.02, paper: '#e9dcbe', pins: 'top', draw: drawClerkHours },
    { x: 556, y: 566, w: 420, h: 326, rot: -0.022, paper: '#f4ecd8', pins: 'corners', draw: drawReward },
    { x: 1018, y: 566, w: 440, h: 326, rot: 0.016, paper: '#eee4cc', pins: 'top', draw: drawDocket },
  ];

  for (const d of docs) {
    ctx.save();
    ctx.translate(d.x + d.w / 2, d.y + d.h / 2);
    ctx.rotate(d.rot);
    // cast shadow
    ctx.save();
    ctx.shadowColor = 'rgba(20,10,4,0.55)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 7;
    ctx.shadowOffsetY = 9;
    ctx.fillStyle = d.paper;
    ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
    ctx.restore();
    // paper tone with slight aging toward edges
    ctx.fillStyle = d.paper;
    ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
    const edge = ctx.createRadialGradient(0, 0, Math.min(d.w, d.h) * 0.3, 0, 0, Math.max(d.w, d.h) * 0.62);
    edge.addColorStop(0, 'rgba(150,110,60,0)');
    edge.addColorStop(1, 'rgba(140,100,50,0.22)');
    ctx.fillStyle = edge;
    ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
    noise(ctx, -d.w / 2, -d.h / 2, d.w, d.h, 500, rnd, 'rgba(255,255,255,0.10)', 'rgba(120,90,50,0.06)');
    ctx.translate(-d.w / 2, -d.h / 2);
    d.draw(ctx, d.w, d.h);
    ctx.restore();
  }

  // Pins on top of the sheets (positions follow each sheet's rotation approximately)
  for (const d of docs) {
    const cx = d.x + d.w / 2;
    const cy = d.y + d.h / 2;
    const place = (lx: number, ly: number) => {
      const px = cx + lx * Math.cos(d.rot) - ly * Math.sin(d.rot);
      const py = cy + lx * Math.sin(d.rot) + ly * Math.cos(d.rot);
      drawPin(ctx, px, py);
    };
    if (d.pins === 'top') {
      place(0, -d.h / 2 + 16);
    } else {
      place(-d.w / 2 + 18, -d.h / 2 + 18);
      place(d.w / 2 - 18, -d.h / 2 + 18);
    }
  }

  // Dark oak frame
  ctx.strokeStyle = '#3a2414';
  ctx.lineWidth = 30;
  ctx.strokeRect(15, 15, W - 30, H - 30);
  ctx.strokeStyle = '#5a3a20';
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, W - 64, H - 64);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, W - 60, H - 60);

  return toTexture(c, 8);
}
