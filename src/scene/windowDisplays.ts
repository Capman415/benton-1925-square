import * as THREE from 'three';
import { assetUrl } from '../assetUrl';
import type { StoreTheme } from './textures';
import type { NightGlowEntry } from './storefrontDressing';

/** Exact width/height aspect ratios for all 41 staged 1920-1925 public-domain ads & posters. */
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

export type DisplayPropKind =
  | 'drug'
  | 'victrola'
  | 'clothing'
  | 'ladies'
  | 'shoes'
  | 'hardware'
  | 'saddlery'
  | 'jewelry'
  | 'grocery'
  | 'variety'
  | 'books'
  | 'furniture'
  | 'barber'
  | 'cafe'
  | 'bank';

export interface BuildingDisplayPlan {
  /** Primary ad shown in left/main showcase window. */
  primaryAd: string;
  /** Secondary ad shown in right/companion showcase window or counter card. */
  secondaryAd: string;
  /** Optional third accent ad for wide multi-bay stores or side returns. */
  accentAd?: string;
  /** Trade-matched 3D merchandise arrangement. */
  propKind: DisplayPropKind;
  /** Interior shadowbox finish: warm cream plaster, rich walnut wood, or pale sage. */
  backdropStyle: 'cream' | 'walnut' | 'sage';
  /** Display floor covering color. */
  floorColor: number;
}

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

const adPosterMatCache = new Map<string, THREE.MeshStandardMaterial>();
function getAdPosterMat(filename: string, nightGlows: NightGlowEntry[]): THREE.MeshStandardMaterial {
  let mat = adPosterMatCache.get(filename);
  if (!mat) {
    const adTex = getAdTexture(filename);
    mat = new THREE.MeshStandardMaterial({
      map: adTex,
      emissiveMap: adTex,
      roughness: 0.44,
      metalness: 0.02,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    adPosterMatCache.set(filename, mat);
  }
  // Safe to register — setBuildingNight applies the same tod across all buildings
  nightGlows.push({
    mat,
    dayIntensity: 0,
    nightIntensity: 0.62,
    nightColor: 0xffe6ba,
  });
  return mat;
}

// Shared lightweight showcase materials
let sharedGlassMat: THREE.MeshStandardMaterial | null = null;
export function getShowcaseGlassMat(): THREE.MeshStandardMaterial {
  if (!sharedGlassMat) {
    sharedGlassMat = new THREE.MeshStandardMaterial({
      color: 0xd4e5f0,
      transparent: true,
      opacity: 0.16,
      roughness: 0.06,
      metalness: 0.38,
      depthWrite: false,
    });
  }
  return sharedGlassMat;
}

const backdropMatCache = new Map<string, THREE.MeshStandardMaterial>();
function getBackdropMat(style: 'cream' | 'walnut' | 'sage', nightGlows: NightGlowEntry[]): THREE.MeshStandardMaterial {
  let mat = backdropMatCache.get(style);
  if (!mat) {
    const color = style === 'cream' ? 0xd9ccb0 : style === 'sage' ? 0x9aa392 : 0x563926;
    mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.84,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    backdropMatCache.set(style, mat);
  }
  nightGlows.push({
    mat,
    dayIntensity: 0.05,
    nightIntensity: style === 'walnut' ? 0.58 : 0.72,
    nightColor: style === 'walnut' ? 0x9e6328 : 0xffd28a,
  });
  return mat;
}

let sharedCoveMat: THREE.MeshStandardMaterial | null = null;
function getCoveLightMat(nightGlows: NightGlowEntry[]): THREE.MeshStandardMaterial {
  if (!sharedCoveMat) {
    sharedCoveMat = new THREE.MeshStandardMaterial({
      color: 0xfff2cc,
      roughness: 0.25,
      emissive: new THREE.Color(0xffe19c),
      emissiveIntensity: 0.22,
    });
  }
  nightGlows.push({
    mat: sharedCoveMat,
    dayIntensity: 0.22,
    nightIntensity: 1.65,
    nightColor: 0xffd98a,
  });
  return sharedCoveMat;
}

const floorMatCache = new Map<number, THREE.MeshStandardMaterial>();
function getFloorMat(color: number, nightGlows: NightGlowEntry[]): THREE.MeshStandardMaterial {
  let mat = floorMatCache.get(color);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.72,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    floorMatCache.set(color, mat);
  }
  nightGlows.push({
    mat,
    dayIntensity: 0.02,
    nightIntensity: 0.34,
    nightColor: 0xffcf82,
  });
  return mat;
}

const propMatCache = new Map<string, THREE.MeshStandardMaterial>();
function propMat(color: number, roughness = 0.6, metalness = 0.05): THREE.MeshStandardMaterial {
  const key = `${color}-${roughness}-${metalness}`;
  let m = propMatCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    propMatCache.set(key, m);
  }
  return m;
}

/**
 * Individualized per-building 1920-1925 window display plans following SOURCES.md.
 * No two neighboring storefronts share the same primary ad or window arrangement.
 */
const BUILDING_PLANS: Record<string, BuildingDisplayPlan> = {
  // ---- NORTH SIDE (W -> E) ----
  n307: {
    primaryAd: 'grocery-wheatsworth-crackers-1925.jpg',
    secondaryAd: 'grocery-campbells-soup-1923.jpg',
    propKind: 'grocery',
    backdropStyle: 'cream',
    floorColor: 0x6a492e,
  },
  n305: {
    primaryAd: 'barber-gillette-1922.jpg',
    secondaryAd: 'cigar-luckystrike-1925.jpg',
    propKind: 'barber',
    backdropStyle: 'walnut',
    floorColor: 0x4e3524,
  },
  n303: {
    primaryAd: 'furniture-pennhouse-1920.jpg',
    secondaryAd: 'grocery-maxwell-house-1921.jpg',
    propKind: 'cafe',
    backdropStyle: 'cream',
    floorColor: 0x5c3e28,
  },
  n302: {
    primaryAd: 'variety-adams-gum-1920.jpg',
    secondaryAd: 'cocacola-1923.jpg',
    propKind: 'variety',
    backdropStyle: 'sage',
    floorColor: 0x6e4b30,
  },
  n301: {
    primaryAd: 'furniture-torrington-vacuum-1920.jpg',
    secondaryAd: 'jewelry-valentine-optician-1920.jpg',
    propKind: 'bank',
    backdropStyle: 'walnut',
    floorColor: 0x4a3120,
  },
  n203: {
    primaryAd: 'hats-lundquist-lilly-1920.jpg',
    secondaryAd: 'clothing-society-brand-1924.jpg',
    propKind: 'clothing',
    backdropStyle: 'walnut',
    floorColor: 0x543824,
  },
  n202: {
    primaryAd: 'hardware-disston-saws-1920.jpg',
    secondaryAd: 'hardware-marbles-tools-1925.jpg',
    propKind: 'hardware',
    backdropStyle: 'cream',
    floorColor: 0x60442d,
  },
  n201: {
    primaryAd: 'cocacola-1922-bignickel.jpg',
    secondaryAd: 'variety-blackjack-gum-1925.jpg',
    propKind: 'cafe',
    backdropStyle: 'cream',
    floorColor: 0x5a3d27,
  },
  n101: {
    primaryAd: 'drugstore-forhans-1925.jpg',
    secondaryAd: 'cocacola-1923-sodajerk.jpg',
    propKind: 'drug',
    backdropStyle: 'sage',
    floorColor: 0x4d3523,
  },
  n105: {
    primaryAd: 'grocery-campbells-soup-1925.jpg',
    secondaryAd: 'grocery-kelloggs-allbran-1925.jpg',
    propKind: 'grocery',
    backdropStyle: 'cream',
    floorColor: 0x66462b,
  },
  n107: {
    primaryAd: 'music-troxells-pathe-1920.jpg',
    secondaryAd: 'victrola-1923-bands.jpg',
    propKind: 'victrola',
    backdropStyle: 'walnut',
    floorColor: 0x4a2f1e,
  },

  // ---- WEST SIDE (N -> S) ----
  w501: {
    primaryAd: 'furniture-pennhouse-1920.jpg',
    secondaryAd: 'furniture-torrington-vacuum-1920.jpg',
    propKind: 'furniture',
    backdropStyle: 'cream',
    floorColor: 0x5e4028,
  },
  w502: {
    primaryAd: 'clothing-arrow-collar-1920.jpg',
    secondaryAd: 'hats-lundquist-lilly-1920.jpg',
    propKind: 'bank',
    backdropStyle: 'walnut',
    floorColor: 0x3e2a1d,
  },
  w503: {
    primaryAd: 'fashion-murray-milady-1920.jpg',
    secondaryAd: 'hats-lundquist-lilly-1920.jpg',
    propKind: 'ladies',
    backdropStyle: 'cream',
    floorColor: 0x8a745a,
  },
  w504: {
    primaryAd: 'variety-benesch-toys-1922.jpg',
    secondaryAd: 'variety-blackjack-gum-1925.jpg',
    accentAd: 'variety-adams-gum-1920.jpg',
    propKind: 'variety',
    backdropStyle: 'cream',
    floorColor: 0x742824,
  },
  w505: {
    primaryAd: 'music-troxells-pathe-1920.jpg',
    secondaryAd: 'variety-adams-gum-1920.jpg',
    propKind: 'books',
    backdropStyle: 'walnut',
    floorColor: 0x523722,
  },
  w506: {
    primaryAd: 'cocacola-1924-policeman.jpg',
    secondaryAd: 'cigar-luckystrike-1925.jpg',
    propKind: 'cafe',
    backdropStyle: 'sage',
    floorColor: 0x5c3e26,
  },
  w601: {
    primaryAd: 'cocacola-1922-bignickel.jpg',
    secondaryAd: 'victrola-1923-bands.jpg',
    accentAd: 'drugstore-forhans-1925.jpg',
    propKind: 'drug',
    backdropStyle: 'cream',
    floorColor: 0x503623,
  },
  w603: {
    primaryAd: 'grocery-maxwell-house-1921.jpg',
    secondaryAd: 'grocery-campbells-soup-1923.jpg',
    propKind: 'grocery',
    backdropStyle: 'sage',
    floorColor: 0x62442c,
  },
  w605: {
    primaryAd: 'shoes-cantilever-1923.jpg',
    secondaryAd: 'clothing-snellenburg-boys-1920.jpg',
    propKind: 'shoes',
    backdropStyle: 'walnut',
    floorColor: 0x5a3e28,
  },
  w606: {
    primaryAd: 'hardware-klein-tools-1921.jpg',
    secondaryAd: 'grocery-wheatsworth-crackers-1925.jpg',
    propKind: 'hardware',
    backdropStyle: 'cream',
    floorColor: 0x61442c,
  },

  // ---- EAST SIDE (N -> S) ----
  e1207: {
    primaryAd: 'grocery-maxwell-house-1921.jpg',
    secondaryAd: 'barber-gillette-1922.jpg',
    propKind: 'cafe',
    backdropStyle: 'walnut',
    floorColor: 0x4d3422,
  },
  e1206: {
    primaryAd: 'cigar-luckystrike-1925.jpg',
    secondaryAd: 'cocacola-1923.jpg',
    propKind: 'barber',
    backdropStyle: 'cream',
    floorColor: 0x5a3d27,
  },
  e1205: {
    primaryAd: 'shoes-endicott-johnson-1923.jpg',
    secondaryAd: 'shoes-cantilever-1923.jpg',
    propKind: 'shoes',
    backdropStyle: 'cream',
    floorColor: 0x6a4b30,
  },
  e1204: {
    primaryAd: 'variety-blackjack-gum-1925.jpg',
    secondaryAd: 'cocacola-1923-sodajerk.jpg',
    propKind: 'variety',
    backdropStyle: 'sage',
    floorColor: 0x7a5436,
  },
  e1203: {
    primaryAd: 'jewelry-hamilton-watch-1921.jpg',
    secondaryAd: 'jewelry-valentine-optician-1920.jpg',
    propKind: 'jewelry',
    backdropStyle: 'walnut',
    floorColor: 0x262030,
  },
  e1201: {
    primaryAd: 'clothing-society-brand-1924.jpg',
    secondaryAd: 'clothing-arrow-collar-1920.jpg',
    propKind: 'clothing',
    backdropStyle: 'cream',
    floorColor: 0x5a3f28,
  },
  e1106: {
    primaryAd: 'jewelry-hamilton-watch-1921.jpg',
    secondaryAd: 'furniture-pennhouse-1920.jpg',
    propKind: 'bank',
    backdropStyle: 'walnut',
    floorColor: 0x463020,
  },
  e1105: {
    primaryAd: 'grocery-campbells-soup-1925.jpg',
    secondaryAd: 'grocery-maxwell-house-1921.jpg',
    propKind: 'grocery',
    backdropStyle: 'cream',
    floorColor: 0x68482d,
  },
  e1104: {
    primaryAd: 'fashion-murray-milady-1920.jpg',
    secondaryAd: 'variety-benesch-toys-1922.jpg',
    propKind: 'ladies',
    backdropStyle: 'sage',
    floorColor: 0x7e6850,
  },
  e1103: {
    primaryAd: 'jewelry-valentine-optician-1920.jpg',
    secondaryAd: 'clothing-arrow-collar-1920.jpg',
    propKind: 'bank',
    backdropStyle: 'walnut',
    floorColor: 0x452f1e,
  },
  e1102: {
    primaryAd: 'victrola-1923.jpg',
    secondaryAd: 'cocacola-1924-policeman.jpg',
    propKind: 'victrola',
    backdropStyle: 'walnut',
    floorColor: 0x4c2f1d,
  },
  e1101: {
    primaryAd: 'hardware-klein-tools-1921.jpg',
    secondaryAd: 'furniture-torrington-vacuum-1920.jpg',
    propKind: 'hardware',
    backdropStyle: 'cream',
    floorColor: 0x5d4129,
  },

  // ---- SOUTH SIDE (W -> E) ----
  s801: {
    primaryAd: 'clothing-snellenburg-boys-1920.jpg',
    secondaryAd: 'shoes-cantilever-1923.jpg',
    propKind: 'clothing',
    backdropStyle: 'cream',
    floorColor: 0x5a3e28,
  },
  s802: {
    primaryAd: 'saddlery-harpham-1921.jpg',
    secondaryAd: 'saddlery-harness-1920.jpg',
    propKind: 'saddlery',
    backdropStyle: 'walnut',
    floorColor: 0x523620,
  },
  s803: {
    primaryAd: 'saddlery-harness-1920.jpg',
    secondaryAd: 'hardware-marbles-tools-1925.jpg',
    propKind: 'saddlery',
    backdropStyle: 'cream',
    floorColor: 0x5b3c24,
  },
  s804: {
    primaryAd: 'saddlery-harpham-1921.jpg',
    secondaryAd: 'shoes-endicott-johnson-1923.jpg',
    propKind: 'saddlery',
    backdropStyle: 'walnut',
    floorColor: 0x4f341f,
  },
  s806: {
    primaryAd: 'hardware-disston-saws-1920.jpg',
    secondaryAd: 'saddlery-harness-1920.jpg',
    propKind: 'hardware',
    backdropStyle: 'sage',
    floorColor: 0x593d26,
  },
  s807: {
    primaryAd: 'jewelry-valentine-optician-1920.jpg',
    secondaryAd: 'jewelry-hamilton-watch-1921.jpg',
    propKind: 'jewelry',
    backdropStyle: 'walnut',
    floorColor: 0x24202c,
  },
  s901: {
    primaryAd: 'clothing-arrow-collar-1920.jpg',
    secondaryAd: 'clothing-society-brand-1924.jpg',
    propKind: 'clothing',
    backdropStyle: 'walnut',
    floorColor: 0x543824,
  },
  s902: {
    primaryAd: 'grocery-kelloggs-allbran-1925.jpg',
    secondaryAd: 'music-troxells-pathe-1920.jpg',
    accentAd: 'grocery-campbells-soup-1923.jpg',
    propKind: 'books',
    backdropStyle: 'cream',
    floorColor: 0x5c3e26,
  },
  s904: {
    primaryAd: 'variety-adams-gum-1920.jpg',
    secondaryAd: 'variety-benesch-toys-1922.jpg',
    propKind: 'variety',
    backdropStyle: 'cream',
    floorColor: 0x723228,
  },
  s905: {
    primaryAd: 'cocacola-1925-sundblom.jpg',
    secondaryAd: 'barber-gillette-1922.jpg',
    accentAd: 'drugstore-forhans-1925.jpg',
    propKind: 'drug',
    backdropStyle: 'sage',
    floorColor: 0x4b3322,
  },

  // ---- CAPITOL SHOPS ----
  'cap-shops': {
    primaryAd: 'theatre-benhur-1925.jpg',
    secondaryAd: 'theatre-phantom-1925-alt.jpg',
    propKind: 'cafe',
    backdropStyle: 'walnut',
    floorColor: 0x523622,
  },
  'cap-west': {
    primaryAd: 'theatre-freshman-1925.jpg',
    secondaryAd: 'cocacola-1923.jpg',
    propKind: 'variety',
    backdropStyle: 'cream',
    floorColor: 0x5c3e26,
  },
};

export function getBuildingDisplayPlan(buildingId: string, theme: StoreTheme): BuildingDisplayPlan {
  if (BUILDING_PLANS[buildingId]) return BUILDING_PLANS[buildingId];
  // Fallback matched to theme
  switch (theme) {
    case 'drug':
      return { primaryAd: 'cocacola-1923.jpg', secondaryAd: 'drugstore-forhans-1925.jpg', propKind: 'drug', backdropStyle: 'sage', floorColor: 0x523724 };
    case 'victrola':
      return { primaryAd: 'victrola-1923.jpg', secondaryAd: 'music-troxells-pathe-1920.jpg', propKind: 'victrola', backdropStyle: 'walnut', floorColor: 0x4a2f1e };
    case 'hardware':
      return { primaryAd: 'hardware-disston-saws-1920.jpg', secondaryAd: 'hardware-klein-tools-1921.jpg', propKind: 'hardware', backdropStyle: 'cream', floorColor: 0x5d4129 };
    case 'saddlery':
      return { primaryAd: 'saddlery-harpham-1921.jpg', secondaryAd: 'saddlery-harness-1920.jpg', propKind: 'saddlery', backdropStyle: 'walnut', floorColor: 0x523620 };
    case 'jeweler':
      return { primaryAd: 'jewelry-hamilton-watch-1921.jpg', secondaryAd: 'jewelry-valentine-optician-1920.jpg', propKind: 'jewelry', backdropStyle: 'walnut', floorColor: 0x262030 };
    case 'clothing':
      return { primaryAd: 'clothing-society-brand-1924.jpg', secondaryAd: 'hats-lundquist-lilly-1920.jpg', propKind: 'clothing', backdropStyle: 'cream', floorColor: 0x5a3e28 };
    case 'shoes':
      return { primaryAd: 'shoes-cantilever-1923.jpg', secondaryAd: 'shoes-endicott-johnson-1923.jpg', propKind: 'shoes', backdropStyle: 'cream', floorColor: 0x6a4b30 };
    case 'woolworth':
    case 'candy':
      return { primaryAd: 'variety-benesch-toys-1922.jpg', secondaryAd: 'variety-blackjack-gum-1925.jpg', propKind: 'variety', backdropStyle: 'cream', floorColor: 0x723228 };
    case 'books':
      return { primaryAd: 'music-troxells-pathe-1920.jpg', secondaryAd: 'variety-adams-gum-1920.jpg', propKind: 'books', backdropStyle: 'walnut', floorColor: 0x523722 };
    default:
      return { primaryAd: 'grocery-campbells-soup-1925.jpg', secondaryAd: 'cocacola-1923.jpg', propKind: 'grocery', backdropStyle: 'cream', floorColor: 0x5e4028 };
  }
}

/**
 * Builds a framed 1920-1925 vintage print ad with exact aspect ratio (no stretching!).
 * Optionally adds a 3D wooden easel stand when standing on the display floor.
 */
function addFramedAd(
  parent: THREE.Group,
  adFile: string,
  x: number,
  yCenter: number,
  z: number,
  maxW: number,
  maxH: number,
  nightGlows: NightGlowEntry[],
  opts: { tiltX?: number; rotY?: number; easel?: boolean; floorY?: number; brass?: boolean } = {},
): void {
  const aspect = AD_ASPECT[adFile] ?? 0.72;
  let w = maxW;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  const g = new THREE.Group();
  g.position.set(x, yCenter, z);
  g.rotation.y = opts.rotY ?? 0;
  g.rotation.x = opts.tiltX ?? 0;

  const border = Math.min(0.14, Math.max(0.08, Math.min(w, h) * 0.045));
  const frameMat = opts.brass ? propMat(0xb88b3a, 0.34, 0.65) : propMat(0x2f1d12, 0.62, 0.06);
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(w + border * 2, h + border * 2, 0.09),
    frameMat,
  );
  g.add(backing);

  const mat = getAdPosterMat(adFile, nightGlows);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  face.position.z = 0.052;
  g.add(face);

  parent.add(g);

  // Optional wooden A-frame easel leg behind the frame down to the display floor
  if (opts.easel && opts.floorY !== undefined) {
    const legH = Math.max(0.4, yCenter - opts.floorY);
    const easelMat = propMat(0x3b2416, 0.7, 0.04);
    for (const sx of [-w * 0.28, w * 0.28]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, legH, 0.07), easelMat);
      leg.position.set(x + sx, opts.floorY + legH / 2, z - 0.12);
      leg.rotation.x = -0.14;
      parent.add(leg);
    }
    const backProp = new THREE.Mesh(new THREE.BoxGeometry(0.06, legH * 0.7, 0.06), easelMat);
    backProp.position.set(x, opts.floorY + legH * 0.35, z - 0.48);
    backProp.rotation.x = 0.28;
    parent.add(backProp);
  }
}

/**
 * Adds crisp low-poly 3D trade-matched merchandise props on the shadowbox display floor.
 * All geometry stays strictly inside [xMin..xMax], [yFloor..yFloor+2.4], [zFront..zBack].
 */
function addTradeMerchandise(
  parent: THREE.Group,
  kind: DisplayPropKind,
  boxCx: number,
  boxW: number,
  yFloor: number,
  zMid: number,
  sideSign: -1 | 1,
): void {
  const g = new THREE.Group();
  // Place main prop cluster toward the side opposite the easel, or centered if narrow
  const spread = Math.min(boxW * 0.36, 2.2);
  const wood = propMat(0x4a2f1d, 0.65);
  const brass = propMat(0xc49a3c, 0.32, 0.7);
  const cream = propMat(0xeadfc4, 0.78);
  const crimson = propMat(0x8e2020, 0.52);
  const navy = propMat(0x23334c, 0.68);
  const forest = propMat(0x244632, 0.65);
  const leather = propMat(0x6b3b1e, 0.58);
  const black = propMat(0x1f1e1d, 0.55, 0.15);

  if (kind === 'drug') {
    // Classic apothecary show-globes + tonic bottles + stacked cartons
    const jarColors = [0xa81c22, 0x1d7a3c, 0xd48e1c];
    for (let i = 0; i < 3; i++) {
      const px = boxCx + (i - 1) * Math.min(0.75, spread * 0.55);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.35, 8), brass);
      ped.position.set(px, yFloor + 0.175, zMid + 0.15);
      g.add(ped);
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 8),
        propMat(jarColors[i], 0.18, 0.15),
      );
      globe.scale.set(0.9, 1.25, 0.9);
      globe.position.set(px, yFloor + 0.62, zMid + 0.15);
      g.add(globe);
    }
    for (let k = 0; k < 3; k++) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.55, 0.28), k === 1 ? crimson : cream);
      box.position.set(boxCx + sideSign * spread * 0.7, yFloor + 0.275 + (k === 2 ? 0.55 : 0), zMid - 0.1 + (k === 1 ? 0.32 : 0));
      g.add(box);
    }
  } else if (kind === 'victrola') {
    // Mahogany Victrola phonograph cabinet + flared brass horn + stacked 78rpm records
    const vx = boxCx + sideSign * spread * 0.45;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.25, 0.92), wood);
    cab.position.set(vx, yFloor + 0.625, zMid);
    g.add(cab);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.85, 12, 1, true), brass);
    horn.position.set(vx, yFloor + 1.62, zMid + 0.12);
    horn.rotation.x = Math.PI * 0.62;
    g.add(horn);
    for (let r = 0; r < 3; r++) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 14), black);
      disc.rotation.x = Math.PI / 2 - 0.2;
      disc.position.set(boxCx - sideSign * spread * 0.45 + r * 0.22, yFloor + 0.36, zMid + 0.28);
      g.add(disc);
      const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10), crimson);
      lbl.rotation.x = Math.PI / 2 - 0.2;
      lbl.position.copy(disc.position);
      g.add(lbl);
    }
  } else if (kind === 'clothing' || kind === 'ladies') {
    // Turned wooden hat stands with 1920s fedoras/cloche hats + folded cloth bolts
    const hatColor = kind === 'ladies' ? 0xc87d8a : 0x5c4a3a;
    const clothColors = kind === 'ladies' ? [0xc89ea6, 0xd8c8a8, 0x7c8ea0] : [0x263248, 0x543c2c, 0x706858];
    for (let i = 0; i < 2; i++) {
      const hx = boxCx + (i === 0 ? -spread * 0.55 : spread * 0.45);
      const hH = i === 0 ? 1.45 : 1.05;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 10), wood);
      base.position.set(hx, yFloor + 0.04, zMid + 0.15);
      g.add(base);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, hH, 8), wood);
      stem.position.set(hx, yFloor + hH / 2, zMid + 0.15);
      g.add(stem);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.05, 12), propMat(hatColor, 0.8));
      brim.position.set(hx, yFloor + hH + 0.05, zMid + 0.15);
      brim.rotation.z = i === 0 ? 0.12 : -0.1;
      g.add(brim);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.28, 12), propMat(hatColor, 0.8));
      crown.position.set(hx, yFloor + hH + 0.2, zMid + 0.15);
      crown.rotation.z = brim.rotation.z;
      g.add(crown);
    }
    for (let c = 0; c < 3; c++) {
      const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 0.55), propMat(clothColors[c], 0.86));
      bolt.position.set(boxCx + sideSign * 0.1, yFloor + 0.11 + c * 0.23, zMid - 0.12);
      bolt.rotation.y = (c - 1) * 0.12;
      g.add(bolt);
    }
  } else if (kind === 'shoes') {
    // Stepped 2-tier display riser with pairs of leather shoes & stacked shoe boxes
    const riser1 = new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.2, boxW * 0.65), 0.35, 0.72), wood);
    riser1.position.set(boxCx, yFloor + 0.175, zMid + 0.05);
    g.add(riser1);
    const riser2 = new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.5, boxW * 0.45), 0.35, 0.46), wood);
    riser2.position.set(boxCx, yFloor + 0.525, zMid - 0.08);
    g.add(riser2);
    for (let s = 0; s < 3; s++) {
      const sx = boxCx + (s - 1) * 0.58;
      const sy = s === 1 ? yFloor + 0.78 : yFloor + 0.43;
      const sz = s === 1 ? zMid - 0.08 : zMid + 0.12;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.5), s % 2 === 0 ? leather : black);
      shoe.position.set(sx, sy, sz);
      shoe.rotation.y = (s - 1) * 0.25;
      g.add(shoe);
    }
  } else if (kind === 'hardware') {
    // Wooden hardware crate, red oil lantern, paint tins
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.7, 0.68), propMat(0x8a643c, 0.85));
    crate.position.set(boxCx - sideSign * spread * 0.45, yFloor + 0.35, zMid);
    crate.rotation.y = 0.18;
    g.add(crate);
    const lantBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.28, 10), crimson);
    lantBase.position.set(boxCx + sideSign * spread * 0.45, yFloor + 0.14, zMid + 0.15);
    g.add(lantBase);
    const lantGlobe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.38, 10), propMat(0xf4e8c4, 0.2, 0.1));
    lantGlobe.position.set(boxCx + sideSign * spread * 0.45, yFloor + 0.47, zMid + 0.15);
    g.add(lantGlobe);
    const lantCap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.18, 10), crimson);
    lantCap.position.set(boxCx + sideSign * spread * 0.45, yFloor + 0.74, zMid + 0.15);
    g.add(lantCap);
    for (let t = 0; t < 3; t++) {
      const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.38, 10), t === 1 ? forest : navy);
      tin.position.set(boxCx + (t - 1) * 0.38, yFloor + 0.19, zMid + 0.25);
      g.add(tin);
    }
  } else if (kind === 'saddlery') {
    // Wooden saddle horse with curved leather saddle + tall leather boots
    const sx = boxCx;
    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 0.55), wood);
    stand.position.set(sx, yFloor + 0.425, zMid);
    g.add(stand);
    const saddle = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 1.05, 10, 1, false, 0, Math.PI), leather);
    saddle.rotation.z = Math.PI / 2;
    saddle.position.set(sx, yFloor + 0.86, zMid);
    g.add(saddle);
    const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.28, 8), leather);
    pommel.position.set(sx - 0.36, yFloor + 1.24, zMid);
    g.add(pommel);
    for (const bx of [spread * 0.65, spread * 0.88]) {
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.75, 8), leather);
      boot.position.set(boxCx + sideSign * bx, yFloor + 0.375, zMid + 0.2);
      g.add(boot);
    }
  } else if (kind === 'jewelry') {
    // Velvet stepped jewelry tray, gold pocket watches, brass mantel clock
    const velvet = propMat(0x281e36, 0.92);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.1, boxW * 0.6), 0.24, 0.82), velvet);
    tray.position.set(boxCx, yFloor + 0.12, zMid + 0.12);
    tray.rotation.x = 0.16;
    g.add(tray);
    for (let w = 0; w < 4; w++) {
      const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 12), brass);
      watch.rotation.x = Math.PI / 2 - 0.3;
      watch.position.set(boxCx + (w - 1.5) * 0.42, yFloor + 0.3, zMid + 0.15);
      g.add(watch);
    }
    const clock = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.32), wood);
    clock.position.set(boxCx + sideSign * spread * 0.65, yFloor + 0.36, zMid - 0.1);
    g.add(clock);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 12), cream);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(boxCx + sideSign * spread * 0.65, yFloor + 0.45, zMid + 0.07);
    g.add(dial);
  } else if (kind === 'grocery' || kind === 'cafe') {
    // Pyramid of soup cans + stacked cracker/coffee cartons
    const canMat = propMat(0xb62824, 0.35, 0.22);
    for (let row = 0; row < 2; row++) {
      const count = row === 0 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const can = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 10), i % 2 === 0 ? canMat : cream);
        can.position.set(
          boxCx - sideSign * spread * 0.35 + (i - (count - 1) / 2) * 0.31,
          yFloor + 0.17 + row * 0.34,
          zMid + 0.22,
        );
        g.add(can);
      }
    }
    for (let b = 0; b < 3; b++) {
      const carton = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.26), b === 1 ? forest : propMat(0xc99642, 0.75));
      carton.position.set(boxCx + sideSign * spread * 0.42 + (b - 1) * 0.36, yFloor + 0.26, zMid + 0.06);
      carton.rotation.y = (b - 1) * 0.14;
      g.add(carton);
    }
  } else if (kind === 'variety') {
    // 5&10 tiered riser with glass candy jars & red/gold gift boxes
    const tier = new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.2, boxW * 0.62), 0.38, 0.68), crimson);
    tier.position.set(boxCx, yFloor + 0.19, zMid + 0.05);
    g.add(tier);
    const candyCols = [0xd84040, 0x3b8a52, 0xe2a830, 0xd87a98];
    for (let j = 0; j < 4; j++) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.42, 10), propMat(candyCols[j], 0.22, 0.1));
      jar.position.set(boxCx + (j - 1.5) * 0.45, yFloor + 0.59, zMid + 0.08);
      g.add(jar);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.08, 10), brass);
      lid.position.set(jar.position.x, yFloor + 0.84, zMid + 0.08);
      g.add(lid);
    }
  } else if (kind === 'books') {
    // Stacks of colorful hardcover books + wooden bookstand
    const bookCols = [crimson, navy, forest, propMat(0x885c28, 0.7)];
    for (let s = 0; s < 3; s++) {
      const sx = boxCx + (s - 1) * 0.68;
      for (let k = 0; k < 3; k++) {
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.34), bookCols[(s + k) % bookCols.length]);
        bk.position.set(sx, yFloor + 0.065 + k * 0.135, zMid + 0.14);
        bk.rotation.y = (k - 1) * 0.1;
        g.add(bk);
      }
    }
  } else if (kind === 'furniture') {
    // Miniature wooden side table + pleated-shade table lamp
    const tx = boxCx + sideSign * spread * 0.35;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 12), wood);
    top.position.set(tx, yFloor + 0.92, zMid);
    g.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.9, 10), wood);
    leg.position.set(tx, yFloor + 0.45, zMid);
    g.add(leg);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.36, 10), brass);
    lampBase.position.set(tx, yFloor + 1.14, zMid);
    g.add(lampBase);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.34, 12), cream);
    shade.position.set(tx, yFloor + 1.44, zMid);
    g.add(shade);
  } else if (kind === 'barber') {
    // Tonic bottles, ceramic mugs, stacked cigar boxes
    for (let i = 0; i < 3; i++) {
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.48, 8), i === 1 ? forest : propMat(0xb87424, 0.22));
      bot.position.set(boxCx - spread * 0.35 + i * 0.32, yFloor + 0.24, zMid + 0.18);
      g.add(bot);
    }
    const cigar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.22, 0.44), wood);
    cigar.position.set(boxCx + spread * 0.4, yFloor + 0.11, zMid + 0.16);
    cigar.rotation.y = -0.22;
    g.add(cigar);
  } else {
    // 'bank' / office: dignified brass rail + leather ledger on wood pedestal
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, Math.min(2.6, boxW * 0.72), 8), brass);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(boxCx, yFloor + 0.85, zMid + 0.28);
    g.add(rail);
    for (const rx of [-Math.min(1.1, boxW * 0.3), Math.min(1.1, boxW * 0.3)]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.88, 8), brass);
      post.position.set(boxCx + rx, yFloor + 0.44, zMid + 0.28);
      g.add(post);
    }
    const ledger = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 0.55), leather);
    ledger.position.set(boxCx, yFloor + 0.08, zMid);
    g.add(ledger);
  }

  parent.add(g);
}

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
  /** Extra horizontal inset on inner edge so straight vestibule returns never clip. */
  insetLeft?: number;
  insetRight?: number;
}

/**
 * Builds a realistic 3D shadowbox display room behind clear reflective plate glass,
 * stocked with individualized 1920-1925 print ads and 3D trade-matched merchandise.
 */
export function buildShadowboxDisplay(p: ShadowboxParams): void {
  const {
    seg,
    len,
    bulkH,
    glassH,
    yTop,
    isFront,
    sideSlot,
    buildingId,
    storeTheme,
    nightGlows,
    insetLeft = 0,
    insetRight = 0,
  } = p;

  const plan = getBuildingDisplayPlan(buildingId, storeTheme);
  const glassY = bulkH + 0.08 + glassH / 2;
  const backdropMat = getBackdropMat(plan.backdropStyle, nightGlows);
  const floorMat = getFloorMat(plan.floorColor, nightGlows);
  const coveMat = getCoveLightMat(nightGlows);

  // Pick ad for this side slot so left & right windows of the same building show different ads!
  const mainAd = sideSlot === 'left' ? plan.primaryAd : plan.secondaryAd;
  const subAd = sideSlot === 'left' ? plan.secondaryAd : (plan.accentAd ?? plan.primaryAd);

  if (isFront && len >= 2.2) {
    // True 3D recessed shadowbox display room (depth = 2.35 ft behind front glass)
    const boxD = 2.35;
    const xL = -len / 2 + 0.12 + insetLeft;
    const xR = len / 2 - 0.12 - insetRight;
    const boxW = Math.max(1.4, xR - xL);
    const boxCx = (xL + xR) / 2;
    const yFloor = bulkH + 0.09;

    // Display floor deck
    const floor = new THREE.Mesh(new THREE.BoxGeometry(boxW, 0.1, boxD), floorMat);
    floor.position.set(boxCx, yFloor - 0.03, -0.08 - boxD / 2);
    seg.add(floor);

    // Back showcase wall
    const back = new THREE.Mesh(new THREE.BoxGeometry(boxW, glassH, 0.12), backdropMat);
    back.position.set(boxCx, glassY, -0.08 - boxD);
    seg.add(back);

    // Decorative wood wainscot rail across back wall
    const rail = new THREE.Mesh(new THREE.BoxGeometry(boxW - 0.04, 0.12, 0.08), propMat(0x3a2416, 0.65));
    rail.position.set(boxCx, yFloor + 1.85, -0.08 - boxD + 0.08);
    seg.add(rail);

    // Left & right interior showcase side walls
    for (const sx of [xL, xR]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.1, glassH, boxD), backdropMat);
      sw.position.set(sx, glassY, -0.08 - boxD / 2);
      seg.add(sw);
    }

    // Showcase ceiling + warm overhead cove light bar
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(boxW, 0.12, boxD), backdropMat);
    ceil.position.set(boxCx, yTop - 0.14, -0.08 - boxD / 2);
    seg.add(ceil);

    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.8, boxW - 0.6), 0.14, 0.24), coveMat);
    lightBar.position.set(boxCx, yTop - 0.26, -0.45);
    seg.add(lightBar);

    // Main framed 1920-1925 print ad mounted inside shadowbox
    const wide = boxW >= 4.4;
    const posterX = wide ? boxCx + (sideSlot === 'left' ? -boxW * 0.2 : boxW * 0.2) : boxCx;
    const maxPosterW = wide ? Math.min(boxW * 0.46, 3.2) : Math.min(boxW * 0.78, 3.0);
    const maxPosterH = Math.min(glassH * 0.64, 4.45);
    const aspect = AD_ASPECT[mainAd] ?? 0.72;
    const actualH = Math.min(maxPosterH, maxPosterW / aspect);
    const posterY = yFloor + 1.15 + actualH / 2;

    addFramedAd(seg, mainAd, posterX, Math.min(posterY, yTop - 0.55 - actualH / 2), -boxD + 0.36, maxPosterW, maxPosterH, nightGlows, {
      tiltX: -0.09,
      rotY: wide ? (sideSlot === 'left' ? 0.1 : -0.1) : 0,
      easel: true,
      floorY: yFloor,
      brass: plan.propKind === 'jewelry' || plan.propKind === 'bank',
    });

    // Secondary counter card on wide showcase windows
    if (wide) {
      const cardX = boxCx + (sideSlot === 'left' ? boxW * 0.26 : -boxW * 0.26);
      const maxCardW = Math.min(boxW * 0.34, 2.0);
      const maxCardH = Math.min(glassH * 0.4, 2.55);
      const cAspect = AD_ASPECT[subAd] ?? 0.72;
      const cH = Math.min(maxCardH, maxCardW / cAspect);
      addFramedAd(seg, subAd, cardX, yFloor + 0.28 + cH / 2, -boxD + 0.85, maxCardW, maxCardH, nightGlows, {
        tiltX: -0.14,
        rotY: sideSlot === 'left' ? -0.22 : 0.22,
        easel: false,
        brass: true,
      });
    }

    // Trade-matched 3D merchandise in the foreground of the display shelf
    addTradeMerchandise(
      seg,
      plan.propKind,
      boxCx,
      boxW,
      yFloor,
      -0.88,
      sideSlot === 'left' ? 1 : -1,
    );
  } else {
    // Vestibule side-return display window: shallow wood-backed showcase with framed vintage card
    const back = new THREE.Mesh(new THREE.BoxGeometry(len, glassH, 0.12), backdropMat);
    back.position.set(0, glassY, -0.24);
    seg.add(back);

    if (len >= 1.5) {
      const maxW = Math.min(len - 0.55, 2.45);
      const maxH = Math.min(glassH * 0.58, 3.6);
      addFramedAd(seg, subAd, 0, glassY - 0.15, -0.14, maxW, maxH, nightGlows, {
        brass: true,
      });
    }
  }

  // Subtle translucent reflective front plate glass
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.max(0.5, len - 0.24), Math.max(0.5, glassH - 0.2)),
    getShowcaseGlassMat(),
  );
  glassPane.position.set(0, glassY, -0.05);
  glassPane.userData.buildingId = buildingId;
  seg.add(glassPane);
}
