import * as THREE from 'three';
import type { BuildingSpec } from '../data/layout';
import { signTexture, type StoreTheme, type TextureBank } from './textures';
import {
  addGhostSigns,
  addHangingBladeSign,
  addTransomLettering,
  addWindowBoxProps,
  getStorefrontConfig,
  type NightGlowEntry,
} from './storefrontDressing';
import { buildFirstNationalBank } from './bank';

export interface BuiltBuilding {
  spec: BuildingSpec;
  group: THREE.Group;
  windows: THREE.Mesh[];
  storefronts: THREE.Mesh[];
  wallMats: THREE.MeshStandardMaterial[];
  nightGlows?: NightGlowEntry[];
}

interface FrontFace {
  axis: 'x' | 'z';
  coord: number;
  dir: 1 | -1;
  along0: number;
  along1: number;
}

function frontFor(spec: BuildingSpec): FrontFace {
  switch (spec.side) {
    case 'north':
      return { axis: 'z', coord: spec.z1, dir: 1, along0: spec.x0, along1: spec.x1 };
    case 'south':
    case 'capitol':
      return { axis: 'z', coord: spec.z0, dir: -1, along0: spec.x0, along1: spec.x1 };
    case 'west':
      return { axis: 'x', coord: spec.x1, dir: 1, along0: spec.z0, along1: spec.z1 };
    case 'east':
    default:
      return { axis: 'x', coord: spec.x0, dir: -1, along0: spec.z0, along1: spec.z1 };
  }
}

function placeOnFront(front: FrontFace, along: number, y: number, out: number): THREE.Vector3 {
  if (front.axis === 'z') {
    return new THREE.Vector3(along, y, front.coord + front.dir * out);
  }
  return new THREE.Vector3(front.coord + front.dir * out, y, along);
}

function frontRotY(front: FrontFace): number {
  if (front.axis === 'z') return front.dir === 1 ? 0 : Math.PI;
  return front.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
}

function idHash(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Adds a 3D recessed upper-story window with stone sill and either arched or classical stone lintel. */
function addUpperWindow(
  parent: THREE.Group,
  winMat: THREE.Material,
  stoneMat: THREE.Material,
  frameMat: THREE.Material,
  x: number,
  y: number,
  w: number,
  h: number,
  arched: boolean,
  buildingId: string,
): THREE.Mesh {
  const wg = new THREE.Group();
  wg.position.set(x, y, 0);

  const reveal = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, h + 0.35, 0.38), frameMat);
  reveal.position.z = 0.06;
  wg.add(reveal);

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), winMat);
  pane.position.z = 0.28;
  pane.userData.buildingId = buildingId;
  wg.add(pane);

  // Projecting limestone sill
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.45, 0.72), stoneMat);
  sill.position.set(0, -h / 2 - 0.2, 0.26);
  wg.add(sill);

  if (arched) {
    // Segmental-arched brick/stone hood + keystone
    const hood = new THREE.Mesh(new THREE.BoxGeometry(w + 0.85, 0.65, 0.56), stoneMat);
    hood.position.set(0, h / 2 + 0.28, 0.24);
    wg.add(hood);
    const key = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.95, 0.68), stoneMat);
    key.position.set(0, h / 2 + 0.36, 0.28);
    wg.add(key);
  } else {
    // Crisp classical limestone lintel
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.85, 0.62, 0.58), stoneMat);
    lintel.position.set(0, h / 2 + 0.3, 0.24);
    wg.add(lintel);
  }

  parent.add(wg);
  return pane;
}

/** Adds a wrought-iron 2nd-floor balcony modeled on the real Swofford 1883 building on the East Side. */
function addSwoffordBalcony(
  facade: THREE.Group,
  ironMat: THREE.Material,
  xCenter: number,
  yFloor: number,
  balW: number,
): void {
  const depth = 3.6;
  const railH = 3.1;

  // Balcony deck slab
  const deck = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.38, depth), ironMat);
  deck.position.set(xCenter, yFloor, depth / 2);
  deck.castShadow = true;
  facade.add(deck);

  // Diagonal iron support brackets under deck
  for (const bx of [xCenter - balW * 0.4, xCenter, xCenter + balW * 0.4]) {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 3.6), ironMat);
    br.position.set(bx, yFloor - 1.2, depth * 0.42);
    br.rotation.x = 0.68;
    facade.add(br);
  }

  // Top & bottom front rail bars
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.16, 0.16), ironMat);
  topRail.position.set(xCenter, yFloor + railH, depth - 0.1);
  facade.add(topRail);

  const midRail = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.1, 0.1), ironMat);
  midRail.position.set(xCenter, yFloor + railH * 0.5, depth - 0.1);
  facade.add(midRail);

  // Side rails
  for (const sx of [xCenter - balW / 2, xCenter + balW / 2]) {
    const sr = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, depth), ironMat);
    sr.position.set(sx, yFloor + railH, depth / 2);
    facade.add(sr);
  }

  // Vertical balusters
  const count = Math.max(6, Math.floor(balW / 1.1));
  for (let i = 0; i <= count; i++) {
    const bx = xCenter - balW / 2 + (balW * i) / count;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, railH, 0.1), ironMat);
    post.position.set(bx, yFloor + railH / 2, depth - 0.1);
    facade.add(post);
  }
}

/**
 * Adds a projecting 3-sided second-floor canted bay window modeled on the archival
 * "Looking down West Main from Benton Square" photograph (w506 & w601 corners).
 */
function addBayWindow(
  parent: THREE.Group,
  wallMat: THREE.Material,
  trimMat: THREE.Material,
  woodMat: THREE.Material,
  winMat: THREE.Material,
  x: number,
  y: number,
  bayW: number,
  bayH: number,
  proj: number,
  buildingId: string,
  windows: THREE.Mesh[],
): void {
  const bg = new THREE.Group();
  bg.position.set(x, y, 0);

  // Molded corbelled base & projecting cornice cap
  const base = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.5, 0.75, proj + 0.4), trimMat);
  base.position.set(0, -bayH / 2 - 0.35, proj / 2);
  base.castShadow = true;
  bg.add(base);
  const subBase = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.8, 0.65, proj * 0.68), woodMat);
  subBase.position.set(0, -bayH / 2 - 0.95, proj * 0.34);
  bg.add(subBase);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.9, 0.8, proj + 0.65), trimMat);
  cap.position.set(0, bayH / 2 + 0.42, proj / 2 + 0.12);
  cap.castShadow = true;
  bg.add(cap);

  // Main projecting bay body
  const body = new THREE.Mesh(new THREE.BoxGeometry(bayW, bayH, proj), wallMat);
  body.position.set(0, 0, proj / 2);
  body.castShadow = true;
  body.userData.buildingId = buildingId;
  bg.add(body);

  // Dark wood corner mullions framing the bay
  for (const mx of [-bayW / 2, bayW / 2]) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.42, bayH + 0.1, 0.42), woodMat);
    mull.position.set(mx, 0, proj);
    bg.add(mull);
  }

  // Front double window panes
  const frontPaneW = bayW * 0.38;
  for (const fx of [-bayW * 0.23, bayW * 0.23]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(frontPaneW + 0.26, bayH - 1.1, 0.22), woodMat);
    frame.position.set(fx, 0, proj - 0.04);
    bg.add(frame);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(frontPaneW, bayH - 1.4), winMat);
    pane.position.set(fx, 0, proj + 0.09);
    pane.userData.buildingId = buildingId;
    bg.add(pane);
    windows.push(pane);
  }

  // Side windows on left & right faces of the projecting bay
  for (const side of [-1, 1]) {
    const sPane = new THREE.Mesh(new THREE.PlaneGeometry(proj * 0.62, bayH - 1.5), winMat);
    sPane.rotation.y = side * (Math.PI / 2);
    sPane.position.set(side * (bayW / 2 + 0.05), 0, proj * 0.52);
    sPane.userData.buildingId = buildingId;
    bg.add(sPane);
    windows.push(sPane);
  }

  parent.add(bg);
}

export function buildCommercial(spec: BuildingSpec, bank: TextureBank): BuiltBuilding {
  if (spec.id === 'bank') {
    return buildFirstNationalBank(spec, bank);
  }

  const group = new THREE.Group();
  group.name = `building-${spec.id}`;
  group.userData.buildingId = spec.id;

  const w = spec.x1 - spec.x0;
  const d = spec.z1 - spec.z0;
  const h = spec.height;
  const cx = (spec.x0 + spec.x1) / 2;
  const cz = (spec.z0 + spec.z1) / 2;

  const hash = idHash(spec.id);
  const front = frontFor(spec);
  const rot = frontRotY(front);
  const width = Math.abs(front.along1 - front.along0);

  // Photo-authentic brick palette refinement
  const isSwofford = spec.id === 'e1203' || spec.id === 'e1104';
  const isWestMainCorner = spec.id === 'w506' || spec.id === 'w601';
  const isNeCorner = spec.id === 'n101';
  const brickColor = isSwofford ? 0xa34b36 : isWestMainCorner ? 0x6f3126 : spec.brick;

  const wallMat = new THREE.MeshStandardMaterial({
    map: bank.brickFor(brickColor),
    bumpMap: bank.brickBump,
    bumpScale: 0.2,
    roughness: spec.material === 'fireproof' ? 0.68 : 0.85,
    metalness: 0.02,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    map: bank.limestone,
    bumpMap: bank.limestoneBump,
    bumpScale: 0.12,
    roughness: 0.72,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x24211e,
    roughness: 0.48,
    metalness: 0.52,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x3b281c,
    roughness: 0.65,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: bank.roof,
    roughness: 0.84,
  });

  // 1) Main building mass
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.set(cx, h / 2, cz);
  body.castShadow = true;
  body.receiveShadow = true;
  body.userData.buildingId = spec.id;
  group.add(body);

  // Dark flat tar/slate roof deck recessed inside perimeter coping walls
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w - 2.2, 0.5, d - 2.2), roofMat);
  roof.position.set(cx, h + 0.25, cz);
  group.add(roof);

  // Hollow 4-sided perimeter parapet coping
  const pt = 1.2;
  for (const pz of [spec.z0 + pt / 2, spec.z1 - pt / 2]) {
    const pw = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 1.35, pt), trimMat);
    pw.position.set(cx, h + 0.45, pz);
    group.add(pw);
  }
  for (const px of [spec.x0 + pt / 2, spec.x1 - pt / 2]) {
    const pw = new THREE.Mesh(new THREE.BoxGeometry(pt, 1.35, d + 0.2), trimMat);
    pw.position.set(px, h + 0.45, cz);
    group.add(pw);
  }

  // Local facade group centered on the front face (+Z points outward from building front!)
  const facade = new THREE.Group();
  facade.position.copy(placeOnFront(front, (front.along0 + front.along1) / 2, 0, 0));
  facade.rotation.y = rot;
  group.add(facade);

  const windows: THREE.Mesh[] = [];
  const storefronts: THREE.Mesh[] = [];
  const nightGlows: NightGlowEntry[] = [];
  const dressing = getStorefrontConfig(spec);

  // Shared window & themed storefront materials per building
  const useArched = hash % 3 !== 0 || isSwofford;
  const winMat = new THREE.MeshStandardMaterial({
    map: useArched ? bank.archDay : bank.windowDay,
    roughness: 0.3,
  });
  const storeMat = new THREE.MeshStandardMaterial({
    map: bank.storeFor(dressing.theme, false),
    roughness: 0.28,
  });

  // 2) Architectural Roofline: Varied authentic Benton Square cornices & stepped parapets
  const corniceStyle = isWestMainCorner ? 0 : isNeCorner ? 2 : hash % 3;
  // Main projecting cornice shelf
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 1.3, 1.5), trimMat);
  cornice.position.set(0, h + 0.35, 0.55);
  cornice.castShadow = true;
  facade.add(cornice);

  if (corniceStyle === 0 || spec.stories >= 3) {
    // Corbeled dentil-brick / bracketed Victorian Italianate cornice (East Side Street View!)
    const dentilCount = Math.max(5, Math.floor(width / 2.2));
    for (let i = 0; i <= dentilCount; i++) {
      const dx = -width / 2 + 1.0 + ((width - 2.0) * i) / dentilCount;
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.25, 0.95), trimMat);
      br.position.set(dx, h - 0.7, 0.42);
      facade.add(br);
    }
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 1.8, 0.4), wallMat);
    frieze.position.set(0, h - 1.2, 0.16);
    facade.add(frieze);
  } else if (corniceStyle === 1) {
    // Stepped / crenellated Victorian brick parapet with stone coping (West Side Street View!)
    const centerW = Math.min(width * 0.42, 18);
    const stepUp = new THREE.Mesh(new THREE.BoxGeometry(centerW, 2.4, 1.1), wallMat);
    stepUp.position.set(0, h + 1.8, 0.15);
    facade.add(stepUp);
    const stepCap = new THREE.Mesh(new THREE.BoxGeometry(centerW + 0.8, 0.65, 1.45), trimMat);
    stepCap.position.set(0, h + 3.15, 0.25);
    facade.add(stepCap);
    // Corner parapet piers
    for (const sx of [-width / 2 + 1.1, width / 2 - 1.1]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 1.2), trimMat);
      pier.position.set(sx, h + 1.5, 0.2);
      facade.add(pier);
    }
  } else {
    // Classical brick parapet with central stone date plaque
    const para = new THREE.Mesh(new THREE.BoxGeometry(width, 1.8, 0.9), wallMat);
    para.position.set(0, h + 1.5, 0.1);
    facade.add(para);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.5, 1.25), trimMat);
    coping.position.set(0, h + 2.55, 0.2);
    facade.add(coping);
    const dateStone = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.5, 0.45), trimMat);
    dateStone.position.set(0, h - 1.8, 0.22);
    facade.add(dateStone);
  }

  // Edge vertical brick pilasters framing the facade
  for (const sx of [-width / 2 + 0.9, width / 2 - 0.9]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(1.7, h, 0.6), wallMat);
    pil.position.set(sx, h / 2, 0.18);
    facade.add(pil);
  }

  // 3) Ground-Floor 3D Storefront (recessed glazed bays + cast-iron piers + lintel beam)
  const storeH = Math.min(12.2, h - 1.8);
  const bayCount = Math.max(1, Math.min(4, Math.floor(width / 17)));
  const innerW = width - 3.6;
  const bayW = innerW / bayCount;

  // Cast-iron / stone storefront lintel beam separating ground floor from upper stories
  const lintelBeam = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 1.15, 0.95), ironMat);
  lintelBeam.position.set(0, storeH + 0.35, 0.32);
  facade.add(lintelBeam);

  // Cast-iron intermediate piers between storefront bays
  for (let b = 0; b <= bayCount; b++) {
    const px = -innerW / 2 + b * bayW;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.05, storeH, 0.72), ironMat);
    pier.position.set(px, storeH / 2, 0.24);
    facade.add(pier);
  }

  for (let b = 0; b < bayCount; b++) {
    const bx = -innerW / 2 + (b + 0.5) * bayW;
    const glassW = Math.max(4.5, bayW - 1.6);

    // Dark framing box
    const frame = new THREE.Mesh(new THREE.BoxGeometry(glassW + 0.4, storeH - 0.8, 0.35), woodMat);
    frame.position.set(bx, storeH / 2 - 0.1, 0.08);
    facade.add(frame);

    // Display glass + themed merchandise + transom + kickplate texture
    const sf = new THREE.Mesh(new THREE.PlaneGeometry(glassW, storeH - 1.2), storeMat);
    sf.position.set(bx, storeH / 2 - 0.1, 0.28);
    sf.userData.buildingId = spec.id;
    sf.userData.storeTheme = dressing.theme;
    facade.add(sf);
    storefronts.push(sf);

    if (dressing.transomText) {
      addTransomLettering(facade, dressing.transomText, bx, storeH, glassW, nightGlows);
    }
    if (dressing.windowPropKind) {
      addWindowBoxProps(facade, dressing.windowPropKind, bx, storeH, glassW, nightGlows);
    }
  }

  // 4) Upper-Story Recessed Windows, Belt Courses & Swofford Wrought-Iron Balcony
  const upperFloors = Math.max(0, Math.round(spec.stories) - 1);
  if (upperFloors > 0) {
    const startY = storeH + 4.8;
    const topY = h - 4.2;
    const stepY = upperFloors > 1 ? (topY - startY) / (upperFloors - 1) : 0;

    // Horizontal stone belt course on 3-story blocks (Hudson Hotel, Ward Building)
    if (upperFloors >= 2) {
      const belt = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.7, 0.7), trimMat);
      belt.position.set(0, storeH + 1.2 + (topY - storeH) * 0.48, 0.26);
      facade.add(belt);
    }

    const cols = Math.max(2, Math.min(8, Math.floor((width - 4) / 7.2)));
    const span = width - 7.0;
    const winW = Math.min(4.2, (span / cols) * 0.64);
    const winH = Math.min(7.2, Math.max(5.2, (h - storeH - 5) / upperFloors * 0.62));

    for (let f = 0; f < upperFloors; f++) {
      const y = upperFloors === 1 ? (isSwofford ? storeH + 6.4 : (startY + topY) / 2) : startY + f * stepY;
      for (let c = 0; c < cols; c++) {
        const x = cols === 1 ? 0 : -span / 2 + (span * c) / (cols - 1);
        const pane = addUpperWindow(
          facade,
          winMat,
          trimMat,
          ironMat,
          x,
          y,
          winW,
          winH,
          useArched,
          spec.id,
        );
        windows.push(pane);
      }
    }

    // Swofford 1883 signature wrought-iron 2nd-floor balcony & wall lettering!
    if (isSwofford && width >= 18) {
      const balW = Math.min(width * 0.52, 18.5);
      addSwoffordBalcony(facade, ironMat, width * 0.18, storeH + 1.4, balW);
      const swSign = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.min(width * 0.42, 13), 2.1),
        new THREE.MeshStandardMaterial({
          map: signTexture('SWOFFORD  1883', '#8c3f2c', '#e6d8bd'),
          roughness: 0.7,
        }),
      );
      swSign.position.set(-width * 0.22, h - 2.3, 0.28);
      facade.add(swSign);
    }
  }

  // 5) Crisp 1925 Framed Painted Fascia Signboard (with iconic Woolworth crimson-and-gold fascia!)
  if (spec.sign && spec.id !== 'capitol' && !isSwofford) {
    const signW = dressing.isWoolworth ? Math.min(width - 1.2, 32) : Math.min(width - 2.4, 30);
    const signH = dressing.isWoolworth ? 3.35 : 2.8;
    const signY = storeH + (dressing.isWoolworth ? 2.55 : 2.35);

    const frameMat = dressing.isWoolworth
      ? new THREE.MeshStandardMaterial({ color: 0xc89a38, roughness: 0.38, metalness: 0.55 })
      : woodMat;
    const signFrame = new THREE.Mesh(new THREE.BoxGeometry(signW + 0.55, signH + 0.5, 0.48), frameMat);
    signFrame.position.set(0, signY, 0.2);
    facade.add(signFrame);

    let signMat: THREE.MeshStandardMaterial;
    if (dressing.isWoolworth) {
      signMat = new THREE.MeshStandardMaterial({
        map: bank.woolworthSign,
        roughness: 0.38,
        metalness: 0.12,
      });
      nightGlows.push({
        mat: signMat,
        dayIntensity: 0,
        nightIntensity: 0.38,
        nightColor: 0x7c2018,
      });
    } else {
      const signPalettes: Array<[string, string]> = [
        ['#1f1a16', '#f2e0a8'],
        ['#1c2a22', '#f0e2ba'],
        ['#2c1b18', '#f5e6bf'],
        ['#1c2330', '#f0e2ba'],
      ];
      const [bg, fg] = dressing.fasciaPalette ?? signPalettes[hash % signPalettes.length];
      signMat = new THREE.MeshStandardMaterial({
        map: signTexture(dressing.fasciaText ?? spec.sign, bg, fg),
        roughness: 0.48,
      });
    }

    const sign = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), signMat);
    sign.position.set(0, signY, 0.46);
    facade.add(sign);
  }

  // 5b) Projecting Wrought-Iron Hanging Blade Sign (mounted well above head height, y >= 11.2 ft)
  if (dressing.bladeSign) {
    const alongX = (dressing.bladeSign.alongFrac ?? -0.34) * width;
    const bladeY = dressing.bladeSign.vertical ? Math.min(h - 6.5, storeH + 7.5) : storeH + 0.6;
    addHangingBladeSign(facade, dressing.bladeSign, ironMat, alongX, bladeY, nightGlows);
  }

  // 5c) Weathered 1920s Painted-Brick Ghost Signs on exposed upper side walls
  addGhostSigns(group, spec);

  // 6) 3D Slanted Striped Canvas Awning / Canopy with varied period stripes & extension angles
  if (spec.awning || spec.canopy) {
    const awnTextures = [
      bank.awningGreen,
      bank.awningRed,
      bank.awningNavy,
      bank.awningTan,
      bank.awningDark,
    ];
    const awnTex = isWestMainCorner
      ? bank.awningDark
      : dressing.theme === 'saddlery'
        ? bank.awningGreen
        : dressing.theme === 'candy'
          ? bank.awningRed
          : dressing.theme === 'drug' || dressing.theme === 'victrola'
            ? bank.awningNavy
            : awnTextures[hash % awnTextures.length];
    const awnMat = new THREE.MeshStandardMaterial({
      map: awnTex,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    const awnW = width - 1.4;
    const depth = spec.canopy ? 8.2 : 4.9 + (hash % 3) * 0.45;
    const slope = spec.canopy ? 0.14 : 0.30 + (hash % 4) * 0.04;

    const slopeMesh = new THREE.Mesh(new THREE.BoxGeometry(awnW, 0.22, depth), awnMat);
    slopeMesh.position.set(0, storeH + 0.15, depth / 2 + 0.15);
    slopeMesh.rotation.x = slope;
    slopeMesh.castShadow = true;
    facade.add(slopeMesh);

    // Front hanging valence flap
    const dropY = storeH + 0.15 - Math.sin(slope) * (depth / 2) - 0.55;
    const valence = new THREE.Mesh(new THREE.BoxGeometry(awnW, 1.05, 0.16), awnMat);
    valence.position.set(0, dropY, depth + 0.1);
    facade.add(valence);

    // Thin diagonal iron tie-rods supporting the awning
    for (const rx of [-awnW * 0.42, awnW * 0.42]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, depth * 0.9, 5), ironMat);
      rod.position.set(rx, storeH + 1.8, depth * 0.45);
      rod.rotation.x = -0.9;
      facade.add(rod);
    }
  }

  // 7) West Main Corner Archival Polish (w506 & w601): projecting 2nd-floor bay windows + West Main return facade
  if (isWestMainCorner) {
    const bayY = storeH + (h - storeH) * 0.54;
    const bayH = Math.min(8.6, (h - storeH) * 0.62);
    // Projecting 2nd-floor bay window(s) on the Public Square front (+X)
    if (spec.id === 'w506') {
      addBayWindow(facade, wallMat, trimMat, woodMat, winMat, 0, bayY, 9.2, bayH, 2.8, spec.id, windows);
    } else {
      // w601 (Hart Block) has a wide 60 ft front: place two prominent bay windows near the West Main corner & center
      addBayWindow(facade, wallMat, trimMat, woodMat, winMat, width / 2 - 11.5, bayY, 9.6, bayH, 2.8, spec.id, windows);
      addBayWindow(facade, wallMat, trimMat, woodMat, winMat, -width / 2 + 16, bayY, 9.6, bayH, 2.8, spec.id, windows);
    }

    // Wrap-around side facade facing West Main Street (+Z for w506, -Z for w601)
    const sideDir = spec.id === 'w506' ? 1 : -1;
    const sideZ = sideDir === 1 ? spec.z1 : spec.z0;
    const sideFacade = new THREE.Group();
    sideFacade.position.set(cx, 0, sideZ);
    sideFacade.rotation.y = sideDir === 1 ? 0 : Math.PI;
    group.add(sideFacade);

    // Side cornice & decorative dentils along West Main
    const sCorn = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 1.25, 1.4), trimMat);
    sCorn.position.set(0, h + 0.35, 0.5);
    sideFacade.add(sCorn);
    const sDentils = Math.max(6, Math.floor(w / 3.2));
    for (let i = 0; i <= sDentils; i++) {
      const dx = -w / 2 + 1.2 + ((w - 2.4) * i) / sDentils;
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.15, 0.85), trimMat);
      br.position.set(dx, h - 0.65, 0.38);
      sideFacade.add(br);
    }

    // Side storefront bay near the square corner + dark awning
    const cornerOffset = sideDir === 1 ? w / 2 - 14 : -w / 2 + 14;
    const sFrame = new THREE.Mesh(new THREE.BoxGeometry(22, storeH - 0.8, 0.35), woodMat);
    sFrame.position.set(cornerOffset, storeH / 2 - 0.1, 0.08);
    sideFacade.add(sFrame);
    const sGlass = new THREE.Mesh(new THREE.PlaneGeometry(21, storeH - 1.2), storeMat);
    sGlass.position.set(cornerOffset, storeH / 2 - 0.1, 0.28);
    sGlass.userData.buildingId = spec.id;
    sideFacade.add(sGlass);
    storefronts.push(sGlass);

    const sAwnMat = new THREE.MeshStandardMaterial({ map: bank.awningDark, roughness: 0.78, side: THREE.DoubleSide });
    const sAwn = new THREE.Mesh(new THREE.BoxGeometry(23, 0.22, 5.2), sAwnMat);
    sAwn.position.set(cornerOffset, storeH + 0.15, 2.75);
    sAwn.rotation.x = 0.36;
    sideFacade.add(sAwn);
    const sVal = new THREE.Mesh(new THREE.BoxGeometry(23, 1.0, 0.16), sAwnMat);
    sVal.position.set(cornerOffset, storeH - 1.3, 5.25);
    sideFacade.add(sVal);

    // Projecting 2nd-floor bay window along the West Main side elevation + flanking windows
    addBayWindow(sideFacade, wallMat, trimMat, woodMat, winMat, cornerOffset, bayY, 9.6, bayH, 2.8, spec.id, windows);
    const backWinX = sideDir === 1 ? -w / 2 + 14 : w / 2 - 14;
    for (const off of [-6, 6]) {
      const p = addUpperWindow(sideFacade, winMat, trimMat, ironMat, backWinX + off, bayY, 3.8, 6.8, true, spec.id);
      windows.push(p);
    }
  }

  // 8) NE Corner Building Massing Polish (n101 — Abney Drug Co.): corner wrap, tall upper windows & flat parapet cornice
  if (isNeCorner) {
    const westWrap = new THREE.Group();
    westWrap.position.set(spec.x0, 0, cz);
    westWrap.rotation.y = -Math.PI / 2;
    group.add(westWrap);

    // Wrapping flat parapet cornice with stone coping
    const wCorn = new THREE.Mesh(new THREE.BoxGeometry(d + 0.6, 1.3, 1.45), trimMat);
    wCorn.position.set(0, h + 0.35, 0.5);
    westWrap.add(wCorn);
    const wPara = new THREE.Mesh(new THREE.BoxGeometry(d, 1.8, 0.9), wallMat);
    wPara.position.set(0, h + 1.5, 0.1);
    westWrap.add(wPara);
    const wCoping = new THREE.Mesh(new THREE.BoxGeometry(d + 0.5, 0.5, 1.25), trimMat);
    wCoping.position.set(0, h + 2.55, 0.2);
    westWrap.add(wCoping);

    // Wrapping corner storefront display glass on west return (near south corner, +x in westWrap local coords)
    const cOff = d / 2 - 15;
    const wLintel = new THREE.Mesh(new THREE.BoxGeometry(28, 1.1, 0.9), ironMat);
    wLintel.position.set(cOff, storeH + 0.35, 0.32);
    westWrap.add(wLintel);
    const wGlass = new THREE.Mesh(new THREE.PlaneGeometry(24, storeH - 1.2), storeMat);
    wGlass.position.set(cOff, storeH / 2 - 0.1, 0.28);
    wGlass.userData.buildingId = spec.id;
    wGlass.userData.storeTheme = dressing.theme;
    westWrap.add(wGlass);
    storefronts.push(wGlass);

    // Tall 2nd-floor windows along the west side elevation
    const wCols = 5;
    for (let i = 0; i < wCols; i++) {
      const wx = -d / 2 + 10 + (i * (d - 18)) / (wCols - 1);
      const wp = addUpperWindow(westWrap, winMat, trimMat, ironMat, wx, storeH + 7.6, 3.8, 7.6, false, spec.id);
      windows.push(wp);
    }
  }

  return { spec, group, windows, storefronts, wallMats: [wallMat], nightGlows };
}

export function setBuildingNight(built: BuiltBuilding, night: boolean, bank: TextureBank): void {
  const seenWin = new Set<THREE.MeshStandardMaterial>();
  for (const w of built.windows) {
    const mat = w.material as THREE.MeshStandardMaterial;
    if (seenWin.has(mat)) continue;
    seenWin.add(mat);
    const isArch = mat.map === bank.archDay || mat.map === bank.archNight;
    mat.map = isArch
      ? (night ? bank.archNight : bank.archDay)
      : (night ? bank.windowNight : bank.windowDay);
    mat.emissive = new THREE.Color(night ? 0x664411 : 0x000000);
    mat.emissiveIntensity = night ? 0.48 : 0;
    mat.needsUpdate = true;
  }
  const seenStore = new Set<THREE.MeshStandardMaterial>();
  for (const s of built.storefronts) {
    const mat = s.material as THREE.MeshStandardMaterial;
    if (seenStore.has(mat)) continue;
    seenStore.add(mat);
    const theme = (s.userData.storeTheme as StoreTheme | undefined) ?? 'generic';
    mat.map = bank.storeFor(theme, night);
    mat.emissive = new THREE.Color(night ? 0x774a14 : 0x000000);
    mat.emissiveIntensity = night ? 0.56 : 0;
    mat.needsUpdate = true;
  }
  if (built.nightGlows) {
    for (const g of built.nightGlows) {
      g.mat.emissive = new THREE.Color(night ? g.nightColor : g.dayIntensity > 0 ? g.nightColor : 0x000000);
      g.mat.emissiveIntensity = night ? g.nightIntensity : g.dayIntensity;
      g.mat.needsUpdate = true;
    }
  }
}

export function tintBuilding(built: BuiltBuilding, color: number | null): void {
  for (const mat of built.wallMats) {
    mat.emissive = new THREE.Color(color ?? 0x000000);
    mat.emissiveIntensity = color ? 0.28 : 0;
  }
}
