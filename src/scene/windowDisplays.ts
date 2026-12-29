import * as THREE from 'three';
import { assetUrl } from '../assetUrl';
import { downscaleTextureForMobile, LEAN_MOBILE, TIER_BUDGET } from './deviceProfile';
import { getStorefrontWindow } from '../data/windowManifest';
import type { StoreTheme } from './textures';
import type { NightGlowEntry } from './storefrontDressing';
import { addWindowMerchandise } from './windowMerchandise';

/** Exact width/height aspect ratios for all 41 staged 1920-1925 public-domain ads & posters (used by Capitol Theatre & sidewalk props). */
export const AD_ASPECT: Record<string, number> = {
  'cocacola-1923.jpg': 452 / 512,
  'cocacola-1924-policeman.jpg': 452 / 512,
  'cocacola-1925-sundblom.jpg': 407 / 512,
  'cocacola-1923-sodajerk.jpg': 391 / 512,
  'cocacola-1922-bignickel.jpg': 356 / 512,
  'drugstore-forhans-1925.jpg': 224 / 512,
  'victrola-1923.jpg': 329 / 512,
  'victrola-1923-bands.jpg': 374 / 512,
  'music-troxells-pathe-1920.jpg': 351 / 512,
  'clothing-arrow-collar-1920.jpg': 202 / 512,
  'clothing-society-brand-1924.jpg': 388 / 512,
  'clothing-snellenburg-boys-1920.jpg': 372 / 512,
  'hats-lundquist-lilly-1920.jpg': 328 / 512,
  'fashion-murray-milady-1920.jpg': 190 / 512,
  'variety-blackjack-gum-1925.jpg': 354 / 512,
  'variety-adams-gum-1920.jpg': 394 / 512,
  'variety-benesch-toys-1922.jpg': 428 / 512,
  'hardware-disston-saws-1920.jpg': 348 / 512,
  'hardware-klein-tools-1921.jpg': 383 / 512,
  'hardware-marbles-tools-1925.jpg': 512 / 447,
  'saddlery-harpham-1921.jpg': 385 / 512,
  'saddlery-harness-1920.jpg': 395 / 512,
  'shoes-cantilever-1923.jpg': 347 / 512,
  'shoes-endicott-johnson-1923.jpg': 512 / 242,
  'jewelry-hamilton-watch-1921.jpg': 372 / 512,
  'jewelry-valentine-optician-1920.jpg': 360 / 512,
  'grocery-campbells-soup-1923.jpg': 377 / 512,
  'grocery-campbells-soup-1925.jpg': 383 / 512,
  'grocery-maxwell-house-1921.jpg': 450 / 512,
  'grocery-kelloggs-allbran-1925.jpg': 361 / 512,
  'grocery-wheatsworth-crackers-1925.jpg': 509 / 512,
  'theatre-phantom-1925.jpg': 327 / 512,
  'theatre-phantom-1925-alt.jpg': 323 / 512,
  'theatre-goldrush-1925.jpg': 384 / 512,
  'theatre-freshman-1925.jpg': 344 / 512,
  'theatre-lostworld-1925.jpg': 403 / 512,
  'theatre-benhur-1925.jpg': 326 / 512,
  'furniture-torrington-vacuum-1920.jpg': 373 / 512,
  'furniture-pennhouse-1920.jpg': 396 / 512,
  'barber-gillette-1922.jpg': 320 / 512,
  'cigar-luckystrike-1925.jpg': 362 / 512,
};

const texLoader = new THREE.TextureLoader();
const adTexCache = new Map<string, THREE.Texture>();

export function getAdTexture(filename: string): THREE.Texture {
  const cached = adTexCache.get(filename);
  if (cached) return cached;
  const tex = texLoader.load(assetUrl('ads/' + filename), (loaded) => { if (LEAN_MOBILE) downscaleTextureForMobile(loaded, TIER_BUDGET.adTexDim); });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  adTexCache.set(filename, tex);
  return tex;
}

// ============================================================================
// 46 Unique Full-Color 1925 Photographic Storefront Window Interiors
// ============================================================================

const windowTexCache = new Map<string, THREE.Texture>();
const windowInteriorMatCache = new Map<string, THREE.MeshStandardMaterial>();
const paintedGlassMatCache = new Map<string, THREE.MeshStandardMaterial>();
let cachedReturnGlassMat: THREE.MeshStandardMaterial | null = null;
let cachedPlasterWallMat: THREE.MeshStandardMaterial | null = null;
let cachedWainscotMat: THREE.MeshStandardMaterial | null = null;
let cachedHardwoodFloorMat: THREE.MeshStandardMaterial | null = null;
let cachedCeilingMat: THREE.MeshStandardMaterial | null = null;
let cachedBrassFixtureMat: THREE.MeshStandardMaterial | null = null;
let cachedLampBulbMat: THREE.MeshStandardMaterial | null = null;
let cachedPrismTransomTex: THREE.CanvasTexture | null = null;

export function getStorefrontWindowTexture(buildingId: string): THREE.Texture | null {
  const entry = getStorefrontWindow(buildingId);
  if (!entry) return null;
  let tex = windowTexCache.get(buildingId);
  if (!tex) {
    tex = texLoader.load(assetUrl(entry.image), (loaded) => { if (LEAN_MOBILE) downscaleTextureForMobile(loaded, TIER_BUDGET.windowTexDim); });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    windowTexCache.set(buildingId, tex);
  }
  return tex;
}

/**
 * Layer 3 Deep Shop Interior Backdrop material: softly shaded so brighter 3D foreground
 * merchandise pops crisply in front of the deeper shop interior!
 */
export function getStorefrontInteriorMat(
  buildingId: string,
  nightGlows: NightGlowEntry[],
): THREE.MeshStandardMaterial {
  let mat = windowInteriorMatCache.get(buildingId);
  if (!mat) {
    const tex = getStorefrontWindowTexture(buildingId);
    mat = new THREE.MeshStandardMaterial({
      ...(tex ? { map: tex, emissiveMap: tex } : {}),
      color: tex ? 0xa69b8c : 0x322419,
      emissive: new THREE.Color(0xffe3b5),
      emissiveIntensity: 0.18,
      roughness: 0.82,
      metalness: 0.02,
    });
    windowInteriorMatCache.set(buildingId, mat);
    nightGlows.push({
      mat,
      dayIntensity: 0.24,
      nightIntensity: 0.56,
      nightColor: 0xffe3b5,
    });
  }
  return mat;
}

function getHardwoodFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#734a27';
  ctx.fillRect(0, 0, 256, 256);

  const plankH = 24;
  for (let y = 0; y < 256; y += plankH) {
    const shade = ((y / plankH) % 3 === 0 ? 10 : (y / plankH) % 3 === 1 ? -8 : 3);
    ctx.fillStyle = `rgb(${118 + shade}, ${76 + Math.round(shade * 0.7)}, ${40 + Math.round(shade * 0.5)})`;
    ctx.fillRect(0, y, 256, plankH - 1);
    ctx.fillStyle = 'rgba(28, 16, 8, 0.45)';
    ctx.fillRect(0, y + plankH - 1, 256, 1.5);
    // Plank vertical seam
    const seamX = ((y * 7) % 190) + 25;
    ctx.fillRect(seamX, y, 1.5, plankH);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function getRoomMaterials(nightGlows: NightGlowEntry[]) {
  if (!cachedPlasterWallMat) {
    cachedPlasterWallMat = new THREE.MeshStandardMaterial({
      color: 0xd2c3a8,
      emissive: new THREE.Color(0x5a4832),
      emissiveIntensity: 0.22,
      roughness: 0.86,
    });
    nightGlows.push({
      mat: cachedPlasterWallMat,
      dayIntensity: 0.22,
      nightIntensity: 0.52,
      nightColor: 0xffd79a,
    });
  }
  if (!cachedWainscotMat) {
    cachedWainscotMat = new THREE.MeshStandardMaterial({
      color: 0x4b2e1b,
      emissive: new THREE.Color(0x2e1a0d),
      emissiveIntensity: 0.2,
      roughness: 0.66,
    });
    nightGlows.push({
      mat: cachedWainscotMat,
      dayIntensity: 0.2,
      nightIntensity: 0.44,
      nightColor: 0xc28448,
    });
  }
  if (!cachedHardwoodFloorMat) {
    cachedHardwoodFloorMat = new THREE.MeshStandardMaterial({
      map: getHardwoodFloorTexture(),
      color: 0xd8c3a5,
      emissive: new THREE.Color(0x4a311a),
      emissiveIntensity: 0.24,
      roughness: 0.56,
    });
    nightGlows.push({
      mat: cachedHardwoodFloorMat,
      dayIntensity: 0.24,
      nightIntensity: 0.52,
      nightColor: 0xd89f5c,
    });
  }
  if (!cachedCeilingMat) {
    cachedCeilingMat = new THREE.MeshStandardMaterial({
      color: 0xe2d6be,
      emissive: new THREE.Color(0x6e5a3e),
      emissiveIntensity: 0.24,
      roughness: 0.88,
    });
    nightGlows.push({
      mat: cachedCeilingMat,
      dayIntensity: 0.24,
      nightIntensity: 0.58,
      nightColor: 0xffe0a8,
    });
  }
  if (!cachedBrassFixtureMat) {
    cachedBrassFixtureMat = new THREE.MeshStandardMaterial({
      color: 0xcfa446,
      roughness: 0.3,
      metalness: 0.72,
    });
  }
  if (!cachedLampBulbMat) {
    cachedLampBulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff5dc,
      emissive: new THREE.Color(0xffd788),
      emissiveIntensity: 0.65,
      roughness: 0.22,
    });
    nightGlows.push({
      mat: cachedLampBulbMat,
      dayIntensity: 0.65,
      nightIntensity: 1.75,
      nightColor: 0xffcb6b,
    });
  }
  return {
    plaster: cachedPlasterWallMat,
    wainscot: cachedWainscotMat,
    floor: cachedHardwoodFloorMat,
    ceiling: cachedCeilingMat,
    brass: cachedBrassFixtureMat,
    bulb: cachedLampBulbMat,
  };
}

/** 1925 Luxfer prism-glass diamond grid texture for upper storefront transom bands. */
export function getPrismTransomTexture(): THREE.CanvasTexture {
  if (cachedPrismTransomTex) return cachedPrismTransomTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#5a6b73');
  g.addColorStop(0.5, '#7c8d91');
  g.addColorStop(1, '#4b5960');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);

  const tile = 16;
  for (let y = 0; y < 128; y += tile) {
    for (let x = 0; x < 256; x += tile) {
      ctx.fillStyle = (x / tile + y / tile) % 2 === 0 ? 'rgba(255,248,230,0.12)' : 'rgba(25,32,38,0.12)';
      ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
      ctx.strokeStyle = 'rgba(230, 238, 240, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, tile - 1, tile - 1);
      ctx.strokeStyle = 'rgba(255, 250, 235, 0.16)';
      ctx.beginPath();
      ctx.moveTo(x + 2, y + tile / 2);
      ctx.lineTo(x + tile - 2, y + tile / 2);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(34, 28, 22, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 124);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  cachedPrismTransomTex = tex;
  return tex;
}

// ============================================================================
// Layer 1: Clear Plate Glass + Front-Only Arched Gold-and-Cream Lettering
// ============================================================================

function drawArchedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  arcCenterY: number,
  radius: number,
  fontSize: number,
  maxArcAngle: number,
): void {
  ctx.save();
  ctx.font = `bold ${fontSize}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const chars = [...text];
  const tracking = fontSize * 0.08;
  const widths = chars.map((ch) => ctx.measureText(ch).width + tracking);
  const totalWidth = widths.reduce((a, b) => a + b, 0) - tracking;

  let angleSpan = totalWidth / radius;
  const scaleX = angleSpan > maxArcAngle ? maxArcAngle / angleSpan : 1;
  angleSpan = Math.min(angleSpan, maxArcAngle);

  let curAngle = -Math.PI / 2 - angleSpan / 2;
  for (let i = 0; i < chars.length; i++) {
    const chW = widths[i] * scaleX;
    const chAngle = curAngle + (chW / 2) / radius;
    const x = cx + Math.cos(chAngle) * radius;
    const y = arcCenterY + Math.sin(chAngle) * radius;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(chAngle + Math.PI / 2);

    ctx.fillStyle = 'rgba(14, 9, 4, 0.88)';
    ctx.fillText(chars[i], 3.5, 4);

    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1a1108';
    ctx.lineWidth = Math.max(4.5, fontSize * 0.12);
    ctx.strokeText(chars[i], 0, 0);

    const grad = ctx.createLinearGradient(0, -fontSize * 0.55, 0, fontSize * 0.55);
    grad.addColorStop(0, '#fff7dc');
    grad.addColorStop(0.45, '#f4d482');
    grad.addColorStop(0.85, '#dfaf4c');
    grad.addColorStop(1, '#fff0c4');
    ctx.fillStyle = grad;
    ctx.fillText(chars[i], 0, 0);

    ctx.restore();
    curAngle += chW / radius;
  }
  ctx.restore();
}

function getPaintedGlassMat(buildingId: string, isBank = false): THREE.MeshStandardMaterial {
  const key = `${buildingId}:${isBank ? 'bank' : 'shop'}`;
  const cached = paintedGlassMatCache.get(key);
  if (cached) return cached;

  const entry = getStorefrontWindow(buildingId);
  const topLine = (entry?.glassTopLine ?? '').trim();
  const botLine = (entry?.glassBottomLine ?? '').trim();

  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 640, 512);

  // Subtle clear-glass sheen (keeps 3D display room & merchandise crystal clear!)
  const sheen = ctx.createLinearGradient(0, 0, 640, 512);
  sheen.addColorStop(0.0, 'rgba(218, 236, 246, 0.16)');
  sheen.addColorStop(0.24, 'rgba(255, 255, 255, 0.03)');
  sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0.015)');
  sheen.addColorStop(0.82, 'rgba(218, 232, 242, 0.08)');
  sheen.addColorStop(1.0, 'rgba(180, 200, 215, 0.12)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 640, 512);

  // Crisp gold-leaf pinstripe border framing the plate glass
  ctx.strokeStyle = 'rgba(240, 202, 114, 0.56)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 604, 476);
  ctx.strokeStyle = 'rgba(24, 16, 8, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(23, 23, 594, 466);

  if (topLine) {
    const fontSize = topLine.length <= 13 ? 44 : topLine.length <= 18 ? 38 : 33;
    drawArchedText(
      ctx,
      topLine,
      320,
      isBank ? 440 : 415,
      isBank ? 335 : 325,
      fontSize,
      isBank ? 1.18 : 1.24,
    );
  }

  if (botLine) {
    ctx.save();
    let botFontSize = 22;
    ctx.font = `bold ${botFontSize}px Georgia, "Times New Roman", serif`;
    while (ctx.measureText(botLine).width > 568 && botFontSize > 13) {
      botFontSize -= 1;
      ctx.font = `bold ${botFontSize}px Georgia, "Times New Roman", serif`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(12, 8, 4, 0.9)';
    ctx.fillText(botLine, 322, 440);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#181008';
    ctx.lineWidth = 4;
    ctx.strokeText(botLine, 320, 438);
    ctx.fillStyle = '#fae6b0';
    ctx.fillText(botLine, 320, 438);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    roughness: 0.08,
    metalness: 0.15,
    envMapIntensity: 0.85,
  });
  paintedGlassMatCache.set(key, mat);
  return mat;
}

/**
 * 100% CLEAR translucent plate glass for angled/straight vestibule return panes:
 * NO interior photo texture and NO lettering so viewers look sideways directly
 * into the real 3D display room and its 3D merchandise!
 */
function getReturnGlassMat(): THREE.MeshStandardMaterial {
  if (cachedReturnGlassMat) return cachedReturnGlassMat;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  const sheen = ctx.createLinearGradient(0, 0, 256, 256);
  sheen.addColorStop(0, 'rgba(220, 236, 246, 0.14)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.02)');
  sheen.addColorStop(1, 'rgba(210, 224, 236, 0.09)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(236, 198, 112, 0.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 232, 232);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cachedReturnGlassMat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    roughness: 0.08,
    metalness: 0.15,
    envMapIntensity: 0.75,
    side: THREE.DoubleSide,
  });
  return cachedReturnGlassMat;
}

// ============================================================================
// Layer 1 Glass-Only Builder for Showcase Segments (ZERO Duplicate Photos!)
// ============================================================================

export interface ShadowboxParams {
  seg: THREE.Group;
  len: number;
  bulkH: number;
  glassH: number;
  yTop: number;
  isFront: boolean;
  sideSlot: 'left' | 'right';
  buildingId: string;
  storeTheme: StoreTheme;
  nightGlows: NightGlowEntry[];
  insetLeft?: number;
  insetRight?: number;
  isBank?: boolean;
}

export function buildShadowboxDisplay(p: ShadowboxParams): void {
  const {
    seg,
    len,
    bulkH,
    glassH,
    isFront,
    buildingId,
    isBank = false,
  } = p;

  const glassY = bulkH + 0.08 + glassH / 2;

  if (isFront && len >= 1.6) {
    // Front plate-glass pane ONLY: arched gold-and-cream painted lettering over clear glass
    const glassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.max(0.5, len - 0.22), Math.max(0.5, glassH - 0.16)),
      getPaintedGlassMat(buildingId, isBank),
    );
    glassPane.position.set(0, glassY, -0.04);
    glassPane.renderOrder = 3;
    glassPane.userData.buildingId = buildingId;
    seg.add(glassPane);
  } else {
    // Vestibule angled/side return glass: 100% CLEAR translucent plate glass ONLY!
    // No photo texture and no lettering — look straight sideways into the 3D display room!
    const glassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.max(0.5, len - 0.2), Math.max(0.5, glassH - 0.16)),
      getReturnGlassMat(),
    );
    glassPane.position.set(0, glassY, -0.04);
    glassPane.renderOrder = 3;
    glassPane.userData.buildingId = buildingId;
    seg.add(glassPane);
  }
}

// ============================================================================
// Layers 2 & 3: True 3D Display Room + 3D Merchandise + Continuous Deep Backdrop
// ============================================================================

export interface DisplayPocket {
  sideSlot: 'left' | 'right';
  xOuter: number;
  xFrontIn: number;
  xBackIn: number;
}

export interface DisplayRoomParams {
  facade: THREE.Group;
  buildingId: string;
  bLeft: number;
  bRight: number;
  bulkH: number;
  yTop: number;
  cavityDepth: number;
  recessD: number;
  frontZ: number;
  pockets: DisplayPocket[];
  nightGlows: NightGlowEntry[];
  bayIndex?: number;
  bayCount?: number;
}

function makeSlicedPlaneGeometry(w: number, h: number, u0: number, u1: number): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(w, h);
  if (u0 !== 0 || u1 !== 1) {
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i);
      uv.setX(i, u0 + u * (u1 - u0));
    }
    uv.needsUpdate = true;
  }
  return geo;
}

function addOverheadPendantLamp(
  parent: THREE.Group,
  x: number,
  yCeiling: number,
  z: number,
  brassMat: THREE.Material,
  bulbMat: THREE.Material,
): void {
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.52, 6), brassMat);
  stem.position.set(x, yCeiling - 0.26, z);
  parent.add(stem);

  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.26, 12, 1, true), brassMat);
  shade.position.set(x, yCeiling - 0.56, z);
  parent.add(shade);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bulbMat);
  bulb.position.set(x, yCeiling - 0.66, z);
  parent.add(bulb);
}

/**
 * Builds ONE coherent 3D display room across a storefront bay:
 *  - Layer 2: Trapezoidal hardwood display platforms matching each window pocket,
 *             warm plaster & dark oak wainscot side walls, cream ceiling, overhead
 *             brass display lamps, and rich category-specific 3D foreground merchandise.
 *  - Layer 3: ONE single continuous deep interior backdrop plane at z = -(cavityDepth - 0.35)
 *             spanning the ENTIRE bay width so left & right windows reveal left & right
 *             portions of one real 3D room (NEVER repeating the same photo!).
 */
export function buildStorefrontDisplayRoom(p: DisplayRoomParams): void {
  const {
    facade,
    buildingId,
    bLeft,
    bRight,
    bulkH,
    yTop,
    cavityDepth,
    recessD,
    frontZ,
    pockets,
    nightGlows,
    bayIndex = 0,
    bayCount = 1,
  } = p;

  const bayW = bRight - bLeft;
  const bx = (bLeft + bRight) / 2;
  const glassH = Math.max(2.2, yTop - bulkH - 0.14);
  const glassY = bulkH + 0.08 + glassH / 2;
  const yFloor = bulkH + 0.05;
  const yCeil = yTop - 0.14;
  const backdropZ = -(cavityDepth - 0.32); // ~ -6.08 ft behind facade front!
  const roomDepth = Math.abs(backdropZ - frontZ);

  const mats = getRoomMaterials(nightGlows);
  const entry = getStorefrontWindow(buildingId);
  const category = entry?.category ?? 'general';

  // 1) LAYER 3 — ONE continuous wide deep shop interior backdrop spanning the entire bay
  const u0 = bayCount > 1 ? bayIndex / bayCount : 0;
  const u1 = bayCount > 1 ? (bayIndex + 1) / bayCount : 1;
  const backdropGeo = makeSlicedPlaneGeometry(bayW - 0.12, glassH + 0.45, u0, u1);
  const backdrop = new THREE.Mesh(backdropGeo, getStorefrontInteriorMat(buildingId, nightGlows));
  backdrop.position.set(bx, glassY - 0.08, backdropZ);
  backdrop.userData.buildingId = buildingId;
  facade.add(backdrop);

  // Dark lower wainscot backing below bulkH behind backdrop so zero void ever shows
  const lowerBack = new THREE.Mesh(new THREE.PlaneGeometry(bayW - 0.12, bulkH + 0.2), mats.wainscot);
  lowerBack.position.set(bx, bulkH / 2, backdropZ + 0.02);
  facade.add(lowerBack);

  // 2) LAYER 2 — Warm plaster & wainscot outer side walls + ceiling enclosing the 3D display room
  const wainscotH = Math.min(2.1, glassH * 0.32);
  const upperWallH = Math.max(1.0, glassH - wainscotH + 0.25);

  for (const side of ['left', 'right'] as const) {
    const wx = side === 'left' ? bLeft + 0.07 : bRight - 0.07;
    const rotY = side === 'left' ? Math.PI / 2 : -Math.PI / 2;

    const wain = new THREE.Mesh(new THREE.PlaneGeometry(roomDepth, wainscotH), mats.wainscot);
    wain.position.set(wx, yFloor + wainscotH / 2, (frontZ + backdropZ) / 2);
    wain.rotation.y = rotY;
    facade.add(wain);

    const upper = new THREE.Mesh(new THREE.PlaneGeometry(roomDepth, upperWallH), mats.plaster);
    upper.position.set(wx, yFloor + wainscotH + upperWallH / 2, (frontZ + backdropZ) / 2);
    upper.rotation.y = rotY;
    facade.add(upper);

    // Dark oak chair-rail molding between wainscot & plaster
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, roomDepth), mats.wainscot);
    rail.position.set(wx + (side === 'left' ? 0.04 : -0.04), yFloor + wainscotH, (frontZ + backdropZ) / 2);
    facade.add(rail);
  }

  // Room ceiling spanning full bay behind frontZ
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.1, 0.12, roomDepth), mats.ceiling);
  ceil.position.set(bx, yCeil + 0.04, (frontZ + backdropZ) / 2);
  facade.add(ceil);

  // Rear continuous hardwood floor deck behind the vestibule doorway (-recessD .. backdropZ)
  const rearDepth = Math.max(0.4, Math.abs(backdropZ) - recessD + 0.12);
  const rearFloor = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.12, 0.14, rearDepth), mats.floor);
  rearFloor.position.set(bx, yFloor - 0.07, -recessD - rearDepth / 2 + 0.06);
  facade.add(rearFloor);

  // 3) Per-pocket trapezoidal hardwood display platform + brass pendant lamp + 3D merchandise!
  for (const pk of pockets) {
    const xMin = Math.min(pk.xOuter, pk.xFrontIn, pk.xBackIn);
    const xMax = Math.max(pk.xOuter, pk.xFrontIn, pk.xBackIn);
    const pocketW = xMax - xMin;
    if (pocketW < 1.0) continue;

    // Build exact trapezoidal 3D floor platform in XZ (Shape in XY rotated -PI/2 around X => shape.y maps to -z!)
    const shape = new THREE.Shape();
    if (pk.xOuter < pk.xFrontIn) {
      // Left pocket
      shape.moveTo(pk.xOuter + 0.04, -frontZ);
      shape.lineTo(pk.xFrontIn - 0.04, -frontZ);
      shape.lineTo(pk.xBackIn - 0.04, recessD);
      shape.lineTo(pk.xOuter + 0.04, recessD);
    } else {
      // Right pocket
      shape.moveTo(pk.xFrontIn + 0.04, -frontZ);
      shape.lineTo(pk.xOuter - 0.04, -frontZ);
      shape.lineTo(pk.xOuter - 0.04, recessD);
      shape.lineTo(pk.xBackIn + 0.04, recessD);
    }
    shape.closePath();

    const deckGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
    deckGeo.rotateX(-Math.PI / 2);
    const deck = new THREE.Mesh(deckGeo, mats.floor);
    deck.position.y = yFloor - 0.14;
    facade.add(deck);

    // Compute clean interior center for 3D foreground merchandise (midway between front glass and recess)
    const zMerch = Math.max(backdropZ + 1.8, frontZ - Math.min(2.15, recessD * 0.52));
    const t = Math.min(1, Math.max(0, (frontZ - zMerch) / Math.max(0.5, recessD + frontZ)));
    const xInnerAtZ = pk.xFrontIn + (pk.xBackIn - pk.xFrontIn) * t;
    const merchCx = (pk.xOuter + xInnerAtZ) / 2;
    const availW = Math.abs(xInnerAtZ - pk.xOuter);

    // Warm overhead brass display pendant lamp inside this pocket
    addOverheadPendantLamp(facade, merchCx, yCeil, zMerch + 0.35, mats.brass, mats.bulb);

    // Rich, category-specific 3D foreground merchandise!
    addWindowMerchandise(
      facade,
      category,
      buildingId,
      pk.sideSlot,
      merchCx,
      yFloor,
      zMerch,
      availW,
      yCeil,
      nightGlows,
    );
  }
}

// ============================================================================
// Helper for Non-Recessed / Formal Bank Bays & Corner Side-Return Windows
// ============================================================================

export function addFlatPhotographicWindow(
  parent: THREE.Group,
  buildingId: string,
  x: number,
  y: number,
  zFront: number,
  w: number,
  h: number,
  nightGlows: NightGlowEntry[],
  opts?: {
    isBank?: boolean;
    showLettering?: boolean;
    parallaxDepth?: number;
    uvRange?: readonly [number, number];
    sideSlot?: 'left' | 'right';
    with3DRoom?: boolean;
  },
): void {
  const depth = opts?.parallaxDepth ?? 0.36;
  const interiorMat = getStorefrontInteriorMat(buildingId, nightGlows);
  const [u0, u1] = opts?.uvRange ?? [0, 1];

  if (opts?.with3DRoom && depth >= 2.2) {
    // True deep 3D recessed showcase room (for First National Bank, Capitol Sweet Shop, Alley Newsstand)
    const mats = getRoomMaterials(nightGlows);
    const yFloor = y - h / 2;
    const yCeil = y + h / 2;

    // Floor, ceiling & side walls enclosing the recessed room
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, depth), mats.floor);
    floor.position.set(x, yFloor + 0.05, zFront - depth / 2);
    parent.add(floor);

    const ceil = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, depth), mats.ceiling);
    ceil.position.set(x, yCeil - 0.04, zFront - depth / 2);
    parent.add(ceil);

    for (const side of [-1, 1] as const) {
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(depth, h), mats.plaster);
      sw.position.set(x + side * (w / 2 - 0.05), y, zFront - depth / 2);
      sw.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
      parent.add(sw);
    }

    addOverheadPendantLamp(parent, x, yCeil - 0.08, zFront - depth * 0.36, mats.brass, mats.bulb);

    const entry = getStorefrontWindow(buildingId);
    addWindowMerchandise(
      parent,
      opts?.isBank ? 'bank' : (entry?.category ?? 'general'),
      buildingId,
      opts?.sideSlot ?? 'left',
      x,
      yFloor + 0.12,
      zFront - depth * 0.45,
      w,
      yCeil - 0.1,
      nightGlows,
    );
  }

  const photoGeo = makeSlicedPlaneGeometry(w, h, u0, u1);
  const photo = new THREE.Mesh(photoGeo, interiorMat);
  photo.position.set(x, y, zFront - depth);
  photo.userData.buildingId = buildingId;
  parent.add(photo);

  const glassMat = opts?.showLettering === false
    ? getReturnGlassMat()
    : getPaintedGlassMat(buildingId, opts?.isBank ?? false);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
  glass.position.set(x, y, zFront);
  glass.renderOrder = 3;
  glass.userData.buildingId = buildingId;
  parent.add(glass);
}
