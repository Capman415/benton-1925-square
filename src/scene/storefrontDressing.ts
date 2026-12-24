import * as THREE from 'three';
import type { BuildingSpec } from '../data/layout';
import { AD_ASPECT, getAdTexture } from './windowDisplays';
import {
  bladeSignTexture,
  ghostSignTexture,
  signTexture,
  transomLetteringTexture,
  type StoreTheme,
  type TextureBank,
} from './textures';

export interface NightGlowEntry {
  mat: THREE.MeshStandardMaterial;
  dayIntensity: number;
  nightIntensity: number;
  nightColor: number;
}

export interface BladeSignConfig {
  title: string;
  subtitle?: string;
  bg: string;
  fg: string;
  vertical?: boolean;
  /** Fraction along facade width (-0.42..0.42). */
  alongFrac?: number;
}

export interface StorefrontDressingConfig {
  theme: StoreTheme;
  transomText?: string;
  fasciaText?: string;
  fasciaPalette?: [string, string];
  isWoolworth?: boolean;
  bladeSign?: BladeSignConfig;
  windowPropKind?: 'apothecary' | 'victrola';
}

const WALK_TOP = 0.5;

/**
 * Returns historically grounded 1925 storefront dressing for each building.
 * Unverified Sanborn "S" slots remain modest/period-generic ('generic') with no invented names.
 */
export function getStorefrontConfig(spec: BuildingSpec): StorefrontDressingConfig {
  switch (spec.id) {
    case 'w504':
      return {
        theme: 'woolworth',
        transomText: '5 & 10 CENT STORE',
        isWoolworth: true,
        bladeSign: {
          title: '5 & 10¢',
          subtitle: 'WOOLWORTH',
          bg: '#8a1418',
          fg: '#f8d670',
          alongFrac: -0.34,
        },
      };
    case 'n101':
      return {
        theme: 'drug',
        transomText: 'N. E. COR. SQUARE · PHONE 715',
        fasciaPalette: ['#183124', '#f4d984'],
        bladeSign: {
          title: 'DRUGS',
          subtitle: 'PHONE 715',
          bg: '#173024',
          fg: '#f5d982',
          alongFrac: -0.32,
        },
        windowPropKind: 'apothecary',
      };
    case 's905':
      return {
        theme: 'drug',
        transomText: 'DRUGS · SODA · REXALL',
        fasciaText: 'CLINE-VICK DRUG  •  REXALL',
        fasciaPalette: ['#1a293c', '#f5da82'],
        bladeSign: {
          title: 'DRUGS',
          subtitle: 'REXALL STORE',
          bg: '#1a293c',
          fg: '#f5d982',
          alongFrac: 0.34,
        },
        windowPropKind: 'apothecary',
      };
    case 'e1102':
      return {
        theme: 'victrola',
        transomText: 'DRUGS · VICTROLAS · SODA',
        fasciaPalette: ['#1c2e28', '#f5da84'],
        bladeSign: {
          title: 'VICTROLA',
          subtitle: 'PHONOGRAPHS',
          bg: '#2b1915',
          fg: '#f8d878',
          alongFrac: -0.32,
        },
        windowPropKind: 'victrola',
      };
    case 'n202':
      return {
        theme: 'hardware',
        transomText: 'HARDWARE · TOOLS · STOVES',
        fasciaPalette: ['#25282c', '#f0dfa8'],
        bladeSign: {
          title: 'HARDWARE',
          subtitle: 'TOOLS · STOVES',
          bg: '#23262a',
          fg: '#f0dfa8',
          alongFrac: 0.34,
        },
      };
    case 'e1101':
      return {
        theme: 'hardware',
        transomText: 'HARDWARE · TOOLS · STOVES',
        fasciaPalette: ['#24272b', '#f2e0aa'],
        bladeSign: {
          title: 'HARDWARE',
          subtitle: 'FURNITURE',
          bg: '#24272b',
          fg: '#f2e0aa',
          alongFrac: 0.32,
        },
      };
    case 's802':
      return {
        theme: 'saddlery',
        transomText: 'SADDLERY · HARNESS · LEATHER',
        fasciaPalette: ['#3b2314', '#f4e0b2'],
        bladeSign: {
          title: 'SADDLERY',
          subtitle: 'HARNESS',
          bg: '#3b2314',
          fg: '#f4e0b2',
          alongFrac: -0.32,
        },
      };
    case 's803':
    case 's804':
    case 's806':
      return {
        theme: 'saddlery',
        transomText: 'SADDLERY · HARNESS · LEATHER',
        fasciaPalette: ['#3b2314', '#f4e0b2'],
      };
    case 'e1203':
      return {
        theme: 'jeweler',
        transomText: 'FINE WATCHES & DIAMONDS',
        fasciaPalette: ['#151518', '#f8d876'],
        bladeSign: {
          title: 'JEWELER',
          subtitle: 'WATCHES',
          bg: '#151518',
          fg: '#f8d876',
          alongFrac: -0.36,
        },
      };
    case 's807':
      return {
        theme: 'jeweler',
        transomText: 'FINE WATCHES & DIAMONDS',
        fasciaPalette: ['#151518', '#f8d876'],
        bladeSign: {
          title: 'JEWELER',
          subtitle: 'OPTICIAN',
          bg: '#151518',
          fg: '#f8d876',
          alongFrac: 0.32,
        },
      };
    case 'w505':
      return {
        theme: 'books',
        transomText: 'BOOKS · STATIONERY',
        fasciaPalette: ['#1f2d24', '#f2e0ac'],
      };
    case 'n203':
      return {
        theme: 'clothing',
        transomText: "MEN'S FURNISHINGS",
        fasciaPalette: ['#1d2433', '#f2e0ac'],
      };
    case 's801':
      return {
        theme: 'clothing',
        transomText: "MEN'S FURNISHINGS",
        fasciaPalette: ['#1d2433', '#f2e0ac'],
      };
    case 'w503':
      return {
        theme: 'clothing',
        transomText: "LADIES' WEAR · MILLINERY",
        fasciaPalette: ['#3a1d24', '#f5e2ba'],
      };
    case 's901':
      return {
        theme: 'clothing',
        transomText: 'DRY GOODS · CLOTHING',
        fasciaPalette: ['#232836', '#f2e0ac'],
      };
    case 'e1205':
      return {
        theme: 'shoes',
        transomText: 'SHOES',
        fasciaPalette: ['#2d1d16', '#f4e0ac'],
      };
    case 's904':
      return {
        theme: 'candy',
        transomText: 'CONFECTIONERY · ICE CREAM',
        fasciaPalette: ['#4a1820', '#fae6be'],
        bladeSign: {
          title: 'CANDY',
          subtitle: 'ICE CREAM',
          bg: '#4a1820',
          fg: '#fae6be',
          alongFrac: -0.32,
        },
      };
    case 'e1204':
      return {
        theme: 'candy',
        transomText: 'CONFECTIONERY · ICE CREAM',
        fasciaPalette: ['#4a1820', '#fae6be'],
      };
    case 'e1206':
      return {
        theme: 'hotel',
        transomText: 'HUDSON HOTEL · LOBBY',
        fasciaPalette: ['#241b16', '#f5de9e'],
        bladeSign: {
          title: 'HOTEL',
          bg: '#231a15',
          fg: '#f6dc8a',
          vertical: true,
          alongFrac: -0.36,
        },
      };
    case 'e1207':
      return {
        theme: 'hotel',
        fasciaPalette: ['#241b16', '#f5de9e'],
      };
    case 'e1106':
    case 'e1103':
      return {
        theme: 'bank',
        fasciaPalette: ['#1c2128', '#f0dfa8'],
      };
    case 'n301':
      return {
        theme: 'bank',
        transomText: 'REAL ESTATE · INSURANCE',
        fasciaPalette: ['#1e242c', '#f0dfa8'],
      };
    case 's902':
      return {
        theme: 'books',
        transomText: 'WARD BUILDING · PUBLIC LIBRARY',
        fasciaPalette: ['#261f1a', '#f2e0ac'],
      };
    case 'w501':
    case 'w502':
    case 'w601':
      return {
        theme: 'generic',
      };
    default:
      return {
        theme: 'generic',
      };
  }
}

/** Adds crisp gold-leaf painted transom lettering over a storefront bay's upper glass. */
export function addTransomLettering(
  facade: THREE.Group,
  text: string,
  bx: number,
  storeH: number,
  glassW: number,
  nightGlows: NightGlowEntry[],
): void {
  const tex = transomLetteringTexture(text);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    roughness: 0.35,
    metalness: 0.3,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
    depthWrite: false,
  });
  const w = Math.min(glassW - 0.6, 14.5);
  const h = 1.45;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  // Align right over the upper transom band of the 3D recessed storefront
  const y = storeH - 1.25;
  mesh.position.set(bx, y, 0.16);
  facade.add(mesh);

  nightGlows.push({
    mat,
    dayIntensity: 0,
    nightIntensity: 0.55,
    nightColor: 0xaa7c22,
  });
}

/**
 * Adds a wrought-iron perpendicular hanging blade sign mounted well above head height (y >= 11.2 ft)
 * so it never blocks walking paths or NPCs.
 */
export function addHangingBladeSign(
  parent: THREE.Group,
  cfg: BladeSignConfig,
  ironMat: THREE.Material,
  alongX: number,
  y: number,
  nightGlows: NightGlowEntry[],
): void {
  const bg = new THREE.Group();
  bg.position.set(alongX, y, 0.25);

  const isVert = Boolean(cfg.vertical);
  const proj = isVert ? 3.1 : 4.2;

  // Wall mounting plate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.45, isVert ? 6.8 : 2.6, 0.22), ironMat);
  plate.position.set(0, 0, 0.08);
  bg.add(plate);

  // Horizontal wrought-iron support arm
  const armY = isVert ? 3.1 : 1.1;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, proj), ironMat);
  arm.position.set(0, armY, proj / 2);
  bg.add(arm);

  // Decorative diagonal scroll brace
  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, proj * 0.72), ironMat);
  brace.position.set(0, armY + 0.65, proj * 0.3);
  brace.rotation.x = 0.58;
  bg.add(brace);

  // Bottom tie arm for tall vertical signs (like HOTEL)
  if (isVert) {
    const botArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, proj), ironMat);
    botArm.position.set(0, -3.1, proj / 2);
    bg.add(botArm);
  }

  // Painted metal blade panel (double-sided along X so visible walking either way!)
  const tex = bladeSignTexture(cfg.title, cfg.subtitle ?? '', cfg.bg, cfg.fg, isVert);
  const panelMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.42,
    metalness: 0.18,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });

  const panelLen = isVert ? 1.9 : 3.3;
  const panelH = isVert ? 5.6 : 1.65;
  const panelZ = isVert ? proj - 1.05 : proj - 1.75;
  const panelY = isVert ? 0 : armY - panelH / 2 - 0.22;

  // Thin iron frame box
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.18, panelH + 0.14, panelLen + 0.14), ironMat);
  frame.position.set(0, panelY, panelZ);
  frame.castShadow = true;
  bg.add(frame);

  // Left and right painted sign faces
  for (const side of [-1, 1] as const) {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(panelLen, panelH), panelMat);
    face.rotation.y = side * (Math.PI / 2);
    face.position.set(side * 0.105, panelY, panelZ);
    bg.add(face);
  }

  // Hanging iron links for horizontal signs
  if (!isVert) {
    for (const lz of [panelZ - panelLen * 0.32, panelZ + panelLen * 0.32]) {
      const link = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.28, 5), ironMat);
      link.position.set(0, armY - 0.14, lz);
      bg.add(link);
    }
  }

  nightGlows.push({
    mat: panelMat,
    dayIntensity: 0,
    nightIntensity: 0.38,
    nightColor: 0x6b4b18,
  });

  parent.add(bg);
}

/**
 * Adds shallow 3D window-box accents (glowing glass apothecary show globes & miniature brass-horn Victrola)
 * tucked cleanly against the storefront glass (z = 0.32..0.52) so they catch light without protruding onto the sidewalk.
 */
export function addWindowBoxProps(
  facade: THREE.Group,
  kind: 'apothecary' | 'victrola',
  bx: number,
  storeH: number,
  glassW: number,
  nightGlows: NightGlowEntry[],
  zPos = 0.42,
): void {
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc99c3c,
    roughness: 0.32,
    metalness: 0.72,
  });

  // Glowing red, cobalt-blue, and amber apothecary show globes suspended in upper display window
  const colors = [0xd42620, 0x2662c8, 0xe09c20];
  const spread = Math.min(glassW * 0.34, 4.4);
  const offsets = [-spread, 0, spread];
  const globeY = storeH * 0.66;

  offsets.forEach((ox, idx) => {
    const col = colors[idx % colors.length];
    const gMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: new THREE.Color(col),
      emissiveIntensity: 0.22,
      roughness: 0.14,
      metalness: 0.08,
    });
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), gMat);
    globe.scale.set(0.92, 1.15, 0.55);
    globe.position.set(bx + ox, globeY, zPos);
    facade.add(globe);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.22, 8), brassMat);
    cap.position.set(bx + ox, globeY + 0.5, zPos);
    facade.add(cap);

    nightGlows.push({
      mat: gMat,
      dayIntensity: 0.22,
      nightIntensity: 1.45,
      nightColor: col,
    });
  });

  if (kind === 'victrola') {
    // 3D vintage horn Victrola relief mounted cleanly in the Stegmeyer-Woolard display bay
    const vg = new THREE.Group();
    vg.position.set(bx + glassW * 0.18, 3.6, zPos);

    const wood = new THREE.MeshStandardMaterial({ color: 0x5c2c16, roughness: 0.5 });
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 0.45), wood);
    vg.add(cab);

    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.45, 10, 1, true), brassMat);
    horn.position.set(0.28, 1.15, 0.08);
    horn.rotation.z = -0.58;
    vg.add(horn);

    facade.add(vg);
  }
}

/**
 * Adds authentic weathered 1920s painted-brick ghost signs on 3 exposed upper side walls:
 * - Ward Building (s902) exposed upper west wall: "DRINK Coca-Cola 5¢"
 * - Cline-Vick Drug (s905) exposed upper east wall: "READ THE BENTON EVENING NEWS"
 * - O. Q. Wilson (s807) exposed east wall facing South Main: "A. D. JACKSON SADDLERY CO."
 */
export function addGhostSigns(group: THREE.Group, spec: BuildingSpec): void {
  if (spec.id === 's807') return;
  if (spec.id === 's902') {
    // Weathered 1924 Coca-Cola painted-brick side-wall mural (using public-domain 1924 artwork)
    const cokeFile = 'cocacola-1924-policeman.jpg';
    const aspect = AD_ASPECT[cokeFile] ?? 0.88;
    const mh = 15.5;
    const mw = mh * aspect;
    const mat = new THREE.MeshStandardMaterial({
      map: getAdTexture(cokeFile),
      color: 0xe2d3ba,
      transparent: true,
      opacity: 0.8,
      roughness: 0.95,
      depthWrite: false,
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), mat);
    sign.rotation.y = -Math.PI / 2;
    sign.position.set(spec.x0 - 0.09, 41.5, spec.z0 + 18);
    group.add(sign);
  } else if (spec.id === 'n307') {
    // Weathered 1925 Sundblom Coca-Cola brick side-wall mural facing the NW corner exit
    const cokeFile = 'cocacola-1925-sundblom.jpg';
    const aspect = AD_ASPECT[cokeFile] ?? 0.79;
    const mh = 13.8;
    const mw = mh * aspect;
    const mat = new THREE.MeshStandardMaterial({
      map: getAdTexture(cokeFile),
      color: 0xe0d1b8,
      transparent: true,
      opacity: 0.78,
      roughness: 0.95,
      depthWrite: false,
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), mat);
    sign.rotation.y = -Math.PI / 2;
    sign.position.set(spec.x0 - 0.09, 16.5, spec.z1 - 14);
    group.add(sign);
  } else if (spec.id === 's905') {
    const tex = ghostSignTexture(['READ THE', 'BENTON EVENING NEWS', 'DAILY · 2¢'], '#243040', '#efe4c8');
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      roughness: 0.92,
      depthWrite: false,
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(28, 13.5), mat);
    sign.rotation.y = Math.PI / 2;
    sign.position.set(spec.x1 + 0.08, 30.5, spec.z0 + 20);
    group.add(sign);
  } else if (spec.id === 's807') {
    const tex = ghostSignTexture(['A. D. JACKSON', 'SADDLERY CO.', 'HARNESS · LEATHER'], '#4d301c', '#f0e2c2');
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      roughness: 0.92,
      depthWrite: false,
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(24, 11.8), mat);
    sign.rotation.y = Math.PI / 2;
    sign.position.set(spec.x1 + 0.08, 21.0, spec.z0 + 19);
    group.add(sign);
  }
}

export interface SidewalkPropsSystem {
  group: THREE.Group;
  barberCylinder: THREE.Mesh;
  nightGlows: NightGlowEntry[];
}

/** Builds a classic cast-iron Jeweler's sidewalk street clock positioned near the outer curb edge. */
function buildJewelerClock(
  bank: TextureBank,
  ironMat: THREE.Material,
  brassMat: THREE.Material,
  nightGlows: NightGlowEntry[],
  x: number,
  z: number,
  rotY: number,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, WALK_TOP, z);
  g.rotation.y = rotY;

  // Molded octagonal cast-iron pedestal base & fluted column
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.95, 1.3, 8), ironMat);
  plinth.position.y = 0.65;
  plinth.castShadow = true;
  g.add(plinth);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 8.6, 10), ironMat);
  shaft.position.y = 5.4;
  shaft.castShadow = true;
  g.add(shaft);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.36, 0.65, 10), brassMat);
  collar.position.y = 9.75;
  g.add(collar);

  // Double-sided circular clock housing
  const casing = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.72, 20), ironMat);
  casing.rotation.x = Math.PI / 2;
  casing.position.y = 11.65;
  casing.castShadow = true;
  g.add(casing);

  const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.14, 8, 24), brassMat);
  bezel.position.set(0, 11.65, 0.38);
  g.add(bezel);
  const bezelBack = bezel.clone();
  bezelBack.position.z = -0.38;
  g.add(bezelBack);

  const dialMat = new THREE.MeshStandardMaterial({
    map: bank.jewelerClockFace,
    roughness: 0.3,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  for (const side of [-1, 1] as const) {
    const dial = new THREE.Mesh(new THREE.CircleGeometry(1.56, 20), dialMat);
    dial.position.set(0, 11.65, side * 0.39);
    if (side === -1) dial.rotation.y = Math.PI;
    g.add(dial);
  }
  nightGlows.push({
    mat: dialMat,
    dayIntensity: 0,
    nightIntensity: 0.95,
    nightColor: 0xffe096,
  });

  // Ornate top finial
  const finialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.45, 0.6, 8), ironMat);
  finialBase.position.y = 13.65;
  g.add(finialBase);
  const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), brassMat);
  finialBall.position.y = 14.1;
  g.add(finialBall);

  return g;
}

/** Builds a neat wooden hardware nail barrel with iron hoops. */
function buildNailBarrel(
  woodMat: THREE.Material,
  ironMat: THREE.Material,
  x: number,
  z: number,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, WALK_TOP, z);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.76, 2.35, 12), woodMat);
  body.position.y = 1.18;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  for (const hy of [0.35, 1.18, 2.02]) {
    const hoop = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.14, 12), ironMat);
    hoop.position.y = hy;
    g.add(hoop);
  }

  return g;
}

/**
 * Builds authentic 1925 sidewalk props tucked tight against storefront walls or outer curbs,
 * completely clear of walking NPCs, crowd lanes, crosswalks, and doorways.
 */
export function buildSidewalkProps(bank: TextureBank): SidewalkPropsSystem {
  const group = new THREE.Group();
  group.name = 'storefront-sidewalk-props';
  const nightGlows: NightGlowEntry[] = [];

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x22201e,
    roughness: 0.45,
    metalness: 0.58,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc99c3c,
    roughness: 0.34,
    metalness: 0.74,
  });
  const woodBarrelMat = new THREE.MeshStandardMaterial({
    color: 0x7a5634,
    roughness: 0.82,
  });

  // 1) Rotating red-and-white glass Barber Pole tucked tight against generic "STORE" slot w506
  const barberGroup = new THREE.Group();
  barberGroup.position.set(-160.2, WALK_TOP, -38.8);

  const bpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.65, 1.4, 10), ironMat);
  bpBase.position.y = 0.7;
  bpBase.castShadow = true;
  barberGroup.add(bpBase);

  const bpCapBot = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.32, 12), brassMat);
  bpCapBot.position.y = 1.55;
  barberGroup.add(bpCapBot);

  const barberMat = new THREE.MeshStandardMaterial({
    map: bank.barberPole,
    roughness: 0.22,
    metalness: 0.08,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  const barberCylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 3.8, 16), barberMat);
  barberCylinder.position.y = 3.6;
  barberCylinder.castShadow = true;
  barberGroup.add(barberCylinder);
  nightGlows.push({
    mat: barberMat,
    dayIntensity: 0,
    nightIntensity: 0.55,
    nightColor: 0xffe4b8,
  });

  const bpCapTop = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.44, 0.36, 12), brassMat);
  bpCapTop.position.y = 5.65;
  barberGroup.add(bpCapTop);

  const bpGlobeMat = new THREE.MeshStandardMaterial({
    color: 0xfff4dc,
    emissive: new THREE.Color(0xffd278),
    emissiveIntensity: 0.15,
    roughness: 0.2,
  });
  const bpGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 10), bpGlobeMat);
  bpGlobe.position.y = 6.2;
  barberGroup.add(bpGlobe);
  nightGlows.push({
    mat: bpGlobeMat,
    dayIntensity: 0.15,
    nightIntensity: 1.35,
    nightColor: 0xffd278,
  });
  group.add(barberGroup);

  // 2) Wooden "Benton Evening News" Newspaper Stand near Paperboy's corner (tucked against s901 wall)
  const newsGroup = new THREE.Group();
  newsGroup.position.set(27.6, WALK_TOP, 166.9);
  newsGroup.rotation.y = Math.PI; // Facing North toward the Square sidewalk

  const standWood = new THREE.MeshStandardMaterial({ color: 0x523722, roughness: 0.78 });
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xe8dfc8, roughness: 0.88 });

  const standBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.5, 1.7), standWood);
  standBody.position.y = 1.25;
  standBody.castShadow = true;
  newsGroup.add(standBody);

  // Slanted display rack with stacked folded newspapers
  const rack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 1.6), standWood);
  rack.position.set(0, 2.65, 0.1);
  rack.rotation.x = 0.26;
  newsGroup.add(rack);
  for (const px of [-0.9, 0, 0.9]) {
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 1.05), paperMat);
    stack.position.set(px, 2.9, 0.12);
    stack.rotation.x = 0.26;
    newsGroup.add(stack);
  }

  // Painted header board: "BENTON EVENING NEWS · 2¢"
  const headerMat = new THREE.MeshStandardMaterial({
    map: signTexture('BENTON EVENING NEWS · 2¢', '#1e2838', '#f5e4b4'),
    roughness: 0.55,
  });
  const headerBack = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.95, 0.18), standWood);
  headerBack.position.set(0, 3.85, -0.62);
  newsGroup.add(headerBack);
  const headerFace = new THREE.Mesh(new THREE.PlaneGeometry(3.35, 0.82), headerMat);
  headerFace.position.set(0, 3.85, -0.52);
  newsGroup.add(headerFace);
  for (const sx of [-1.45, 1.45]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 0.16), standWood);
    post.position.set(sx, 3.1, -0.62);
    newsGroup.add(post);
  }
  group.add(newsGroup);

  // 3) Cast-iron Jeweler's Sidewalk Street Clocks near outer curb edges (O. Q. Wilson & Geo. Hale)
  group.add(buildJewelerClock(bank, ironMat, brassMat, nightGlows, -34.0, 158.9, 0));
  group.add(buildJewelerClock(bank, ironMat, brassMat, nightGlows, 151.8, -72.0, Math.PI / 2));

  // 4) Neat pairs of wooden nail barrels tucked tight against McFall Hardware (n202) & W. E. Campbell (e1101)
  group.add(buildNailBarrel(woodBarrelMat, ironMat, 97.4, -152.7));
  group.add(buildNailBarrel(woodBarrelMat, ironMat, 99.6, -152.7));
  group.add(buildNailBarrel(woodBarrelMat, ironMat, 159.8, 134.2));
  group.add(buildNailBarrel(woodBarrelMat, ironMat, 159.8, 136.4));

  return { group, barberCylinder, nightGlows };
}

export function setSidewalkPropsNight(sys: SidewalkPropsSystem, night: boolean): void {
  for (const entry of sys.nightGlows) {
    entry.mat.emissive = new THREE.Color(night ? entry.nightColor : entry.dayIntensity > 0 ? entry.nightColor : 0x000000);
    entry.mat.emissiveIntensity = night ? entry.nightIntensity : entry.dayIntensity;
    entry.mat.needsUpdate = true;
  }
}

export function updateSidewalkProps(sys: SidewalkPropsSystem, dt: number): void {
  sys.barberCylinder.rotation.y += dt * 1.65;
}
