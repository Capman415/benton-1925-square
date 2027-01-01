import * as THREE from 'three';
import { LEAN_MOBILE } from './deviceProfile';
import type { BuildingSpec } from '../data/layout';
import type { StoreTheme } from './textures';
import { buildShadowboxDisplay, buildStorefrontDisplayRoom, getPrismTransomTexture } from './windowDisplays';
import {
  addTransomLettering,
  type NightGlowEntry,
  type getStorefrontConfig,
} from './storefrontDressing';

type StorefrontConfig = ReturnType<typeof getStorefrontConfig>;

export type VestibuleStyle = 'angled' | 'straight' | 'asymmetric';

export type FacadeArchetype =
  | 'jackson-palladian'
  | 'sawtooth-arched'
  | 'wofford-balcony'
  | 'italianate-2bay'
  | 'ribbon-807'
  | 'checkerboard-3bay'
  | 'classical-medallion'
  | 'chicago-triple'
  | 'three-vent-parapet'
  | 'ward-building'
  | 'hart-building-1912';

export interface BuildingArchitecture {
  vestibule: VestibuleStyle;
  archetype: FacadeArchetype;
  trimColor: number;
  stairDoorColor?: number;
  brickOverride?: number;
  parapetText?: string;
  datePlaqueText?: string;
  addressBadge?: string;
}

/** Deterministic mapping of Benton Square commercial buildings to photo-matched facades & recessed vestibules. */
export function getBuildingArchitecture(spec: BuildingSpec): BuildingArchitecture {
  switch (spec.id) {
    // --- SOUTH SIDE (verified Dec 28, 2026 walkaround field notes: s801 white terra cotta, s802-s804 unified 3-bay C. A. Jackson, s806-s807 shared red brick) ---
    case 's801':
      return {
        vestibule: 'angled',
        archetype: 'classical-medallion',
        trimColor: 0xe6e0d2,
        stairDoorColor: 0x8f201c,
        brickOverride: 0xe4ded0,
      };
    case 's802':
      return {
        vestibule: 'asymmetric',
        archetype: 'sawtooth-arched',
        trimColor: 0xe6e2d8,
        stairDoorColor: 0x3a2419,
        brickOverride: 0x767d82,
      };
    case 's803':
      return {
        vestibule: 'angled',
        archetype: 'jackson-palladian',
        trimColor: 0xe6e2d8,
        brickOverride: 0x767d82,
        parapetText: 'C. A. JACKSON.',
      };
    case 's804':
      return {
        vestibule: 'angled',
        archetype: 'sawtooth-arched',
        trimColor: 0xe6e2d8,
        brickOverride: 0x767d82,
      };
    case 's806':
      return {
        vestibule: 'straight',
        archetype: 'checkerboard-3bay',
        trimColor: 0x1e1d1c,
        brickOverride: 0x84382a,
      };
    case 's807':
      return {
        vestibule: 'straight',
        archetype: 'ribbon-807',
        trimColor: 0xd8d2c6,
        brickOverride: 0x84382a,
        addressBadge: '807',
      };
    case 's901':
      return { vestibule: 'angled', archetype: 'chicago-triple', trimColor: 0x2a221d };
    case 's902':
      return { vestibule: 'straight', archetype: 'ward-building', trimColor: 0xd4c9b4, brickOverride: 0x64332a };
    case 's904':
      return { vestibule: 'angled', archetype: 'chicago-triple', trimColor: 0xcfc4ae, brickOverride: 0x68352b };
    case 's905':
      return { vestibule: 'angled', archetype: 'chicago-triple', trimColor: 0xcfc4ae, brickOverride: 0x5f3028 };

    // --- EAST SIDE (verified Dec 28, 2026 walkaround field notes: e1101 I.O.O.F. 1886, e1102-1103 Swofford 1883, e1104-1106 Cafe Bloom corner building, 3-bay 4-part commercial, unpainted red brick in 1925, e1204 Drake's decorative brick) ---
    case 'e1101':
      return {
        vestibule: 'straight',
        archetype: 'italianate-2bay',
        trimColor: 0xd5cfc2,
        brickOverride: 0x8e3c2d,
        datePlaqueText: 'I.O.O.F. 1886',
      };
    case 'e1102':
      return {
        vestibule: 'asymmetric',
        archetype: 'wofford-balcony',
        trimColor: 0x2a221e,
        stairDoorColor: 0xe6e0d4,
        brickOverride: 0x994431,
      };
    case 'e1103':
      return {
        vestibule: 'straight',
        archetype: 'chicago-triple',
        trimColor: 0x3b281c,
        brickOverride: 0x994431,
        parapetText: 'SWOFFORD 1883',
      };
    case 'e1104':
      return {
        vestibule: 'angled',
        archetype: 'ribbon-807',
        trimColor: 0xe4ded2,
        // 1925: unpainted red brick (painted white only recently, when Cafe Bloom moved in)
        brickOverride: 0x994431,
      };
    case 'e1105':
      return {
        vestibule: 'straight',
        archetype: 'ribbon-807',
        trimColor: 0xe4ded2,
        // 1925: unpainted red brick (painted white only recently, when Cafe Bloom moved in)
        brickOverride: 0x994431,
      };
    case 'e1106':
      return {
        vestibule: 'angled',
        archetype: 'ribbon-807',
        trimColor: 0xe4ded2,
        // 1925: unpainted red brick (painted white only recently, when Cafe Bloom moved in)
        brickOverride: 0x994431,
      };
    case 'e1201':
      return { vestibule: 'angled', archetype: 'chicago-triple', trimColor: 0x6e241d };
    case 'e1203':
      return {
        vestibule: 'angled',
        archetype: 'checkerboard-3bay',
        trimColor: 0x382419,
        brickOverride: 0xa34b36,
      };
    case 'e1204':
      return {
        vestibule: 'straight',
        archetype: 'checkerboard-3bay',
        trimColor: 0x22201e,
        brickOverride: 0x644535,
      };
    case 'e1205':
    case 'e1206':
    case 'e1207':
      return { vestibule: 'straight', archetype: 'checkerboard-3bay', trimColor: 0x2e231c };

    // --- NORTH SIDE (verified Dec 28, 2026 walkaround field notes: n307 3-bay segmental arch, n305-n303 buff-brick 4+4, n302-n301 tan 3+3 segmental arch, n203 cream terra-cotta 4-window) ---
    case 'n307':
      return {
        vestibule: 'straight',
        archetype: 'sawtooth-arched',
        trimColor: 0xd4cec0,
        brickOverride: 0xb8a386,
      };
    case 'n305':
      return {
        vestibule: 'asymmetric',
        archetype: 'ribbon-807',
        trimColor: 0x3a2e24,
        stairDoorColor: 0x4d3424,
        brickOverride: 0xc2a882,
      };
    case 'n303':
      return {
        vestibule: 'angled',
        archetype: 'ribbon-807',
        trimColor: 0x3a2e24,
        brickOverride: 0xc2a882,
      };
    case 'n302':
      return {
        vestibule: 'straight',
        archetype: 'sawtooth-arched',
        trimColor: 0xd4cab8,
        brickOverride: 0xbca686,
      };
    case 'n301':
      return {
        vestibule: 'straight',
        archetype: 'sawtooth-arched',
        trimColor: 0xd4cab8,
        brickOverride: 0xbca686,
      };
    case 'n203':
      return {
        vestibule: 'asymmetric',
        archetype: 'ribbon-807',
        trimColor: 0xe6decb,
        stairDoorColor: 0xe8e2d4,
        brickOverride: 0xe2d8c4,
      };
    case 'n202':
      return { vestibule: 'straight', archetype: 'chicago-triple', trimColor: 0x243828 };
    case 'n101':
      return {
        vestibule: 'angled',
        archetype: 'three-vent-parapet',
        trimColor: 0x22382b,
      };
    case 'n105':
      return { vestibule: 'straight', archetype: 'ribbon-807', trimColor: 0x3a281d };

    // --- WEST SIDE (verified Dec 28, 2026 walkaround field notes: w601 Hart Building 3 nameplates, w603-w605 3 rectangular windows + 3 pairs stone parapet bars) ---
    case 'w501':
      return {
        vestibule: 'asymmetric',
        archetype: 'three-vent-parapet',
        trimColor: 0x38261c,
        stairDoorColor: 0x7e221d,
      };
    case 'w502':
      return { vestibule: 'straight', archetype: 'italianate-2bay', trimColor: 0x22201e, datePlaqueText: '1895' };
    case 'w503':
      return { vestibule: 'angled', archetype: 'jackson-palladian', trimColor: 0x6e241d };
    case 'w504':
      return { vestibule: 'angled', archetype: 'chicago-triple', trimColor: 0x6b1518 };
    case 'w505':
      return { vestibule: 'angled', archetype: 'chicago-triple', trimColor: 0x35251a };
    case 'w506':
      return { vestibule: 'angled', archetype: 'checkerboard-3bay', trimColor: 0x26211e };
    case 'w601':
      return {
        vestibule: 'asymmetric',
        archetype: 'hart-building-1912',
        trimColor: 0x6a2820,
        stairDoorColor: 0x4a2018,
        brickOverride: 0x5b2820,
      };
    case 'w603':
      return {
        vestibule: 'straight',
        archetype: 'three-vent-parapet',
        trimColor: 0xd8d0be,
        brickOverride: 0x563228,
      };
    case 'w605':
      return {
        vestibule: 'asymmetric',
        archetype: 'three-vent-parapet',
        trimColor: 0xd8d0be,
        stairDoorColor: 0x4c2a1e,
        brickOverride: 0x563228,
      };
    case 'w606':
      return {
        vestibule: 'angled',
        archetype: 'classical-medallion',
        trimColor: 0x38261c,
        stairDoorColor: 0x8b201c,
        brickOverride: 0x964634,
      };
    default:
      return { vestibule: 'straight', archetype: 'chicago-triple', trimColor: 0x3a281c };
  }
}

// ============================================================================
// Shared Cached Geometries, Textures & Materials (keeps draw calls & memory low)
// ============================================================================

const archGeoCache = new Map<string, THREE.ExtrudeGeometry>();
let cachedTileTex: THREE.CanvasTexture | null = null;
let cachedTileMat: THREE.MeshStandardMaterial | null = null;
let cachedBrassMat: THREE.MeshStandardMaterial | null = null;
let cachedWhiteTrimMat: THREE.MeshStandardMaterial | null = null;
let cachedDarkBackMat: THREE.MeshStandardMaterial | null = null;
let cachedSoffitMat: THREE.MeshStandardMaterial | null = null;
let cachedShutterMat: THREE.MeshStandardMaterial | null = null;
const trimMatCache = new Map<number, THREE.MeshStandardMaterial>();
const panelInnerMatCache = new Map<number, THREE.MeshStandardMaterial>();
const medallionGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.22, 12);
medallionGeo.rotateX(Math.PI / 2);
const globeGeo = new THREE.SphereGeometry(0.42, 10, 8);

function getBrassMat(): THREE.MeshStandardMaterial {
  if (!cachedBrassMat) {
    cachedBrassMat = new THREE.MeshStandardMaterial({ color: 0xc99c3c, roughness: 0.3, metalness: 0.72 });
  }
  return cachedBrassMat;
}

function getWhiteTrimMat(): THREE.MeshStandardMaterial {
  if (!cachedWhiteTrimMat) {
    cachedWhiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xdccbaa, roughness: 0.62 });
  }
  return cachedWhiteTrimMat;
}

function getDarkBackMat(): THREE.MeshStandardMaterial {
  if (!cachedDarkBackMat) {
    cachedDarkBackMat = new THREE.MeshStandardMaterial({ color: 0x161210, roughness: 0.9 });
  }
  return cachedDarkBackMat;
}

function getSoffitMat(): THREE.MeshStandardMaterial {
  if (!cachedSoffitMat) {
    cachedSoffitMat = new THREE.MeshStandardMaterial({ color: 0xc9b99e, roughness: 0.8 });
  }
  return cachedSoffitMat;
}

function getShutterMat(): THREE.MeshStandardMaterial {
  if (!cachedShutterMat) {
    cachedShutterMat = new THREE.MeshStandardMaterial({ color: 0x202624, roughness: 0.72 });
  }
  return cachedShutterMat;
}

function getTrimMat(color: number): THREE.MeshStandardMaterial {
  let m = trimMatCache.get(color);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.58, metalness: 0.06 });
    trimMatCache.set(color, m);
  }
  return m;
}

function getPanelInnerMat(color: number): THREE.MeshStandardMaterial {
  let m = panelInnerMatCache.get(color);
  if (!m) {
    const c = new THREE.Color(color).multiplyScalar(0.76);
    m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.66, metalness: 0.04 });
    panelInnerMatCache.set(color, m);
  }
  return m;
}

/** Classic 1920s black-and-white penny/terrazzo vestibule floor tile texture. */
function getVestibuleTileMat(): THREE.MeshStandardMaterial {
  if (cachedTileMat) return cachedTileMat;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ddd6c6';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#2d2926';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 118, 118);
  const step = 16;
  for (let y = 16; y < 112; y += step) {
    for (let x = 16; x < 112; x += step) {
      const dark = ((x + y) / step) % 2 === 0;
      ctx.fillStyle = dark ? '#34302c' : '#e6dfd0';
      ctx.fillRect(x, y, step, step);
    }
  }
  cachedTileTex = new THREE.CanvasTexture(c);
  cachedTileTex.colorSpace = THREE.SRGBColorSpace;
  cachedTileTex.anisotropy = 4;
  cachedTileMat = new THREE.MeshStandardMaterial({ map: cachedTileTex, roughness: 0.45 });
  return cachedTileMat;
}


/** Procedural chiseled limestone face: warm grain, vertical weathering, recessed V-carved Roman serif letters. */
export function carvedLimestoneMaps(text: string, aspect = 3.2): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const W = 1024;
  const H = Math.max(160, Math.min(420, Math.round(W / Math.max(1.4, aspect))));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#e2d6c0');
  g.addColorStop(0.45, '#d4c6ac');
  g.addColorStop(1, '#c3b394');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Fine limestone grain
  for (let i = 0; i < 5200; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const shade = Math.random();
    ctx.fillStyle = shade > 0.55 ? 'rgba(255,248,232,0.16)' : 'rgba(92,74,52,0.12)';
    ctx.fillRect(x, y, 1 + Math.random() * 2.2, 1 + Math.random() * 1.6);
  }
  // Subtle vertical weathering streaks
  for (let i = 0; i < 18; i++) {
    const x = (i + 0.4) * (W / 18) + (Math.random() - 0.5) * 12;
    const streak = ctx.createLinearGradient(x, 0, x + 8, 0);
    streak.addColorStop(0, 'rgba(120,100,74,0)');
    streak.addColorStop(0.5, 'rgba(110,90,64,0.10)');
    streak.addColorStop(1, 'rgba(120,100,74,0)');
    ctx.fillStyle = streak;
    ctx.fillRect(x, 0, 10, H);
  }

  const fontSize = text.length <= 5 ? Math.round(H * 0.62) : text.length <= 12 ? Math.round(H * 0.46) : Math.round(H * 0.38);
  ctx.font = `600 ${fontSize}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cx = W / 2;
  const cy = H / 2 + H * 0.02;
  // Recessed V-carve: dark chisel shadow on the upper-left cut, warm sunlit lip on the lower-right
  ctx.fillStyle = 'rgba(48,36,24,0.78)';
  ctx.fillText(text, cx - 3.2, cy - 3.4, W * 0.9);
  ctx.fillStyle = 'rgba(255,246,226,0.72)';
  ctx.fillText(text, cx + 2.8, cy + 3.0, W * 0.9);
  ctx.fillStyle = '#5c4a36';
  ctx.fillText(text, cx, cy, W * 0.9);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#b4b4b4';
  bctx.fillRect(0, 0, W, H);
  bctx.font = ctx.font;
  bctx.textAlign = 'center';
  bctx.textBaseline = 'middle';
  bctx.fillStyle = '#3a3a3a';
  bctx.fillText(text, cx, cy, W * 0.9);
  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.anisotropy = 4;
  return { map, bump };
}

const carvedStoneSide = new THREE.MeshStandardMaterial({ color: 0xcbbda4, roughness: 0.8 });
const carvedMortar = new THREE.MeshStandardMaterial({ color: 0x4a3a30, roughness: 0.96 });
const carvedRimLight = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.7 });
const carvedRimShade = new THREE.MeshStandardMaterial({ color: 0xb3a48a, roughness: 0.82 });

/** Projecting chiseled limestone tablet set into brick, with mortar recess and stepped bevel. */
export function addCarvedStoneTablet(
  parent: THREE.Object3D,
  text: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
): void {
  const mortar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, h + 0.34, 0.1), carvedMortar);
  mortar.position.set(x, y, z - 0.04);
  parent.add(mortar);

  const block = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.34), carvedStoneSide);
  block.position.set(x, y, z + 0.12);
  block.castShadow = true;
  block.receiveShadow = true;
  parent.add(block);

  const t = Math.min(0.18, Math.max(0.1, h * 0.1));
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, t, 0.12), carvedRimLight);
  top.position.set(x, y + h / 2 - t / 2, z + 0.32);
  parent.add(top);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, t, 0.12), carvedRimShade);
  bot.position.set(x, y - h / 2 + t / 2, z + 0.32);
  parent.add(bot);
  const left = new THREE.Mesh(new THREE.BoxGeometry(t, h - t * 2, 0.12), carvedRimLight);
  left.position.set(x - w / 2 + t / 2, y, z + 0.32);
  parent.add(left);
  const right = new THREE.Mesh(new THREE.BoxGeometry(t, h - t * 2, 0.12), carvedRimShade);
  right.position.set(x + w / 2 - t / 2, y, z + 0.32);
  parent.add(right);

  const maps = carvedLimestoneMaps(text, w / Math.max(0.4, h));
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.max(0.4, w - t * 2.4), Math.max(0.3, h - t * 2.4)),
    new THREE.MeshStandardMaterial({
      map: maps.map,
      bumpMap: maps.bump,
      bumpScale: 0.45,
      roughness: 0.84,
      metalness: 0.02,
    }),
  );
  face.position.set(x, y, z + 0.30);
  parent.add(face);
}

/** Crisp embossed brick/stone parapet nameplate or limestone date plaque texture. */
function parapetTabletTexture(text: string, bg: string, fg: string, border = true): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 96);
  if (border) {
    ctx.strokeStyle = 'rgba(0,0,0,0.32)';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 84);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, 488, 72);
  }
  ctx.fillStyle = fg;
  const fontSize = text.length <= 5 ? 64 : 46;
  ctx.font = `bold ${fontSize}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Creates a PlaneGeometry mapped to a UV sub-rectangle of themedStorefrontTexture (display glass only!). */
/** Cached 3D extruded curved arch hood mold (round or segmental). */
function carvedWardBandTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  // Warm carved Indiana limestone band
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#ded5c2');
  g.addColorStop(0.5, '#d2c7b1');
  g.addColorStop(1, '#c4b89f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 128);
  // Subtle ashlar stone joints
  ctx.strokeStyle = 'rgba(90,78,60,0.22)';
  ctx.lineWidth = 2;
  for (let x = 128; x < 1024; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 4);
    ctx.lineTo(x, 124);
    ctx.stroke();
  }
  // Top & bottom molded border lines
  ctx.fillStyle = 'rgba(255,250,238,0.45)';
  ctx.fillRect(0, 6, 1024, 5);
  ctx.fillStyle = 'rgba(72,60,46,0.38)';
  ctx.fillRect(0, 116, 1024, 6);
  // Fine limestone grain
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,248,232,0.14)' : 'rgba(92,74,52,0.10)';
    ctx.fillRect(Math.random() * 1024, Math.random() * 128, 1.6, 1.2);
  }
  // Recessed V-carved Roman serif lettering
  ctx.font = '600 58px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(48,36,24,0.78)';
  ctx.fillText(text, 509, 61);
  ctx.fillStyle = 'rgba(255,246,226,0.7)';
  ctx.fillText(text, 515, 67);
  ctx.fillStyle = '#5c4a36';
  ctx.fillText(text, 512, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getArchHoodGeometry(innerSpan: number, rise: number, thickness: number, depth: number): THREE.ExtrudeGeometry {
  const key = [innerSpan, rise, thickness, depth].map((v) => v.toFixed(2)).join('_');
  const hit = archGeoCache.get(key);
  if (hit) return hit;

  const half = innerSpan / 2;
  const outerHalf = half + thickness;
  const outerRise = rise + thickness;
  const segs = 10;

  const shape = new THREE.Shape();
  for (let i = 0; i <= segs; i++) {
    const a = Math.PI - (Math.PI * i) / segs;
    const px = Math.cos(a) * outerHalf;
    const py = Math.sin(a) * outerRise;
    if (i === 0) shape.moveTo(px, py);
    else shape.lineTo(px, py);
  }
  for (let i = segs; i >= 0; i--) {
    const a = Math.PI - (Math.PI * i) / segs;
    const px = Math.cos(a) * half;
    const py = Math.sin(a) * rise;
    shape.lineTo(px, py);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 });
  archGeoCache.set(key, geo);
  return geo;
}

// ============================================================================
// 1. TRUE 3D RECESSED WALK-IN STOREFRONT VESTIBULES (Styles A, B, C)
// ============================================================================

function addShowcaseSegment(
  parent: THREE.Group,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  yTop: number,
  trimMat: THREE.Material,
  panelInnerMat: THREE.Material,
  _storeMat: THREE.Material,
  uvSide: 'left' | 'right',
  storeTheme: StoreTheme,
  buildingId: string,
  _storefronts: THREE.Mesh[],
  nightGlows: NightGlowEntry[],
  insetLeft = 0,
  insetRight = 0,
): void {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  if (len < 0.8) return;

  const seg = new THREE.Group();
  seg.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  seg.rotation.y = Math.atan2(-dz, dx);

  const isBank = buildingId === 'e1106' || buildingId === 'e1103';
  const bulkH = isBank ? 3.85 : 2.35;
  const glassH = Math.max(2.2, yTop - bulkH - 0.14);
  const effectiveBulkMat = isBank ? getWhiteTrimMat() : trimMat;
  const effectiveInnerMat = isBank ? getTrimMat(0xc4b596) : panelInnerMat;

  // 1) 3D Recessed Paneled Bulkhead / Kickplate (taller stone bulkhead for banks, low retail wood for shops)
  const bulkBase = new THREE.Mesh(new THREE.BoxGeometry(len, bulkH, 0.36), effectiveBulkMat);
  bulkBase.position.set(0, bulkH / 2, -0.18);
  bulkBase.castShadow = true;
  bulkBase.receiveShadow = true;
  seg.add(bulkBase);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(len + 0.08, isBank ? 0.34 : 0.18, isBank ? 0.62 : 0.46), effectiveBulkMat);
  sill.position.set(0, bulkH, isBank ? -0.06 : -0.12);
  seg.add(sill);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.28, 0.42), trimMat);
  plinth.position.set(0, 0.14, -0.15);
  seg.add(plinth);

  const panelCount = Math.max(1, Math.min(3, Math.round(len / 3.4)));
  const pSlot = (len - 0.32) / panelCount;
  for (let i = 0; i < panelCount; i++) {
    const px = -(len - 0.32) / 2 + (i + 0.5) * pSlot;
    const pw = Math.max(0.5, pSlot - 0.28);
    const pH = isBank ? 2.45 : 1.38;
    const pY = isBank ? 2.02 : 1.24;
    const rim = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.14, pH, 0.08), effectiveBulkMat);
    rim.position.set(px, pY, 0.02);
    seg.add(rim);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.1, pH - 0.26, 0.05), effectiveInnerMat);
    inner.position.set(px, pY, 0.045);
    seg.add(inner);
  }

  // 2) Realistic 3D Shadowbox Display Window behind Clear Plate Glass (y = bulkH + 0.08 .. yTop)
  const glassY = bulkH + 0.08 + glassH / 2;
  const isFront = Math.abs(dz) < 0.05;
  buildShadowboxDisplay({
    seg,
    len,
    bulkH,
    glassH,
    yTop,
    isFront,
    sideSlot: uvSide,
    buildingId,
    storeTheme,
    nightGlows,
    insetLeft,
    insetRight,
    isBank,
  });

  for (const mx of [-len / 2 + 0.09, len / 2 - 0.09]) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.18, glassH + 0.12, 0.28), trimMat);
    mull.position.set(mx, glassY, -0.06);
    seg.add(mull);
  }
  const headRail = new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.18, 0.32), trimMat);
  headRail.position.set(0, yTop - 0.05, -0.08);
  seg.add(headRail);

  parent.add(seg);
}

function addRecessedShopDoor(
  parent: THREE.Group,
  cx: number,
  zDoor: number,
  doorW: number,
  doorH: number,
  trimMat: THREE.Material,
  doorMat: THREE.Material,
  nightGlows: NightGlowEntry[],
  isDouble: boolean,
): void {
  const dg = new THREE.Group();
  dg.position.set(cx, 0, zDoor);

  const casing = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.45, doorH + 0.2, 0.36), trimMat);
  casing.position.set(0, doorH / 2, -0.16);
  dg.add(casing);

  const dGlassMat = new THREE.MeshStandardMaterial({
    color: 0x3b4954,
    roughness: 0.25,
    metalness: 0.12,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  nightGlows.push({
    mat: dGlassMat,
    dayIntensity: 0,
    nightIntensity: 0.92,
    nightColor: 0xe6a244,
  });

  const leafCount = isDouble ? 2 : 1;
  const leafW = (doorW - 0.14 * (leafCount + 1)) / leafCount;
  const leafH = Math.min(7.4, doorH - 1.35);

  for (let i = 0; i < leafCount; i++) {
    const lx = leafCount === 1 ? 0 : (i === 0 ? -leafW / 2 - 0.07 : leafW / 2 + 0.07);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.2), doorMat);
    leaf.position.set(lx, leafH / 2, 0.02);
    dg.add(leaf);

    const paneW = Math.max(0.7, leafW - 0.65);
    const paneH = leafH * 0.54;
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(paneW, paneH), dGlassMat);
    pane.position.set(lx, leafH * 0.64, 0.13);
    dg.add(pane);

    const kick = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.16, 0.65, 0.04), getBrassMat());
    kick.position.set(lx, 0.36, 0.13);
    dg.add(kick);

    const handleX = leafCount === 1 ? lx + leafW * 0.36 : lx + (i === 0 ? leafW * 0.36 : -leafW * 0.36);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.16), getBrassMat());
    handle.position.set(handleX, 3.35, 0.18);
    dg.add(handle);
  }

  const transH = doorH - leafH - 0.28;
  if (transH > 0.5) {
    const transBar = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.2, 0.2, 0.32), trimMat);
    transBar.position.set(0, leafH + 0.1, 0.02);
    dg.add(transBar);
    const transGlass = new THREE.Mesh(new THREE.PlaneGeometry(doorW - 0.3, transH - 0.18), dGlassMat);
    transGlass.position.set(0, leafH + 0.2 + transH / 2, 0.06);
    dg.add(transGlass);
  }

  parent.add(dg);
}

function addVestibulePorchLight(
  parent: THREE.Group,
  x: number,
  yCeiling: number,
  z: number,
  nightGlows: NightGlowEntry[],
): void {
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.55, 6), getBrassMat());
  stem.position.set(x, yCeiling - 0.28, z);
  parent.add(stem);

  const globeMat = new THREE.MeshStandardMaterial({
    color: 0xf6eedb,
    roughness: 0.22,
    emissive: new THREE.Color(0xffca72),
    emissiveIntensity: 0.08,
  });
  const globe = new THREE.Mesh(globeGeo, globeMat);
  globe.position.set(x, yCeiling - 0.74, z);
  parent.add(globe);

  nightGlows.push({
    mat: globeMat,
    dayIntensity: 0.08,
    nightIntensity: 1.55,
    nightColor: 0xffc668,
  });
}

function addDividedTransomBand(
  parent: THREE.Group,
  bx: number,
  bayW: number,
  yBot: number,
  yTop: number,
  trimMat: THREE.Material,
  nightGlows: NightGlowEntry[],
  addressBadge?: string,
): void {
  const h = yTop - yBot;
  const yc = (yBot + yTop) / 2;

  const tGlassMat = new THREE.MeshStandardMaterial({
    map: getPrismTransomTexture(),
    color: 0xcbd6dc,
    roughness: 0.24,
    metalness: 0.16,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  nightGlows.push({
    mat: tGlassMat,
    dayIntensity: 0,
    nightIntensity: 0.78,
    nightColor: 0xe6a042,
  });

  const back = new THREE.Mesh(new THREE.BoxGeometry(bayW, h, 0.2), getDarkBackMat());
  back.position.set(bx, yc, -0.26);
  parent.add(back);

  const glass = new THREE.Mesh(new THREE.PlaneGeometry(bayW - 0.2, h - 0.2), tGlassMat);
  glass.position.set(bx, yc, -0.14);
  parent.add(glass);

  const botBar = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.2, 0.36, 0.58), trimMat);
  botBar.position.set(bx, yBot, 0.04);
  botBar.castShadow = true;
  parent.add(botBar);

  const topBar = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.15, 0.28, 0.42), trimMat);
  topBar.position.set(bx, yTop - 0.06, -0.06);
  parent.add(topBar);

  const panes = Math.max(3, Math.min(6, Math.round(bayW / 3.3)));
  for (let i = 0; i <= panes; i++) {
    const mx = bx - bayW / 2 + (bayW * i) / panes;
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, 0.34), trimMat);
    mull.position.set(mx, yc, -0.06);
    parent.add(mull);
  }

  if (addressBadge) {
    const badgeMat = new THREE.MeshStandardMaterial({
      map: parapetTabletTexture(addressBadge, '#1e242a', '#f2ece0', false),
      roughness: 0.4,
    });
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.15), badgeMat);
    badge.position.set(bx, yc, -0.02);
    parent.add(badge);
  }
}

export interface RecessedStorefrontParams {
  facade: THREE.Group;
  spec: BuildingSpec;
  arch: BuildingArchitecture;
  width: number;
  storeH: number;
  cavityDepth: number;
  wallMat: THREE.Material;
  trimMat: THREE.Material;
  ironMat: THREE.Material;
  storeMat: THREE.Material;
  dressing: StorefrontConfig;
  storefronts: THREE.Mesh[];
  nightGlows: NightGlowEntry[];
}

export function buildRecessedStorefront(p: RecessedStorefrontParams): void {
  const {
    facade,
    spec,
    arch,
    width,
    storeH,
    cavityDepth,
    wallMat,
    ironMat,
    storeMat,
    dressing,
    storefronts,
    nightGlows,
  } = p;

  // Ground-floor finish only: the upper Hudson block and Pope's Shoes keep their own architecture.
  const isHotel = spec.id === 'e1206' || spec.id === 'e1207';
  const frameColor = isHotel ? 0xcfc4ae : arch.trimColor;
  const vestibule = isHotel ? 'angled' : arch.vestibule;
  const sfTrimMat = getTrimMat(frameColor);
  const sfInnerMat = getPanelInnerMat(frameColor);
  const doorWoodMat = getTrimMat(isHotel ? 0x3b261a : arch.trimColor === 0xd8d2c6 || arch.trimColor === 0xd5cfc2 ? 0x3b261a : arch.trimColor);

  const edgePierW = 1.65;
  const pierWidthFor = (side: -1 | 1): number => {
    if (!isHotel) return edgePierW;
    const shared = (spec.id === 'e1207' && side > 0) || (spec.id === 'e1206' && side < 0);
    return shared ? 0.4 : 1.1;
  };
  const leftPierW = pierWidthFor(-1);
  const rightPierW = pierWidthFor(1);
  for (const side of [-1, 1] as const) {
    const pw = pierWidthFor(side);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(pw, storeH, cavityDepth), isHotel ? sfTrimMat : wallMat);
    pier.position.set(side * (width / 2 - pw / 2), storeH / 2, -cavityDepth / 2);
    pier.castShadow = true;
    pier.receiveShadow = true;
    pier.userData.buildingId = spec.id;
    facade.add(pier);
  }

  const lintelBeam = new THREE.Mesh(new THREE.BoxGeometry(width, 1.15, 0.95), sfTrimMat);
  lintelBeam.position.set(0, storeH + 0.35, 0.34);
  lintelBeam.castShadow = true;
  facade.add(lintelBeam);

  let leftStart = -width / 2 + leftPierW;
  const rightEnd = width / 2 - rightPierW;
  if (vestibule === 'asymmetric' && spec.stories >= 2 && width >= 21) {
    const stairW = 3.0;
    const stairRecess = 1.35;
    const sx = leftStart + stairW / 2;

    const divPierW = 0.85;
    const divPier = new THREE.Mesh(new THREE.BoxGeometry(divPierW, storeH, stairRecess + 0.6), wallMat);
    divPier.position.set(leftStart + stairW + divPierW / 2, storeH / 2, -(stairRecess + 0.6) / 2);
    facade.add(divPier);

    const sFloor = new THREE.Mesh(new THREE.BoxGeometry(stairW, 0.08, stairRecess + 0.2), getVestibuleTileMat());
    sFloor.position.set(sx, 0.04, -(stairRecess - 0.1) / 2);
    facade.add(sFloor);
    const sSoffit = new THREE.Mesh(new THREE.BoxGeometry(stairW, 0.25, stairRecess + 0.4), getSoffitMat());
    sSoffit.position.set(sx, storeH - 2.38, -stairRecess / 2);
    facade.add(sSoffit);

    addDividedTransomBand(facade, sx, stairW, storeH - 2.24, storeH - 0.12, sfTrimMat, nightGlows);
    const stairDoorMat = getTrimMat(arch.stairDoorColor ?? 0x7c1f1b);
    addRecessedShopDoor(facade, sx, -stairRecess, stairW - 0.35, storeH - 2.45, sfTrimMat, stairDoorMat, nightGlows, false);

    leftStart += stairW + divPierW;
  }

  const availW = rightEnd - leftStart;
  const bayCount = availW >= 34 ? (availW >= 54 ? 3 : 2) : 1;
  const midPierW = 1.1;
  const totalBayW = availW - (bayCount - 1) * midPierW;
  const bayW = totalBayW / bayCount;

  const transomBotY = storeH - 2.32;
  const transomTopY = storeH - 0.12;

  if (isHotel) {
    // Continuous rails tie the two hotel bays into one entablature beneath the fascia.
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, 0.36, 0.58), sfTrimMat);
    rail.position.set(0, transomBotY, 0.04);
    rail.castShadow = true;
    facade.add(rail);
  }

  for (let b = 0; b < bayCount; b++) {
    const bx = leftStart + b * (bayW + midPierW) + bayW / 2;
    const bLeft = bx - bayW / 2;
    const bRight = bx + bayW / 2;

    if (b > 0) {
      const mPier = new THREE.Mesh(new THREE.BoxGeometry(midPierW, storeH, cavityDepth), ironMat);
      mPier.position.set(bLeft - midPierW / 2, storeH / 2, -cavityDepth / 2);
      mPier.castShadow = true;
      facade.add(mPier);
    }

    addDividedTransomBand(
      facade,
      bx,
      bayW,
      transomBotY,
      transomTopY,
      sfTrimMat,
      nightGlows,
      b === 0 ? arch.addressBadge : undefined,
    );

    const soffit = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.28, cavityDepth), getSoffitMat());
    soffit.position.set(bx, transomBotY - 0.04, -cavityDepth / 2);
    facade.add(soffit);

    const isBank = spec.id === 'e1106' || spec.id === 'e1103';
    const bulkH = isBank ? 3.85 : 2.35;

    if (vestibule === 'angled') {
      const recessD = Math.min(4.0, cavityDepth - 2.2);
      const doorW = isHotel ? 3.6 : Math.min(5.6, Math.max(3.6, bayW * 0.27));
      const frontOpenW = isHotel ? 4.8 : Math.min(bayW * 0.48, doorW + 3.2);
      const frontZ = -0.2;

      const floor = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.08, recessD + 0.35), getVestibuleTileMat());
      floor.position.set(bx, 0.04, -(recessD - 0.15) / 2);
      floor.receiveShadow = true;
      facade.add(floor);

      const xLFrontIn = bx - frontOpenW / 2;
      const xLBackIn = bx - doorW / 2;
      addShowcaseSegment(facade, bLeft, frontZ, xLFrontIn, frontZ, transomBotY, sfTrimMat, sfInnerMat, storeMat, 'left', dressing.theme, spec.id, storefronts, nightGlows);
      addShowcaseSegment(facade, xLFrontIn, frontZ, xLBackIn, -recessD, transomBotY, sfTrimMat, sfInnerMat, storeMat, 'left', dressing.theme, spec.id, storefronts, nightGlows);

      const xRFrontIn = bx + frontOpenW / 2;
      const xRBackIn = bx + doorW / 2;
      addShowcaseSegment(facade, xRBackIn, -recessD, xRFrontIn, frontZ, transomBotY, sfTrimMat, sfInnerMat, storeMat, 'right', dressing.theme, spec.id, storefronts, nightGlows);
      addShowcaseSegment(facade, xRFrontIn, frontZ, bRight, frontZ, transomBotY, sfTrimMat, sfInnerMat, storeMat, 'right', dressing.theme, spec.id, storefronts, nightGlows);

      buildStorefrontDisplayRoom({
        facade,
        buildingId: spec.id,
        bLeft,
        bRight,
        bulkH,
        yTop: transomBotY,
        cavityDepth,
        recessD,
        frontZ,
        pockets: [
          { sideSlot: 'left', xOuter: bLeft, xFrontIn: xLFrontIn, xBackIn: xLBackIn },
          { sideSlot: 'right', xOuter: bRight, xFrontIn: xRFrontIn, xBackIn: xRBackIn },
        ],
        nightGlows,
        bayIndex: b,
        bayCount,
      });

      addRecessedShopDoor(facade, bx, -recessD, doorW, transomBotY - 0.1, sfTrimMat, doorWoodMat, nightGlows, doorW >= 4.5);
      addVestibulePorchLight(facade, bx, transomBotY - 0.18, -recessD * 0.52, nightGlows);
    } else if (vestibule === 'straight') {
      const recessD = Math.min(3.8, cavityDepth - 2.4);
      const alcoveW = Math.min(5.8, Math.max(3.8, bayW * 0.3));
      const frontZ = -0.18;

      const floor = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.08, recessD + 0.35), getVestibuleTileMat());
      floor.position.set(bx, 0.04, -(recessD - 0.15) / 2);
      floor.receiveShadow = true;
      facade.add(floor);

      const xL = bx - alcoveW / 2;
      const xR = bx + alcoveW / 2;
      addShowcaseSegment(facade, bLeft, frontZ, xL, frontZ, transomBotY, sfTrimMat, sfInnerMat, storeMat, 'left', dressing.theme, spec.id, storefronts, nightGlows, 0, 0.34);
      addShowcaseSegment(facade, xL, frontZ, xL, -recessD, transomBotY, sfTrimMat, sfInnerMat, storeMat, 'left', dressing.theme, spec.id, storefronts, nightGlows);
      addShowcaseSegment(facade, xR, -recessD, xR, frontZ, transomBotY, sfTrimMat, sfInnerMat, storeMat, 'right', dressing.theme, spec.id, storefronts, nightGlows);
      addShowcaseSegment(facade, xR, frontZ, bRight, frontZ, transomBotY, sfTrimMat, sfInnerMat, storeMat, 'right', dressing.theme, spec.id, storefronts, nightGlows, 0.34, 0);

      buildStorefrontDisplayRoom({
        facade,
        buildingId: spec.id,
        bLeft,
        bRight,
        bulkH,
        yTop: transomBotY,
        cavityDepth,
        recessD,
        frontZ,
        pockets: [
          { sideSlot: 'left', xOuter: bLeft, xFrontIn: xL, xBackIn: xL },
          { sideSlot: 'right', xOuter: bRight, xFrontIn: xR, xBackIn: xR },
        ],
        nightGlows,
        bayIndex: b,
        bayCount,
      });

      addRecessedShopDoor(facade, bx, -recessD, alcoveW - 0.25, transomBotY - 0.1, sfTrimMat, doorWoodMat, nightGlows, alcoveW >= 4.7);
      addVestibulePorchLight(facade, bx, transomBotY - 0.18, -recessD * 0.5, nightGlows);
    } else {
      const recessD = Math.min(3.6, cavityDepth - 2.6);
      const doorW = Math.min(4.4, Math.max(3.4, bayW * 0.28));
      const frontZ = -0.18;
      const xSplit = bRight - doorW;

      const floor = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.08, recessD + 0.35), getVestibuleTileMat());
      floor.position.set(bx, 0.04, -(recessD - 0.15) / 2);
      floor.receiveShadow = true;
      facade.add(floor);

      addShowcaseSegment(facade, bLeft, frontZ, xSplit - 0.8, frontZ, transomBotY, sfTrimMat, sfInnerMat, storeMat, 'left', dressing.theme, spec.id, storefronts, nightGlows);
      addShowcaseSegment(facade, xSplit - 0.8, frontZ, xSplit, -recessD, transomBotY, sfTrimMat, sfInnerMat, storeMat, 'right', dressing.theme, spec.id, storefronts, nightGlows);

      buildStorefrontDisplayRoom({
        facade,
        buildingId: spec.id,
        bLeft,
        bRight,
        bulkH,
        yTop: transomBotY,
        cavityDepth,
        recessD,
        frontZ,
        pockets: [
          { sideSlot: 'left', xOuter: bLeft, xFrontIn: xSplit - 0.8, xBackIn: xSplit },
        ],
        nightGlows,
        bayIndex: b,
        bayCount,
      });

      const doorCx = xSplit + doorW / 2;
      addRecessedShopDoor(facade, doorCx, -recessD, doorW - 0.2, transomBotY - 0.1, sfTrimMat, doorWoodMat, nightGlows, false);
      addVestibulePorchLight(facade, doorCx, transomBotY - 0.18, -recessD * 0.5, nightGlows);
    }

    if (dressing.transomText) {
      addTransomLettering(facade, dressing.transomText, bx, storeH, bayW - 0.6, nightGlows);
    }
  }
}

// ============================================================================
// 2. PHOTO-MATCHED 2ND-FLOOR FACADE ARCHETYPES (Photos 3-9)
// ============================================================================

export function addCurvedArchedWindow(
  parent: THREE.Group,
  winMat: THREE.Material,
  hoodMat: THREE.Material,
  sillMat: THREE.Material,
  frameMat: THREE.Material,
  x: number,
  y: number,
  w: number,
  h: number,
  rise: number,
  buildingId: string,
): THREE.Mesh {
  const wg = new THREE.Group();
  wg.position.set(x, y, 0);

  const rectH = Math.max(2.0, h - rise * 0.65);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, rectH + 0.2, 0.24), frameMat);
  frame.position.set(0, -rise * 0.28, 0.07);
  wg.add(frame);

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), winMat);
  pane.position.set(0, 0, 0.29);
  pane.userData.buildingId = buildingId;
  wg.add(pane);

  const springY = h / 2 - rise * 0.92;
  const hoodGeo = getArchHoodGeometry(w - 0.05, rise, 0.56, 0.52);
  const hood = new THREE.Mesh(hoodGeo, hoodMat);
  hood.position.set(0, springY, 0.04);
  hood.castShadow = true;
  wg.add(hood);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.85, 0.44, 0.7), sillMat);
  sill.position.set(0, -h / 2 - 0.18, 0.24);
  wg.add(sill);

  parent.add(wg);
  return pane;
}

function addRectWindow(
  parent: THREE.Group,
  winMat: THREE.Material,
  frameMat: THREE.Material,
  sillMat: THREE.Material,
  x: number,
  y: number,
  w: number,
  h: number,
  buildingId: string,
  includeLintel = true,
  includeSill = true,
): THREE.Mesh {
  const wg = new THREE.Group();
  wg.position.set(x, y, 0);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, h + 0.32, 0.26), frameMat);
  frame.position.z = 0.07;
  wg.add(frame);

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), winMat);
  pane.position.z = 0.30;
  pane.userData.buildingId = buildingId;
  wg.add(pane);

  if (includeSill) {
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.75, 0.42, 0.68), sillMat);
    sill.position.set(0, -h / 2 - 0.18, 0.24);
    wg.add(sill);
  }
  if (includeLintel) {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.75, 0.56, 0.56), sillMat);
    lintel.position.set(0, h / 2 + 0.26, 0.22);
    wg.add(lintel);
  }

  parent.add(wg);
  return pane;
}

function addWoffordIronBalcony(
  facade: THREE.Group,
  ironMat: THREE.Material,
  winMat: THREE.Material,
  trimMat: THREE.Material,
  xCenter: number,
  yFloor: number,
  balW: number,
  buildingId: string,
  windows: THREE.Mesh[],
): void {
  const depth = 3.4;
  const railH = 3.0;

  const deck = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.34, depth), ironMat);
  deck.position.set(xCenter, yFloor, depth / 2);
  deck.castShadow = true;
  facade.add(deck);

  for (const bx of [xCenter - balW * 0.4, xCenter, xCenter + balW * 0.4]) {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 3.3), ironMat);
    br.position.set(bx, yFloor - 1.05, depth * 0.4);
    br.rotation.x = 0.68;
    facade.add(br);
  }

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.14, 0.14), ironMat);
  topRail.position.set(xCenter, yFloor + railH, depth - 0.1);
  facade.add(topRail);

  const botRail = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.12, 0.12), ironMat);
  botRail.position.set(xCenter, yFloor + 0.32, depth - 0.1);
  facade.add(botRail);

  for (const sx of [xCenter - balW / 2, xCenter + balW / 2]) {
    const sr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, depth), ironMat);
    sr.position.set(sx, yFloor + railH, depth / 2);
    facade.add(sr);
  }

  const count = Math.max(8, Math.floor(balW / 0.85));
  for (let i = 0; i <= count; i++) {
    const bx = xCenter - balW / 2 + (balW * i) / count;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, railH, 0.08), ironMat);
    post.position.set(bx, yFloor + railH / 2, depth - 0.1);
    facade.add(post);
  }

  const doorH = 7.4;
  const doorW = Math.min(2.8, balW * 0.22);
  const offset = Math.min(balW * 0.27, 3.8);
  for (const dx of [-offset, offset]) {
    const p = addRectWindow(facade, winMat, ironMat, trimMat, xCenter + dx, yFloor + doorH / 2 + 0.15, doorW, doorH, buildingId, true, false);
    windows.push(p);
    for (const sSide of [-1, 1] as const) {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.95, doorH, 0.18), getShutterMat());
      shutter.position.set(xCenter + dx + sSide * (doorW / 2 + 0.62), yFloor + doorH / 2 + 0.15, 0.18);
      facade.add(shutter);
    }
  }
}

export interface UpperFacadeParams {
  facade: THREE.Group;
  spec: BuildingSpec;
  arch: BuildingArchitecture;
  width: number;
  h: number;
  storeH: number;
  wallMat: THREE.Material;
  trimMat: THREE.Material;
  ironMat: THREE.Material;
  rectWinMat: THREE.Material;
  archWinMat: THREE.Material;
  windows: THREE.Mesh[];
}

export function buildUpperFacade(p: UpperFacadeParams): void {
  const {
    facade,
    spec,
    arch,
    width,
    h,
    storeH,
    wallMat,
    trimMat,
    ironMat,
    rectWinMat,
    archWinMat,
    windows,
  } = p;

  const upperFloors = Math.max(0, Math.round(spec.stories) - 1);
  const whiteMat = getWhiteTrimMat();

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, 1.15, 1.35), trimMat);
  cornice.position.set(0, h + 0.3, 0.52);
  cornice.castShadow = true;
  facade.add(cornice);

  const hasCustomPiers = arch.archetype === 'ward-building' || arch.archetype === 'hart-building-1912';
  const useWhitePilasters = arch.archetype === 'jackson-palladian' || arch.archetype === 'sawtooth-arched';
  if (!hasCustomPiers) {
    const pilMat = useWhitePilasters ? whiteMat : wallMat;
    for (const sx of [-width / 2 + 0.75, width / 2 - 0.75]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(useWhitePilasters ? 1.15 : 1.5, h, 0.58), pilMat);
      pil.position.set(sx, h / 2, 0.18);
      // Hudson Hotel Building (e1205-e1207): one unified block, so drop the pilasters on the
      // internal bay joints.
      // (east-side fronts are rotated -90 deg, so local +X points south, toward +z)
      const hudsonJoint =
        (spec.id === 'e1207' && sx > 0) ||
        spec.id === 'e1206' ||
        (spec.id === 'e1205' && sx < 0);
      if (hudsonJoint) continue;
      facade.add(pil);
      if (useWhitePilasters) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.3, 0.85), whiteMat);
        cap.position.set(sx, h - 0.2, 0.3);
        facade.add(cap);
      }
    }
  }

  if (upperFloors === 0) return;

  const startY = storeH + 5.2;
  const topY = h - 4.4;
  const stepY = upperFloors > 1 ? (topY - startY) / (upperFloors - 1) : 0;
  const singleFloorY = storeH + (h - storeH) * 0.48;

  if (upperFloors >= 2 && arch.archetype !== 'ward-building') {
    const belt = new THREE.Mesh(new THREE.BoxGeometry(width + 0.45, 0.65, 0.68), trimMat);
    belt.position.set(0, storeH + (h - storeH) * 0.5, 0.25);
    facade.add(belt);
  }

  const getFloorY = (f: number) => (upperFloors === 1 ? singleFloorY : startY + f * stepY);

  switch (arch.archetype) {
    case 'jackson-palladian': {
      const panelW = Math.min(width - 4.2, 16.5);
      const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(panelW + 0.8, 2.35, 0.36), wallMat);
      panelFrame.position.set(0, h - 1.9, 0.22);
      facade.add(panelFrame);

      if (arch.parapetText) {
        addCarvedStoneTablet(facade, arch.parapetText, 0, h - 1.9, 0.36, panelW, 1.9);
      }

      const groups = width >= 36 ? 2 : 1;
      const gSpan = (width - 3.8) / groups;
      for (let f = 0; f < upperFloors; f++) {
        const y = getFloorY(f) - 0.5;
        for (let g = 0; g < groups; g++) {
          const gx = -(width - 3.8) / 2 + (g + 0.5) * gSpan;
          const centerW = Math.min(5.0, gSpan * 0.28);
          const sideW = Math.min(2.5, gSpan * 0.15);
          const sideOff = centerW / 2 + sideW / 2 + Math.max(1.15, Math.min(1.6, gSpan * 0.09));

          windows.push(addCurvedArchedWindow(facade, archWinMat, whiteMat, whiteMat, whiteMat, gx, y + 0.35, centerW, 6.8, centerW * 0.42, spec.id));
          windows.push(addCurvedArchedWindow(facade, archWinMat, whiteMat, whiteMat, whiteMat, gx - sideOff, y - 0.15, sideW, 6.0, 0.65, spec.id));
          windows.push(addCurvedArchedWindow(facade, archWinMat, whiteMat, whiteMat, whiteMat, gx + sideOff, y - 0.15, sideW, 6.0, 0.65, spec.id));
        }
      }
      break;
    }

    case 'sawtooth-arched': {
      const bandW = width - 2.4;
      const bandBg = new THREE.Mesh(new THREE.BoxGeometry(bandW, 1.55, 0.24), whiteMat);
      bandBg.position.set(0, h - 1.65, 0.14);
      facade.add(bandBg);

      const toothCount = Math.max(8, Math.floor(bandW / 1.15));
      for (let i = 0; i < toothCount; i++) {
        const tx = -bandW / 2 + 0.6 + ((bandW - 1.2) * i) / Math.max(1, toothCount - 1);
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.34), wallMat);
        tooth.rotation.z = Math.PI / 4;
        tooth.position.set(tx, h - 1.55, 0.24);
        facade.add(tooth);
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.3), wallMat);
        dash.position.set(tx, h - 2.15, 0.24);
        facade.add(dash);
      }

      const groups = width >= 36 ? 2 : 1;
      const gSpan = (width - 3.8) / groups;
      for (let f = 0; f < upperFloors; f++) {
        const y = getFloorY(f) - 0.4;
        for (let g = 0; g < groups; g++) {
          const gx = -(width - 3.8) / 2 + (g + 0.5) * gSpan;
          const centerW = Math.min(4.8, gSpan * 0.27);
          const sideW = Math.min(2.4, gSpan * 0.15);
          const sideOff = centerW / 2 + sideW / 2 + Math.max(1.15, Math.min(1.5, gSpan * 0.09));
          windows.push(addCurvedArchedWindow(facade, archWinMat, whiteMat, whiteMat, whiteMat, gx, y + 0.3, centerW, 6.6, centerW * 0.4, spec.id));
          windows.push(addCurvedArchedWindow(facade, archWinMat, whiteMat, whiteMat, whiteMat, gx - sideOff, y - 0.15, sideW, 5.9, 0.62, spec.id));
          windows.push(addCurvedArchedWindow(facade, archWinMat, whiteMat, whiteMat, whiteMat, gx + sideOff, y - 0.15, sideW, 5.9, 0.62, spec.id));
        }
      }
      break;
    }

    case 'wofford-balcony': {
      const balW = Math.min(width * 0.58, 16.5);
      const balX = width * 0.14;
      addWoffordIronBalcony(facade, ironMat, rectWinMat, trimMat, balX, storeH + 1.35, balW, spec.id, windows);

      const leftX = -width * 0.32;
      if (width >= 18) {
        windows.push(addRectWindow(facade, rectWinMat, ironMat, trimMat, leftX, storeH + 5.8, Math.min(4.6, width * 0.2), 4.8, spec.id));
      }

      if (arch.parapetText) {
        const swW = Math.min(width * 0.44, 9.2);
        addCarvedStoneTablet(facade, arch.parapetText, -width / 2 + 1.8 + swW / 2, h - 2.25, 0.18, swW, 1.85);
      }
      break;
    }

    case 'italianate-2bay': {
      const dentilCount = Math.max(8, Math.floor((width - 2) / 1.5));
      for (let i = 0; i <= dentilCount; i++) {
        const dx = -width / 2 + 1.2 + ((width - 2.4) * i) / dentilCount;
        const br = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.0, 0.72), wallMat);
        br.position.set(dx, h - 0.85, 0.34);
        facade.add(br);
      }
      const friezeBand = new THREE.Mesh(new THREE.BoxGeometry(width - 1.2, 0.45, 0.55), wallMat);
      friezeBand.position.set(0, h - 1.65, 0.25);
      facade.add(friezeBand);

      const archOff = Math.min(4.6, width * 0.24);
      const winW = Math.min(3.3, width * 0.18);
      const winH = Math.min(7.6, h - storeH - 4.8);
      const y = singleFloorY - 0.35;

      windows.push(addCurvedArchedWindow(facade, archWinMat, wallMat, trimMat, ironMat, -archOff, y, winW, winH, winW * 0.44, spec.id));
      windows.push(addCurvedArchedWindow(facade, archWinMat, wallMat, trimMat, ironMat, archOff, y, winW, winH, winW * 0.44, spec.id));

      const plaqueW = Math.min(arch.datePlaqueText && arch.datePlaqueText.length > 6 ? 5.2 : 3.2, archOff * 1.14);
      if (arch.datePlaqueText && arch.datePlaqueText.includes('I.O.O.F')) {
        // Photo-matched segmental-arched weathered limestone I.O.O.F. 1886 tablet:
        // curved red-brick eyebrow arch hood, thin projecting pale stone sill ledge,
        // and stacked 3-row layout (curved 3-link chain emblem -> I. O. O. F. -> 1886.).
        const py = y + winH * 0.30;
        const tabW = plaqueW;
        const tabH = 2.85;
        const archRise = 0.72;
        const rectH = tabH - archRise;

        const tabShape = new THREE.Shape();
        tabShape.moveTo(-tabW / 2, -tabH / 2);
        tabShape.lineTo(tabW / 2, -tabH / 2);
        tabShape.lineTo(tabW / 2, -tabH / 2 + rectH);
        tabShape.quadraticCurveTo(0, tabH / 2 + archRise * 0.55, -tabW / 2, -tabH / 2 + rectH);
        tabShape.closePath();

        const cw = LEAN_MOBILE ? 256 : 512;
        const ch = LEAN_MOBILE ? 160 : 320;
        const tc = document.createElement('canvas');
        tc.width = cw;
        tc.height = ch;
        const tctx = tc.getContext('2d')!;
        const tg = tctx.createLinearGradient(0, 0, 0, ch);
        tg.addColorStop(0, '#cfc2a8');
        tg.addColorStop(0.5, '#ddd0b7');
        tg.addColorStop(1, '#c3b498');
        tctx.fillStyle = tg;
        tctx.fillRect(0, 0, cw, ch);
        for (let i = 0; i < (LEAN_MOBILE ? 250 : 900); i++) {
          const gx = (i * 53.7) % cw;
          const gy = (i * 31.3) % ch;
          tctx.fillStyle = i % 2 === 0 ? 'rgba(255,248,232,0.16)' : 'rgba(84,68,48,0.14)';
          tctx.fillRect(gx, gy, 2, 2);
        }

        // Row 1: curved 3-link Odd Fellows chain emblem following the top arch
        const drawThreeLinks = (ox: number, oy: number, stroke: string, lw: number) => {
          tctx.strokeStyle = stroke;
          tctx.lineWidth = lw;
          const specs = [
            { x: cw * 0.36, y: ch * 0.27, rot: -0.26 },
            { x: cw * 0.50, y: ch * 0.21, rot: 0 },
            { x: cw * 0.64, y: ch * 0.27, rot: 0.26 },
          ];
          for (const lk of specs) {
            tctx.save();
            tctx.translate(lk.x + ox, lk.y + oy);
            tctx.rotate(lk.rot);
            tctx.beginPath();
            tctx.ellipse(0, 0, cw * 0.088, ch * 0.068, 0, 0, Math.PI * 2);
            tctx.stroke();
            tctx.restore();
          }
        };
        const lw = Math.max(2.5, cw * 0.014);
        drawThreeLinks(-1.5, -1.5, 'rgba(46,36,24,0.82)', lw);
        drawThreeLinks(1.4, 1.4, 'rgba(255,248,230,0.75)', lw * 0.85);
        drawThreeLinks(0, 0, '#5a4936', lw * 0.72);

        // Row 2: large incised "I. O. O. F."
        tctx.textAlign = 'center';
        tctx.textBaseline = 'middle';
        const drawIncisedText = (txt: string, ty: number) => {
          tctx.fillStyle = 'rgba(42,32,20,0.84)';
          tctx.fillText(txt, cw / 2 - 2, ty - 2);
          tctx.fillStyle = 'rgba(255,248,230,0.74)';
          tctx.fillText(txt, cw / 2 + 1.8, ty + 1.8);
          tctx.fillStyle = '#50402e';
          tctx.fillText(txt, cw / 2, ty);
        };
        tctx.font = `700 ${Math.round(ch * 0.25)}px Georgia, "Times New Roman", serif`;
        drawIncisedText('I. O. O. F.', ch * 0.56);

        // Row 3: smaller centered "1886."
        tctx.font = `700 ${Math.round(ch * 0.165)}px Georgia, "Times New Roman", serif`;
        drawIncisedText('1886.', ch * 0.82);

        const ioofTex = new THREE.CanvasTexture(tc);
        ioofTex.colorSpace = THREE.SRGBColorSpace;
        if (LEAN_MOBILE) {
          ioofTex.generateMipmaps = false;
          ioofTex.minFilter = THREE.LinearFilter;
        } else {
          ioofTex.anisotropy = 8;
        }

        const tabGeo = new THREE.ShapeGeometry(tabShape, 18);
        const pos = tabGeo.attributes.position;
        const uvs = new Float32Array(pos.count * 2);
        for (let i = 0; i < pos.count; i++) {
          uvs[i * 2] = (pos.getX(i) + tabW / 2) / tabW;
          uvs[i * 2 + 1] = (pos.getY(i) + tabH / 2) / tabH;
        }
        tabGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

        const tabMesh = new THREE.Mesh(
          tabGeo,
          new THREE.MeshStandardMaterial({ map: ioofTex, roughness: 0.84, metalness: 0.02 }),
        );
        tabMesh.position.set(0, py, 0.14);
        facade.add(tabMesh);

        // Curved red-brick eyebrow arch hood hugging the segmental top curve
        const hoodSegs = 11;
        for (let i = 0; i < hoodSegs; i++) {
          const t0 = (i + 0.5) / hoodSegs;
          const u = -tabW / 2 + t0 * tabW;
          const curveY = (1 - t0) * (1 - t0) * (-tabH / 2 + rectH)
            + 2 * (1 - t0) * t0 * (tabH / 2 + archRise * 0.55)
            + t0 * t0 * (-tabH / 2 + rectH);
          const slope = 2 * (1 - t0) * (tabH / 2 + archRise * 0.55 - (-tabH / 2 + rectH))
            + 2 * t0 * ((-tabH / 2 + rectH) - (tabH / 2 + archRise * 0.55));
          const brick = new THREE.Mesh(new THREE.BoxGeometry(tabW / hoodSegs + 0.14, 0.44, 0.34), wallMat);
          brick.position.set(u, py + curveY + 0.24, 0.22);
          brick.rotation.z = Math.atan2(slope, tabW);
          facade.add(brick);
        }

        // Thin projecting pale stone sill ledge underneath the tablet
        const sillLedge = new THREE.Mesh(new THREE.BoxGeometry(tabW + 0.65, 0.26, 0.46), trimMat);
        sillLedge.position.set(0, py - tabH / 2 - 0.13, 0.26);
        sillLedge.castShadow = true;
        facade.add(sillLedge);
      } else if (arch.datePlaqueText) {
        addCarvedStoneTablet(facade, arch.datePlaqueText, 0, y + winH * 0.32, 0.24, plaqueW, 2.15);
      } else {
        const plaqueBox = new THREE.Mesh(new THREE.BoxGeometry(plaqueW, 2.2, 0.45), trimMat);
        plaqueBox.position.set(0, y + winH * 0.32, 0.22);
        facade.add(plaqueBox);
      }
      break;
    }

    case 'ribbon-807': {
      const stoneBand = new THREE.Mesh(new THREE.BoxGeometry(width - 0.8, 1.05, 0.78), whiteMat);
      stoneBand.position.set(0, h - 3.0, 0.36);
      stoneBand.castShadow = true;
      facade.add(stoneBand);
      const dentilN = Math.max(8, Math.floor((width - 2) / 1.4));
      for (let i = 0; i <= dentilN; i++) {
        const dx = -width / 2 + 1.1 + ((width - 2.2) * i) / dentilN;
        const d = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.55, 0.58), whiteMat);
        d.position.set(dx, h - 3.65, 0.26);
        facade.add(d);
      }

      const ribW = Math.min(width - 4.8, 13.5);
      const ribH = Math.min(6.4, h - storeH - 6.0);
      const y = singleFloorY - 0.9;

      const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(ribW + 0.7, ribH + 0.65, 0.30), whiteMat);
      outerFrame.position.set(0, y, 0.09);
      facade.add(outerFrame);

      const sill = new THREE.Mesh(new THREE.BoxGeometry(ribW + 1.2, 0.48, 0.76), whiteMat);
      sill.position.set(0, y - ribH / 2 - 0.32, 0.28);
      facade.add(sill);

      const panes = 4;
      const pw = (ribW - 0.36 * (panes - 1)) / panes;
      for (let i = 0; i < panes; i++) {
        const px = -ribW / 2 + pw / 2 + i * (pw + 0.36);
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.08, ribH - 0.12), rectWinMat);
        pane.position.set(px, y, 0.34);
        pane.userData.buildingId = spec.id;
        facade.add(pane);
        windows.push(pane);
      }
      break;
    }

    case 'checkerboard-3bay': {
      const isHudsonBay = spec.id === 'e1205' || spec.id === 'e1206' || spec.id === 'e1207';
      // Hudson Hotel Building: run the checkerboard frieze edge-to-edge so it is continuous across the three bays.
      const bandW = isHudsonBay ? width + 0.02 : width - 1.6;
      const bandY = h - 1.25; // tucked cleanly under cornice, well above top-floor window arches
      const darkStrip = new THREE.Mesh(new THREE.BoxGeometry(bandW, 1.15, 0.45), ironMat);
      darkStrip.position.set(0, bandY, 0.2);
      facade.add(darkStrip);

      const blocks = Math.max(8, Math.floor(bandW / 1.55));
      // Hudson Hotel Building: checker blocks follow one global rhythm measured from the
      // north end of the block (z = -167.2), so the pattern never restarts at a bay joint.
      const hudsonBlocks: number[] = [];
      if (isHudsonBay) {
        const zNorth = -167.2;
        const zSouth = -118.3;
        const pitch = 1.55;
        const cz = (spec.z0 + spec.z1) / 2;
        for (let z = zNorth + 0.8; z <= zSouth - 0.8 + 1e-6; z += pitch) {
          if (z >= spec.z0 - 1e-6 && z < spec.z1 - 1e-6) hudsonBlocks.push(z - cz); // local +X = south (+z)
        }
      }
      const blockXs = isHudsonBay
        ? hudsonBlocks
        : Array.from({ length: blocks }, (_, i) => -bandW / 2 + 0.75 + ((bandW - 1.5) * i) / Math.max(1, blocks - 1));
      for (const bx of blockXs) {
        const lightBlock = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.56), trimMat);
        lightBlock.position.set(bx, bandY, 0.26);
        facade.add(lightBlock);
      }

      const cols = Math.max(2, Math.min(6, Math.floor((width - 3.6) / 6.2)));
      const span = Math.max(4.4, width - 5.6);
      const winW = Math.min(3.1, (span / Math.max(2, cols)) * 0.54);
      const winH = upperFloors >= 2
        ? Math.min(6.4, ((h - storeH - 7.0) / upperFloors) * 0.64)
        : Math.min(7.2, (h - storeH - 5.5) * 0.66);

      for (let f = 0; f < upperFloors; f++) {
        const topClearShift = upperFloors >= 2 && f === upperFloors - 1 ? 1.85 : 0.45;
        const y = getFloorY(f) - topClearShift;
        for (let c = 0; c < cols; c++) {
          const x = -span / 2 + (span * c) / (cols - 1);
          windows.push(addCurvedArchedWindow(facade, archWinMat, wallMat, trimMat, ironMat, x, y, winW, winH, 0.52, spec.id));
        }
      }
      break;
    }

    case 'classical-medallion': {
      const entabW = width - 3.0;
      const pedCornice = new THREE.Mesh(new THREE.BoxGeometry(entabW + 1.4, 0.95, 1.35), whiteMat);
      pedCornice.position.set(0, h - 2.1, 0.58);
      pedCornice.castShadow = true;
      facade.add(pedCornice);

      const dentils = Math.max(10, Math.floor(entabW / 1.1));
      for (let i = 0; i <= dentils; i++) {
        const dx = -entabW / 2 + (entabW * i) / dentils;
        const d = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.48, 0.8), whiteMat);
        d.position.set(dx, h - 2.75, 0.35);
        facade.add(d);
      }

      const friezeY = h - 4.0;
      const friezeBox = new THREE.Mesh(new THREE.BoxGeometry(entabW, 2.0, 0.28), trimMat);
      friezeBox.position.set(0, friezeY, 0.14);
      facade.add(friezeBox);

      const medSpacing = entabW / 3;
      for (let i = 0; i < 3; i++) {
        const mx = -entabW / 2 + (i + 0.5) * medSpacing;
        const med = new THREE.Mesh(medallionGeo, whiteMat);
        med.position.set(mx, friezeY, 0.32);
        facade.add(med);
      }
      for (let i = 0; i <= 3; i++) {
        const bx = -entabW / 2 + i * medSpacing;
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.1, 0.48), whiteMat);
        pil.position.set(bx, friezeY, 0.22);
        facade.add(pil);
      }

      const winY = storeH + (h - storeH - 4.5) * 0.48;
      const winH = Math.min(6.8, h - storeH - 7.5);
      const trioW = Math.min(width - 4.8, 14.5);
      const contSill = new THREE.Mesh(new THREE.BoxGeometry(trioW + 1.8, 0.55, 0.82), whiteMat);
      contSill.position.set(0, winY - winH / 2 - 0.35, 0.32);
      facade.add(contSill);

      const slotW = trioW / 3;
      for (let i = 0; i < 3; i++) {
        const wx = -trioW / 2 + (i + 0.5) * slotW;
        windows.push(addRectWindow(facade, rectWinMat, whiteMat, whiteMat, wx, winY, slotW * 0.68, winH, spec.id, false, false));
      }
      for (let i = 0; i <= 3; i++) {
        const px = -trioW / 2 + i * slotW;
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.55, winH + 0.9, 0.38), whiteMat);
        pil.position.set(px, winY, 0.16);
        facade.add(pil);
      }
      break;
    }

    case 'chicago-triple': {
      const dentils = Math.max(6, Math.floor((width - 2) / 2.0));
      for (let i = 0; i <= dentils; i++) {
        const dx = -width / 2 + 1.2 + ((width - 2.4) * i) / dentils;
        const br = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.95, 0.72), trimMat);
        br.position.set(dx, h - 0.75, 0.34);
        facade.add(br);
      }

      const groups = width >= 30 ? 2 : 1;
      const gSpan = (width - 4.0) / groups;
      for (let f = 0; f < upperFloors; f++) {
        const y = getFloorY(f);
        const winH = Math.min(6.4, ((h - storeH - 4.8) / upperFloors) * 0.62);
        for (let g = 0; g < groups; g++) {
          const gx = -(width - 4.0) / 2 + (g + 0.5) * gSpan;
          const totalW = Math.min(10.8, gSpan * 0.74);
          const centerW = totalW * 0.48;
          const sideW = totalW * 0.22;

          const casing = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.65, winH + 0.55, 0.28), whiteMat);
          casing.position.set(gx, y, 0.09);
          facade.add(casing);

          const sill = new THREE.Mesh(new THREE.BoxGeometry(totalW + 1.15, 0.48, 0.78), trimMat);
          sill.position.set(gx, y - winH / 2 - 0.28, 0.28);
          facade.add(sill);

          const lintel = new THREE.Mesh(new THREE.BoxGeometry(totalW + 1.15, 0.58, 0.62), trimMat);
          lintel.position.set(gx, y + winH / 2 + 0.3, 0.24);
          facade.add(lintel);

          const cPane = new THREE.Mesh(new THREE.PlaneGeometry(centerW, winH - 0.16), rectWinMat);
          cPane.position.set(gx, y, 0.33);
          cPane.userData.buildingId = spec.id;
          facade.add(cPane);
          windows.push(cPane);

          const sOff = centerW / 2 + sideW / 2 + 0.28;
          for (const side of [-1, 1] as const) {
            const sPane = new THREE.Mesh(new THREE.PlaneGeometry(sideW, winH - 0.16), rectWinMat);
            sPane.position.set(gx + side * sOff, y, 0.33);
            sPane.userData.buildingId = spec.id;
            facade.add(sPane);
            windows.push(sPane);
          }
        }
      }
      if (arch.parapetText) {
        const swW = Math.min(width - 3.0, 12.6);
        addCarvedStoneTablet(facade, arch.parapetText, 0, h - 2.1, 0.24, swW, 1.85);
      }
      break;
    }

    case 'ward-building': {
      // Matched to 1912 Prospects of Franklin County p. 4 ("A Street Scene in Benton Today"):
      // Carved limestone "WARD BUILDING" band above storefronts, corbeled brick cornice,
      // round 3rd-floor bullseye window over narrow 2nd-floor stair window, and wide Chicago-style bays.
      const stoneMat = getTrimMat(0xd4c9b4);
      const stoneDarkMat = getTrimMat(0xb8ab94);

      // Carved stone WARD BUILDING sign band across full facade above ground-floor storefronts
      const bandY = storeH + 1.45;
      const bandH = 2.35;
      const bandBacking = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, bandH, 0.32), stoneMat);
      bandBacking.position.set(0, bandY, 0.14);
      facade.add(bandBacking);
      const bandFace = new THREE.Mesh(
        new THREE.PlaneGeometry(width - 0.6, bandH - 0.16),
        new THREE.MeshStandardMaterial({ map: carvedWardBandTexture('WARD BUILDING'), roughness: 0.72 }),
      );
      bandFace.position.set(0, bandY, 0.39);
      facade.add(bandFace);
      // Top & bottom projecting stone moldings around the carved band
      for (const dy of [-bandH / 2 - 0.18, bandH / 2 + 0.18]) {
        const mold = new THREE.Mesh(new THREE.BoxGeometry(width + 0.36, 0.34, 0.68), stoneDarkMat);
        mold.position.set(0, bandY + dy, 0.28);
        facade.add(mold);
      }

      // Rich double-row corbeled brick cornice at top (matching p004)
      const lowerBelt = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.55, 0.62), stoneMat);
      lowerBelt.position.set(0, h - 4.3, 0.24);
      facade.add(lowerBelt);
      const corbelCount = Math.max(14, Math.floor((width - 1.2) / 1.35));
      for (let i = 0; i <= corbelCount; i++) {
        const cxPos = -width / 2 + 0.8 + ((width - 1.6) * i) / corbelCount;
        // Lower brick dentil row
        const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.58), wallMat);
        d1.position.set(cxPos, h - 3.35, 0.28);
        facade.add(d1);
        // Upper projecting corbel bracket row
        const d2 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.35, 0.92), wallMat);
        d2.position.set(cxPos, h - 1.85, 0.44);
        facade.add(d2);
      }
      const midFrieze = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.45, 0.78), stoneDarkMat);
      midFrieze.position.set(0, h - 2.65, 0.36);
      facade.add(midFrieze);
      const topCornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.95, 1.45), stoneMat);
      topCornice.position.set(0, h - 0.65, 0.65);
      facade.add(topCornice);

      // Vertical brick piers separating the wide Chicago bays and the narrow stair/bullseye bay
      const pierXs = [-width / 2 + 0.85, -5.2, 1.2, width / 2 - 0.85];
      const upperStart = bandY + bandH / 2 + 0.4;
      const upperSpanH = h - 4.5 - upperStart;
      for (const px of pierXs) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(1.1, upperSpanH, 0.28), wallMat);
        pier.position.set(px, upperStart + upperSpanH / 2, 0.12);
        facade.add(pier);
      }

      const f2Y = upperStart + upperSpanH * 0.28;
      const f3Y = upperStart + upperSpanH * 0.74;
      const winH2 = Math.min(7.8, upperSpanH * 0.34);
      const winH3 = Math.min(7.4, upperSpanH * 0.32);

      // Helper for wide Chicago-style window bay (3-part on 2nd floor, 4-pane wide on 3rd floor)
      const addChicagoBay = (bx: number, by: number, bw: number, bh: number, fourPane: boolean) => {
        const casing = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.6, bh + 0.5, 0.26), whiteMat);
        casing.position.set(bx, by, 0.09);
        facade.add(casing);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.1, 0.52, 0.82), stoneMat);
        sill.position.set(bx, by - bh / 2 - 0.28, 0.32);
        facade.add(sill);
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.1, 0.62, 0.64), stoneMat);
        lintel.position.set(bx, by + bh / 2 + 0.32, 0.24);
        facade.add(lintel);

        if (fourPane) {
          const paneW = (bw - 0.84) / 4;
          for (let p = 0; p < 4; p++) {
            const px = bx - bw / 2 + 0.15 + paneW / 2 + p * (paneW + 0.18);
            const pane = new THREE.Mesh(new THREE.PlaneGeometry(paneW, bh - 0.16), rectWinMat);
            pane.position.set(px, by, 0.32);
            pane.userData.buildingId = spec.id;
            facade.add(pane);
            windows.push(pane);
          }
        } else {
          const centerW = bw * 0.48;
          const sideW = bw * 0.21;
          const cPane = new THREE.Mesh(new THREE.PlaneGeometry(centerW, bh - 0.16), rectWinMat);
          cPane.position.set(bx, by, 0.32);
          cPane.userData.buildingId = spec.id;
          facade.add(cPane);
          windows.push(cPane);
          const sOff = centerW / 2 + sideW / 2 + 0.26;
          for (const side of [-1, 1] as const) {
            const sPane = new THREE.Mesh(new THREE.PlaneGeometry(sideW, bh - 0.16), rectWinMat);
            sPane.position.set(bx + side * sOff, by, 0.32);
            sPane.userData.buildingId = spec.id;
            facade.add(sPane);
            windows.push(sPane);
          }
        }
      };

      // Left wide Chicago bay
      const leftBx = (-width / 2 + 1.4 + -5.75) / 2;
      const leftBw = Math.min(10.8, Math.abs(-5.75 - (-width / 2 + 1.4)) - 1.2);
      addChicagoBay(leftBx, f2Y, leftBw, winH2, false);
      addChicagoBay(leftBx, f3Y, leftBw, winH3, true);

      // Right wide Chicago bay
      const rightBx = (1.75 + (width / 2 - 1.4)) / 2;
      const rightBw = Math.min(12.6, Math.abs(width / 2 - 1.4 - 1.75) - 1.4);
      addChicagoBay(rightBx, f2Y, rightBw, winH2, false);
      addChicagoBay(rightBx, f3Y, rightBw, winH3, true);

      // Narrow center-left stair bay: single rectangular 2nd-floor window + iconic round 3rd-floor bullseye window
      const stairX = -2.0;
      windows.push(addRectWindow(facade, rectWinMat, whiteMat, stoneMat, stairX, f2Y, 3.2, winH2 * 0.92, spec.id));

      // Round 3rd-floor bullseye window with carved stone surround ring & 4 keystones (p004!)
      const bullR = 1.95;
      const bullRing = new THREE.Mesh(new THREE.TorusGeometry(bullR + 0.22, 0.32, 10, 28), stoneMat);
      bullRing.position.set(stairX, f3Y + 0.35, 0.24);
      facade.add(bullRing);
      const bullSash = new THREE.Mesh(new THREE.TorusGeometry(bullR - 0.04, 0.12, 8, 24), whiteMat);
      bullSash.position.set(stairX, f3Y + 0.35, 0.32);
      facade.add(bullSash);
      const bullGlass = new THREE.Mesh(new THREE.CircleGeometry(bullR - 0.08, 24), rectWinMat);
      bullGlass.position.set(stairX, f3Y + 0.35, 0.34);
      bullGlass.userData.buildingId = spec.id;
      facade.add(bullGlass);
      windows.push(bullGlass);
      // 4 cardinal stone keystones around the bullseye
      for (const [kx, ky] of [[0, bullR + 0.35], [0, -(bullR + 0.35)], [bullR + 0.35, 0], [-(bullR + 0.35), 0]] as const) {
        const ks = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.48), stoneDarkMat);
        ks.position.set(stairX + kx, f3Y + 0.35 + ky, 0.28);
        facade.add(ks);
      }
      break;
    }

    case 'hart-building-1912': {
      // Matched to 1912 Prospects of Franklin County p. 42 ("Hart and Williams"):
      // 2-story dark brick corner commercial block with 3 wide Chicago-style 2nd-story window bays,
      // raised brick pilasters with stone caps, decorative light-stone parapet panels, and clean spacing.
      const stoneMat = getTrimMat(0xd8ceb8);
      const upperStart = storeH + 2.8;
      const upperH = h - upperStart;

      // Continuous stone cornice band + parapet coping
      const corniceBelt = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.72, 1.15), stoneMat);
      corniceBelt.position.set(0, h - 0.45, 0.48);
      facade.add(corniceBelt);

      // 4 raised brick pilasters dividing the facade into 3 wide equal bays, topped with stone caps
      const bayW = (width - 2.4) / 3;
      for (let i = 0; i <= 3; i++) {
        const px = -width / 2 + 1.2 + i * bayW;
        const pilW = i === 0 || i === 3 ? 2.1 : 1.7;
        const pil = new THREE.Mesh(new THREE.BoxGeometry(pilW, upperH + 1.4, 0.46), wallMat);
        pil.position.set(px, upperStart + (upperH + 1.4) / 2, 0.22);
        facade.add(pil);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(pilW + 0.45, 0.65, 0.78), stoneMat);
        cap.position.set(px, h + 1.55, 0.34);
        facade.add(cap);
      }

      // 3 wide Chicago-style 2nd-floor window bays + decorative light stone parapet panels above each bay
      const winY = storeH + (h - storeH) * 0.46;
      const winH = Math.min(6.4, (h - storeH) * 0.44);
      const bayCenters: number[] = [];
      for (let b = 0; b < 3; b++) {
        const bx = -width / 2 + 1.2 + (b + 0.5) * bayW;
        bayCenters.push(bx);
        const totalW = Math.min(13.6, bayW - 3.6);
        const centerW = totalW * 0.48;
        const sideW = totalW * 0.21;

        const casing = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.6, winH + 0.5, 0.26), whiteMat);
        casing.position.set(bx, winY, 0.09);
        facade.add(casing);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(totalW + 1.15, 0.5, 0.8), stoneMat);
        sill.position.set(bx, winY - winH / 2 - 0.28, 0.3);
        facade.add(sill);
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(totalW + 1.15, 0.6, 0.64), stoneMat);
        lintel.position.set(bx, winY + winH / 2 + 0.32, 0.24);
        facade.add(lintel);

        const cPane = new THREE.Mesh(new THREE.PlaneGeometry(centerW, winH - 0.16), rectWinMat);
        cPane.position.set(bx, winY, 0.32);
        cPane.userData.buildingId = spec.id;
        facade.add(cPane);
        windows.push(cPane);

        const sOff = centerW / 2 + sideW / 2 + 0.28;
        for (const side of [-1, 1] as const) {
          const sPane = new THREE.Mesh(new THREE.PlaneGeometry(sideW, winH - 0.16), rectWinMat);
          sPane.position.set(bx + side * sOff, winY, 0.32);
          sPane.userData.buildingId = spec.id;
          facade.add(sPane);
          windows.push(sPane);
        }

        // Transom bar across the wide 2nd-floor bay (winter postcard looking west down West Main)
        const transom = new THREE.Mesh(new THREE.BoxGeometry(totalW - 0.1, 0.18, 0.12), whiteMat);
        transom.position.set(bx, winY + winH * 0.28, 0.4);
        facade.add(transom);
        for (const mx of [-centerW / 2 - 0.14, centerW / 2 + 0.14]) {
          const mull = new THREE.Mesh(new THREE.BoxGeometry(0.18, winH - 0.1, 0.12), whiteMat);
          mull.position.set(bx + mx, winY, 0.4);
          facade.add(mull);
        }

        // Field notes (hart-building-front-and-603-605.md): carved stone nameplate crowning each of the 3 bays
        const hartBayNames = ['WILLIAM H. HART', 'HART-WILLIAMS COAL CO', 'WALTER W. WILLIAMS'];
        const panelW = totalW - 0.6;
        const panelY = h - 2.15;
        addCarvedStoneTablet(facade, hartBayNames[b] ?? 'HART BUILDING', bx, panelY, 0.22, panelW, 1.65);
      }
      // Continuous white painted steel I-beam lintel with cast-iron rosette bolt washers & fluted white corner pilasters
      const iBeam = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.95, 0.72), whiteMat);
      iBeam.position.set(0, storeH + 0.35, 0.36);
      facade.add(iBeam);
      const rosetteN = 14;
      for (let r = 0; r < rosetteN; r++) {
        const rx = -width / 2 + 2.2 + ((width - 4.4) * r) / (rosetteN - 1);
        const ros = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 10), whiteMat);
        ros.rotation.x = Math.PI / 2;
        ros.position.set(rx, storeH + 0.35, 0.74);
        facade.add(ros);
      }
      for (const sx of [-width / 2 + 0.55, width / 2 - 0.55]) {
        const colPil = new THREE.Mesh(new THREE.BoxGeometry(1.15, storeH + 0.5, 0.78), whiteMat);
        colPil.position.set(sx, (storeH + 0.5) / 2, 0.34);
        facade.add(colPil);
      }
      facade.userData.hartBayCenters = bayCenters;
      facade.userData.hartWinTopY = winY + winH / 2 + 0.65;
      facade.userData.hartBaySpan = Math.min(13.8, bayW - 3.4);
      break;
    }

    case 'three-vent-parapet': {
      const paraH = 3.2;
      const para = new THREE.Mesh(new THREE.BoxGeometry(width, paraH, 1.0), wallMat);
      para.position.set(0, h + paraH / 2, 0.08);
      facade.add(para);
      const paraCap = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.55, 1.35), trimMat);
      paraCap.position.set(0, h + paraH + 0.25, 0.2);
      facade.add(paraCap);

      const ventSpan = Math.min(width - 5.2, 16);
      for (let i = 0; i < 3; i++) {
        const vx = -ventSpan / 2 + (ventSpan * i) / 2;
        const vy = h + paraH * 0.48;
        const vent = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.15, 0.22), getDarkBackMat());
        vent.position.set(vx, vy, 0.52);
        facade.add(vent);
        const vHead = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 0.45), trimMat);
        vHead.position.set(vx, vy + 0.72, 0.56);
        facade.add(vHead);
        const vSill = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 0.45), trimMat);
        vSill.position.set(vx, vy - 0.72, 0.56);
        facade.add(vSill);
      }

      const y = singleFloorY;
      const winH = Math.min(6.8, h - storeH - 4.4);
      const contLintel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.72, 0.65), trimMat);
      contLintel.position.set(0, y + winH / 2 + 0.38, 0.26);
      facade.add(contLintel);
      const contSill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.55, 0.72), trimMat);
      contSill.position.set(0, y - winH / 2 - 0.28, 0.28);
      facade.add(contSill);

      const cols = Math.max(2, Math.min(5, Math.floor((width - 3.8) / 5.8)));
      const span = Math.max(4.4, width - 6.0);
      const winW = Math.min(3.2, (span / Math.max(2, cols)) * 0.56);
      for (let c = 0; c < cols; c++) {
        const x = -span / 2 + (span * c) / (cols - 1);
        windows.push(addRectWindow(facade, rectWinMat, whiteMat, trimMat, x, y, winW, winH, spec.id, false, false));
      }
      break;
    }
  }
}
