import * as THREE from 'three';
import { assetUrl } from '../assetUrl';
import { getStorefrontWindow } from '../data/windowManifest';
import type { StoreTheme } from './textures';
import type { NightGlowEntry } from './storefrontDressing';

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
  const tex = texLoader.load(assetUrl('ads/' + filename));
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
let cachedBoxWallMat: THREE.MeshStandardMaterial | null = null;
let cachedBoxFloorMat: THREE.MeshStandardMaterial | null = null;
let cachedCoveMat: THREE.MeshStandardMaterial | null = null;
let cachedPrismTransomTex: THREE.CanvasTexture | null = null;

export function getStorefrontWindowTexture(buildingId: string): THREE.Texture | null {
  const entry = getStorefrontWindow(buildingId);
  if (!entry) return null;
  let tex = windowTexCache.get(buildingId);
  if (!tex) {
    tex = texLoader.load(assetUrl(entry.image));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    windowTexCache.set(buildingId, tex);
  }
  return tex;
}

export function getStorefrontInteriorMat(
  buildingId: string,
  nightGlows: NightGlowEntry[],
): THREE.MeshStandardMaterial {
  let mat = windowInteriorMatCache.get(buildingId);
  if (!mat) {
    const tex = getStorefrontWindowTexture(buildingId);
    mat = new THREE.MeshStandardMaterial({
      ...(tex ? { map: tex, emissiveMap: tex } : {}),
      color: tex ? 0xffffff : 0x3b2c20,
      emissive: new THREE.Color(0xfff1dc),
      emissiveIntensity: 0.38,
      roughness: 0.72,
      metalness: 0.02,
    });
    windowInteriorMatCache.set(buildingId, mat);
    nightGlows.push({
      mat,
      dayIntensity: 0.38,
      nightIntensity: 0.94,
      nightColor: 0xffd088,
    });
  }
  return mat;
}

function getBoxWallMat(): THREE.MeshStandardMaterial {
  if (!cachedBoxWallMat) {
    cachedBoxWallMat = new THREE.MeshStandardMaterial({ color: 0x261a12, roughness: 0.85 });
  }
  return cachedBoxWallMat;
}

function getBoxFloorMat(): THREE.MeshStandardMaterial {
  if (!cachedBoxFloorMat) {
    cachedBoxFloorMat = new THREE.MeshStandardMaterial({ color: 0x3c2718, roughness: 0.68 });
  }
  return cachedBoxFloorMat;
}

function getCoveLightMat(nightGlows: NightGlowEntry[]): THREE.MeshStandardMaterial {
  if (!cachedCoveMat) {
    cachedCoveMat = new THREE.MeshStandardMaterial({
      color: 0xfff0d0,
      emissive: new THREE.Color(0xffdfa6),
      emissiveIntensity: 0.32,
      roughness: 0.4,
    });
    nightGlows.push({
      mat: cachedCoveMat,
      dayIntensity: 0.32,
      nightIntensity: 1.45,
      nightColor: 0xffc66e,
    });
  }
  return cachedCoveMat;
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

  // Fine prism glass tiles (Luxfer squares + bevel highlight)
  const tile = 16;
  for (let y = 0; y < 128; y += tile) {
    for (let x = 0; x < 256; x += tile) {
      ctx.fillStyle = (x / tile + y / tile) % 2 === 0 ? 'rgba(255,248,230,0.12)' : 'rgba(25,32,38,0.12)';
      ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
      ctx.strokeStyle = 'rgba(230, 238, 240, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, tile - 1, tile - 1);
      // subtle internal prism ridge
      ctx.strokeStyle = 'rgba(255, 250, 235, 0.16)';
      ctx.beginPath();
      ctx.moveTo(x + 2, y + tile / 2);
      ctx.lineTo(x + tile - 2, y + tile / 2);
      ctx.stroke();
    }
  }
  // Subtle copper/lead border band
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
// Arched Gold-and-Cream Painted Plate-Glass Lettering (True 3D Parallax!)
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

  // Compress arc angle gently if text is long so it stays within window margins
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

    // 1) Crisp dark drop shadow for legibility against bright interior merchandise
    ctx.fillStyle = 'rgba(14, 9, 4, 0.88)';
    ctx.fillText(chars[i], 3.5, 4);

    // 2) Thin dark sepia-black painted outline (authentic reverse-glass sign painting)
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1a1108';
    ctx.lineWidth = Math.max(4.5, fontSize * 0.12);
    ctx.strokeText(chars[i], 0, 0);

    // 3) Warm 1925 gold-leaf & cream gradient fill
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
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 480;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 640, 480);

  // Subtle plate-glass reflection tint + diagonal soft specular sheen
  const sheen = ctx.createLinearGradient(0, 0, 640, 480);
  sheen.addColorStop(0, 'rgba(225, 238, 248, 0.14)');
  sheen.addColorStop(0.32, 'rgba(255, 255, 255, 0.04)');
  sheen.addColorStop(0.44, 'rgba(235, 246, 255, 0.13)');
  sheen.addColorStop(0.56, 'rgba(255, 255, 255, 0.02)');
  sheen.addColorStop(1, 'rgba(210, 224, 236, 0.09)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 640, 480);

  // Fine reverse-glass gold-leaf pinstripe frame border with decorative corner notches
  ctx.strokeStyle = 'rgba(236, 198, 112, 0.62)';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, 608, 448);
  ctx.strokeStyle = 'rgba(24, 16, 8, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, 600, 440);

  if (entry) {
    // 1) Arched serif shop name across upper third of plate glass
    const topLine = entry.glassTopLine.toUpperCase();
    const baseSize = topLine.length > 22 ? 34 : topLine.length > 16 ? 40 : topLine.length > 12 ? 46 : 52;
    drawArchedText(ctx, topLine, 320, isBank ? 560 : 515, isBank ? 460 : 420, baseSize, 1.18);

    // 2) Subtle decorative gold center diamond/flourish under the arch
    ctx.save();
    ctx.fillStyle = 'rgba(244, 212, 130, 0.85)';
    ctx.strokeStyle = '#1a1108';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(320, 134);
    ctx.lineTo(329, 141);
    ctx.lineTo(320, 148);
    ctx.lineTo(311, 141);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3) Horizontal gold-and-cream tagline along bottom edge of plate glass
    const botLine = entry.glassBottomLine.toUpperCase();
    ctx.save();
    // Thin dark backing strip with very low opacity just for crisp contrast on busy windows
    const barGrad = ctx.createLinearGradient(0, 405, 0, 464);
    barGrad.addColorStop(0, 'rgba(18, 12, 6, 0.0)');
    barGrad.addColorStop(0.45, 'rgba(18, 12, 6, 0.42)');
    barGrad.addColorStop(1, 'rgba(18, 12, 6, 0.56)');
    ctx.fillStyle = barGrad;
    ctx.fillRect(18, 405, 604, 58);

    // Thin gold rule above bottom tagline
    ctx.strokeStyle = 'rgba(240, 204, 118, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(46, 415);
    ctx.lineTo(594, 415);
    ctx.stroke();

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
    roughness: 0.14,
    metalness: 0.12,
  });
  paintedGlassMatCache.set(key, mat);
  return mat;
}

function getReturnGlassMat(): THREE.MeshStandardMaterial {
  if (cachedReturnGlassMat) return cachedReturnGlassMat;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  const sheen = ctx.createLinearGradient(0, 0, 256, 256);
  sheen.addColorStop(0, 'rgba(220, 236, 246, 0.15)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.04)');
  sheen.addColorStop(1, 'rgba(210, 224, 236, 0.10)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(236, 198, 112, 0.48)';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 232, 232);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cachedReturnGlassMat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    roughness: 0.14,
    metalness: 0.12,
  });
  return cachedReturnGlassMat;
}

// ============================================================================
// Recessed 3D Shadowbox Display Builder (Full-Color Interior + Parallax Glass)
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
    yTop,
    isFront,
    buildingId,
    nightGlows,
    insetLeft = 0,
    insetRight = 0,
    isBank = false,
  } = p;

  const glassY = bulkH + 0.08 + glassH / 2;
  const interiorMat = getStorefrontInteriorMat(buildingId, nightGlows);
  const boxWallMat = getBoxWallMat();
  const boxFloorMat = getBoxFloorMat();
  const coveMat = getCoveLightMat(nightGlows);

  if (isFront && len >= 2.0) {
    // True 3D recessed shadowbox room (2.35 ft behind front plate glass for authentic 3D parallax!)
    const boxD = 2.35;
    const xL = -len / 2 + 0.12 + insetLeft;
    const xR = len / 2 - 0.12 - insetRight;
    const boxW = Math.max(1.4, xR - xL);
    const boxCx = (xL + xR) / 2;
    const yFloor = bulkH + 0.09;

    // Display floor deck
    const floor = new THREE.Mesh(new THREE.BoxGeometry(boxW, 0.1, boxD), boxFloorMat);
    floor.position.set(boxCx, yFloor - 0.03, -0.06 - boxD / 2);
    seg.add(floor);

    // Dark side walls & ceiling enclosing the recessed shadowbox
    for (const sx of [xL, xR]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.1, glassH, boxD), boxWallMat);
      sw.position.set(sx, glassY, -0.06 - boxD / 2);
      seg.add(sw);
    }
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(boxW, 0.12, boxD), boxWallMat);
    ceil.position.set(boxCx, yTop - 0.14, -0.06 - boxD / 2);
    seg.add(ceil);

    // Warm overhead showcase cove light bar
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.8, boxW - 0.5), 0.12, 0.22), coveMat);
    lightBar.position.set(boxCx, yTop - 0.24, -0.45);
    seg.add(lightBar);

    // Full-bleed photographic 1925 interior recessed 1.85 ft behind front plate glass!
    const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(boxW - 0.06, glassH - 0.08), interiorMat);
    photoPlane.position.set(boxCx, glassY, -1.92);
    photoPlane.userData.buildingId = buildingId;
    seg.add(photoPlane);

    // Front plate-glass pane with arched gold-and-cream lettering (real 3D parallax!)
    const glassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.max(0.5, len - 0.22), Math.max(0.5, glassH - 0.16)),
      getPaintedGlassMat(buildingId, isBank),
    );
    glassPane.position.set(0, glassY, -0.04);
    glassPane.renderOrder = 2;
    glassPane.userData.buildingId = buildingId;
    seg.add(glassPane);
  } else {
    // Vestibule side-return display window: recessed photographic interior behind gold-pinstriped glass
    const photoBack = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(0.5, len - 0.16), Math.max(0.5, glassH - 0.12)), interiorMat);
    photoBack.position.set(0, glassY, -0.32);
    photoBack.userData.buildingId = buildingId;
    seg.add(photoBack);

    const glassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.max(0.5, len - 0.2), Math.max(0.5, glassH - 0.16)),
      getReturnGlassMat(),
    );
    glassPane.position.set(0, glassY, -0.04);
    glassPane.renderOrder = 2;
    glassPane.userData.buildingId = buildingId;
    seg.add(glassPane);
  }
}

/**
 * Helper for non-recessed or formal bank bays (First National Bank, Capitol Shops, Ward Alley shops,
 * and corner side-return storefront windows) so they also get full-color 1925 interiors + arched painted glass!
 */
export function addFlatPhotographicWindow(
  parent: THREE.Group,
  buildingId: string,
  x: number,
  y: number,
  zFront: number,
  w: number,
  h: number,
  nightGlows: NightGlowEntry[],
  opts?: { isBank?: boolean; showLettering?: boolean; parallaxDepth?: number },
): void {
  const depth = opts?.parallaxDepth ?? 0.32;
  const interiorMat = getStorefrontInteriorMat(buildingId, nightGlows);

  const photo = new THREE.Mesh(new THREE.PlaneGeometry(w, h), interiorMat);
  photo.position.set(x, y, zFront - depth);
  photo.userData.buildingId = buildingId;
  parent.add(photo);

  const glassMat = opts?.showLettering === false
    ? getReturnGlassMat()
    : getPaintedGlassMat(buildingId, opts?.isBank ?? false);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
  glass.position.set(x, y, zFront);
  glass.renderOrder = 2;
  glass.userData.buildingId = buildingId;
  parent.add(glass);
}
