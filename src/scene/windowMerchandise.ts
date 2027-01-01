import * as THREE from 'three';
import { assetUrl } from '../assetUrl';
import { downscaleTextureForMobile, IS_IOS, TIER_BUDGET } from './deviceProfile';
import type { NightGlowEntry } from './storefrontDressing';

// ============================================================================
// Layer 2 — Photorealistic Transparent 2D Cutout Parallax Merchandise
// Crisp alpha-matted 1925 studio merchandise PNGs placed ~1.8–2.2 ft behind
// the clear front plate glass and in front of the ~6 ft deep continuous shop
// interior backdrop — museum-grade 3-layer Cruis'n USA photographic parallax.
// ============================================================================

type CutoutKey =
  | 'drugstore'
  | 'victrola'
  | 'meat-market'
  | 'saddlery'
  | 'menswear'
  | 'ladies-dress'
  | 'furniture'
  | 'hardware'
  | 'bakery-cafe'
  | 'candy-sweet'
  | 'grocery-produce'
  | 'dry-goods'
  | 'woolworth'
  | 'shoes'
  | 'jewelry'
  | 'books-library'
  | 'barber'
  | 'bank';

interface CutoutSpec {
  file: string;
  /** Exact trimmed pixel aspect ratio (width / height) to prevent any stretching */
  aspect: number;
  /** Target fraction of display-room height */
  heightFrac: number;
  /** Optional small vertical lift above display deck (ft) */
  yLift?: number;
}

const CUTOUTS: Record<CutoutKey, CutoutSpec> = {
  'drugstore':       { file: 'cutouts/drugstore.png',       aspect: 311 / 448, heightFrac: 0.86 },
  'victrola':        { file: 'cutouts/victrola.png',        aspect: 448 / 375, heightFrac: 0.72 },
  'meat-market':     { file: 'cutouts/meat-market.png',     aspect: 446 / 448, heightFrac: 0.84 },
  'saddlery':        { file: 'cutouts/saddlery.png',        aspect: 448 / 352, heightFrac: 0.68 },
  'menswear':        { file: 'cutouts/menswear.png',        aspect: 448 / 426, heightFrac: 0.76 },
  'ladies-dress':    { file: 'cutouts/ladies-dress.png',    aspect: 435 / 448, heightFrac: 0.78 },
  'furniture':       { file: 'cutouts/furniture.png',       aspect: 448 / 371, heightFrac: 0.70 },
  'hardware':        { file: 'cutouts/hardware.png',        aspect: 448 / 305, heightFrac: 0.58 },
  'bakery-cafe':     { file: 'cutouts/bakery-cafe.png',     aspect: 448 / 291, heightFrac: 0.56 },
  'candy-sweet':     { file: 'cutouts/candy-sweet.png',     aspect: 448 / 270, heightFrac: 0.56 },
  'grocery-produce': { file: 'cutouts/grocery-produce.png', aspect: 448 / 284, heightFrac: 0.58 },
  'dry-goods':       { file: 'cutouts/dry-goods.png',       aspect: 448 / 283, heightFrac: 0.56 },
  'woolworth':       { file: 'cutouts/woolworth.png',       aspect: 448 / 334, heightFrac: 0.62 },
  'shoes':           { file: 'cutouts/shoes.png',           aspect: 448 / 327, heightFrac: 0.58 },
  'jewelry':         { file: 'cutouts/jewelry.png',         aspect: 448 / 396, heightFrac: 0.62 },
  'books-library':   { file: 'cutouts/books-library.png',   aspect: 448 / 241, heightFrac: 0.52 },
  'barber':          { file: 'cutouts/barber.png',          aspect: 448 / 225, heightFrac: 0.50 },
  'bank':            { file: 'cutouts/bank.png',            aspect: 448 / 256, heightFrac: 0.58 },
};

const texLoader = new THREE.TextureLoader();
const cutoutTexCache = new Map<CutoutKey, THREE.Texture>();
const cutoutMatCache = new Map<CutoutKey, THREE.MeshStandardMaterial>();

function getCutoutMaterial(
  key: CutoutKey,
  nightGlows: NightGlowEntry[],
): THREE.MeshStandardMaterial {
  let mat = cutoutMatCache.get(key);
  if (!mat) {
    let tex = cutoutTexCache.get(key);
    if (!tex) {
      tex = texLoader.load(assetUrl(CUTOUTS[key].file), (loaded) => {
        if (IS_IOS) downscaleTextureForMobile(loaded, TIER_BUDGET.cutoutTexDim);
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      cutoutTexCache.set(key, tex);
    }

    mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      color: new THREE.Color(0xffffff),
      emissive: new THREE.Color(0xfff1d6),
      emissiveIntensity: 0.52,
      roughness: 0.86,
      metalness: 0.0,
      transparent: true,
      alphaTest: 0.14,
      side: THREE.DoubleSide,
    });
    cutoutMatCache.set(key, mat);

    nightGlows.push({
      mat,
      dayIntensity: 0.52,
      nightIntensity: 0.96,
      nightColor: 0xffe4b8,
    });
  }
  return mat;
}

function hashId(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Selects the best photorealistic cutout for a storefront window bay, giving
 * flanking left/right windows complementary items or natural variation so no
 * two adjacent panes look like robotic clones.
 */
function pickCutoutForWindow(
  category: string,
  buildingId: string,
  sideSlot: 'left' | 'right',
  h: number,
): CutoutKey {
  const isRight = sideSlot === 'right';

  // Hero store override: Stegmeyer-Woolard Drug & Victrola (e1102)
  // Left window showcases the upright Victrola & Sept 1925 record; right window
  // showcases the glowing emerald & amber apothecary globes & Kodak cameras!
  if (buildingId === 'e1102') {
    return isRight ? 'drugstore' : 'victrola';
  }

  switch (category) {
    case 'drug':
      return 'drugstore';
    case 'victrola':
      return 'victrola';
    case 'meat_market':
      return 'meat-market';
    case 'saddlery':
      return 'saddlery';
    case 'furniture':
    case 'undertaking':
      return 'furniture';
    case 'clothing':
      return isRight ? (h % 2 === 0 ? 'menswear' : 'dry-goods') : 'menswear';
    case 'ladies':
      return isRight ? (h % 2 === 0 ? 'ladies-dress' : 'dry-goods') : 'ladies-dress';
    case 'hardware':
      return 'hardware';
    case 'cafe':
      return isRight ? (h % 2 === 0 ? 'bakery-cafe' : 'candy-sweet') : 'bakery-cafe';
    case 'candy':
      return 'candy-sweet';
    case 'grocery':
      return 'grocery-produce';
    case 'variety':
      return isRight ? (h % 2 === 0 ? 'woolworth' : 'dry-goods') : 'woolworth';
    case 'shoes':
      return 'shoes';
    case 'jewelry':
      return 'jewelry';
    case 'books':
      return 'books-library';
    case 'barber':
      return 'barber';
    case 'office':
      return isRight ? 'books-library' : (h % 2 === 0 ? 'books-library' : 'bank');
    case 'bank':
      return 'bank';
    case 'dry_goods':
    default:
      return isRight ? (h % 2 === 0 ? 'dry-goods' : 'woolworth') : 'dry-goods';
  }
}

/**
 * Adds a crisp, photorealistic transparent 2D cutout layer inside a recessed
 * storefront window pocket (~1.8–2.2 ft behind the front plate glass), resting
 * cleanly on the wooden display deck in front of the ~6 ft deep shop backdrop.
 */
// Foreground furnishings for the Hudson Hotel lobby and dining room.
const hotelMaterials = {
  wood: new THREE.MeshStandardMaterial({ color: 0x4b2b18, roughness: 0.48 }),
  leather: new THREE.MeshStandardMaterial({ color: 0x713d22, roughness: 0.62 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x3f3025, roughness: 0.65 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc69b4d, roughness: 0.32, metalness: 0.65 }),
  cloth: new THREE.MeshStandardMaterial({ color: 0xf0e6cf, roughness: 0.9 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x365e2e, roughness: 0.8, side: THREE.DoubleSide }),
  pot: new THREE.MeshStandardMaterial({ color: 0x8b4d30, roughness: 0.8 }),
  shade: new THREE.MeshStandardMaterial({
    color: 0xf3d6a0, emissive: new THREE.Color(0xffc77d), emissiveIntensity: 0.55, roughness: 0.7,
  }),
};

function addHotelFurnishings(
  parent: THREE.Group,
  buildingId: string,
  side: 'left' | 'right',
  cx: number,
  y: number,
  z: number,
  availW: number,
  nightGlows: NightGlowEntry[],
): void {
  const m = hotelMaterials;
  const g = new THREE.Group();
  g.name = buildingId === 'e1206' ? 'hudson-hotel-lobby-furnishing' : 'hudson-hotel-dining-furnishing';
  g.position.set(cx, y, z);
  const scale = Math.min(1, Math.max(0.5, (availW - 0.25) / 2.5));
  g.scale.setScalar(scale);

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, yy: number, zz: number): THREE.Mesh => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, yy, zz);
    mesh.userData.buildingId = buildingId;
    g.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, yy: number, zz: number) =>
    add(new THREE.BoxGeometry(w, h, d), mat, x, yy, zz);
  const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, x: number, yy: number, zz: number) =>
    add(new THREE.CylinderGeometry(rt, rb, h, 16), mat, x, yy, zz);

  const lamp = (x: number, base: number, zz: number): void => {
    cyl(0.22, 0.28, 0.12, m.brass, x, base + 0.06, zz);
    cyl(0.055, 0.08, 0.85, m.brass, x, base + 0.5, zz);
    cyl(0.27, 0.48, 0.58, m.shade, x, base + 1.12, zz);
  };

  if (buildingId === 'e1206' && side === 'left') {
    // Leather reading armchair and a small lamp table.
    box(1.55, 0.35, 1.35, m.leather, -0.28, 0.85, 0.1);
    box(1.48, 1.85, 0.32, m.leather, -0.28, 1.78, -0.48);
    box(0.3, 0.85, 1.4, m.leather, -1.03, 1.18, 0.08);
    box(0.3, 0.85, 1.4, m.leather, 0.47, 1.18, 0.08);
    for (const x of [-0.9, 0.35]) {
      for (const zz of [-0.43, 0.62]) box(0.13, 0.7, 0.13, m.wood, x, 0.35, zz);
    }
    cyl(0.43, 0.43, 0.1, m.wood, 0.82, 1.55, 0.55);
    cyl(0.08, 0.12, 1.5, m.wood, 0.82, 0.77, 0.55);
    lamp(0.82, 1.6, 0.55);
  } else if (buildingId === 'e1206') {
    // Traveler's steamer trunks beneath a potted lobby palm.
    const trunk = (w: number, h: number, d: number, base: number, x: number): void => {
      box(w, h, d, m.trunk, x, base + h / 2, 0.35);
      for (const sx of [-0.32, 0.32]) box(0.1, h + 0.04, d + 0.04, m.brass, x + sx * w, base + h / 2, 0.35);
      box(w + 0.03, 0.07, d + 0.05, m.wood, x, base + h * 0.68, 0.35);
      box(0.38, 0.12, 0.1, m.brass, x, base + h * 0.52, 0.35 + d / 2 + 0.04);
    };
    trunk(2.1, 0.85, 1.2, 0, 0);
    trunk(1.55, 0.62, 0.95, 0.85, -0.15);
    cyl(0.43, 0.3, 0.75, m.pot, 0.65, 0.38, -0.85);
    cyl(0.07, 0.12, 2.5, m.wood, 0.65, 1.85, -0.85);
    for (let i = 0; i < 9; i++) {
      const pivot = new THREE.Group();
      pivot.position.set(0.65, 2.9 + (i % 3) * 0.13, -0.85);
      pivot.rotation.y = (i / 9) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), m.leaf);
      leaf.scale.set(0.23, 0.06, 0.85);
      leaf.position.z = 0.65;
      leaf.rotation.x = i % 2 === 0 ? -0.28 : 0.3;
      leaf.userData.buildingId = buildingId;
      pivot.add(leaf);
      g.add(pivot);
    }
  } else {
    // White-clothed hotel dining table, place settings and a shaded lamp.
    cyl(1.08, 1.15, 0.09, m.cloth, 0, 2.35, 0);
    cyl(1.08, 1.2, 1.05, m.cloth, 0, 1.82, 0);
    cyl(0.13, 0.3, 1.4, m.wood, 0, 0.7, 0);
    for (const x of [-0.58, 0.58]) {
      cyl(0.34, 0.28, 0.045, m.cloth, x, 2.43, 0.42);
      cyl(0.1, 0.12, 0.38, m.brass, x, 2.6, -0.05);
    }
    lamp(0, 2.4, -0.35);
    // Dining chair beside the table.
    const chairX = side === 'left' ? -0.85 : 0.85;
    box(0.75, 0.1, 0.75, m.leather, chairX, 1.25, -0.95);
    box(0.75, 1.25, 0.1, m.wood, chairX, 1.9, -1.3);
    for (const x of [-0.3, 0.3]) {
      for (const zz of [-0.3, 0.3]) box(0.08, 1.25, 0.08, m.wood, chairX + x, 0.625, -0.95 + zz);
    }
  }

  if (!nightGlows.some((entry) => entry.mat === m.shade)) {
    nightGlows.push({ mat: m.shade, dayIntensity: 0.55, nightIntensity: 1.1, nightColor: 0xffc77d });
  }
  parent.add(g);
}

export function addWindowMerchandise(
  parent: THREE.Group,
  category: string,
  buildingId: string,
  sideSlot: 'left' | 'right',
  cx: number,
  yFloor: number,
  zCenter: number,
  availW: number,
  yCeiling: number,
  nightGlows: NightGlowEntry[],
): void {
  if (buildingId === 'e1206' || buildingId === 'e1207') {
    addHotelFurnishings(parent, buildingId, sideSlot, cx, yFloor, zCenter, availW, nightGlows);
    return;
  }

  const roomH = Math.max(2.0, yCeiling - yFloor);
  const h = hashId(buildingId);
  const isRight = sideSlot === 'right';
  const key = pickCutoutForWindow(category, buildingId, sideSlot, h);
  const spec = CUTOUTS[key];

  // Fit cutout gracefully inside the pocket width & room height while strictly
  // preserving its exact PNG aspect ratio (zero stretching or clipping!)
  const maxW = Math.min(Math.max(1.6, availW * 0.88), 6.4);
  const maxH = roomH * spec.heightFrac;

  let planeH = Math.min(maxH, maxW / spec.aspect);
  let planeW = planeH * spec.aspect;
  if (planeW > maxW) {
    planeW = maxW;
    planeH = planeW / spec.aspect;
  }

  // Subtle natural variation across flanking panes & neighboring bays
  const scaleJitter = isRight ? 0.94 + ((h % 7) * 0.01) : 0.98 + (((h >> 3) % 5) * 0.008);
  planeW *= scaleJitter;
  planeH *= scaleJitter;

  // Mirror horizontally on alternating right panes so matching shop windows
  // feel hand-arranged instead of identical clones (skip text-bearing woolworth/victrola!)
  const allowMirror = key !== 'woolworth' && key !== 'victrola' && key !== 'grocery-produce';
  const mirrorX = allowMirror && (isRight ? (h % 3 !== 0) : (h % 4 === 1));

  // Subtle X & Z parallax offset (keeps cutout cleanly ~1.8–2.3 ft behind glass)
  const xOffset = (isRight ? 0.12 : -0.12) * Math.min(1, availW / 5.5);
  const zOffset = isRight ? -0.16 : 0.12;

  const mat = getCutoutMaterial(key, nightGlows);
  const geo = new THREE.PlaneGeometry(planeW, planeH);
  const mesh = new THREE.Mesh(geo, mat);

  mesh.position.set(
    cx + xOffset,
    yFloor + planeH / 2 + (spec.yLift ?? 0.02),
    zCenter + zOffset,
  );
  if (mirrorX) {
    mesh.scale.x = -1;
  }

  // Render after opaque room/backdrop and before Layer 1 front plate glass (renderOrder 3)
  mesh.renderOrder = 1;
  mesh.userData.buildingId = buildingId;
  parent.add(mesh);
}
