import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { assetUrl } from '../assetUrl';
import { LAYOUT } from '../data/layout';
import { buildRealisticDriver, type RealisticDriverStyle } from './people';
import { contactBlobTexture } from './textures';
import { applyMobileTextureBudget, TIER_BUDGET } from './deviceProfile';

const gltfLoader = new GLTFLoader();
gltfLoader.setMeshoptDecoder(MeshoptDecoder);
let modelTCoupeCache: Promise<GLTF> | null = null;
let modelTTouringCache: Promise<GLTF> | null = null;
let horseCache: Promise<GLTF> | null = null;

export type FordBodyStyle = 'coupe' | 'touring';

function loadModelT(style: FordBodyStyle): Promise<GLTF> {
  if (style === 'touring') {
    if (!modelTTouringCache) {
      modelTTouringCache = gltfLoader.loadAsync(assetUrl('models/model-t-touring.glb'));
    }
    return modelTTouringCache;
  }
  if (!modelTCoupeCache) {
    modelTCoupeCache = gltfLoader.loadAsync(assetUrl('models/model-t-coupe.glb'));
  }
  return modelTCoupeCache;
}

function loadHorse(): Promise<GLTF> {
  if (!horseCache) {
    horseCache = gltfLoader.loadAsync(assetUrl('models/horse.glb'));
  }
  return horseCache;
}

export type VehicleKind = 'touring' | 'sedan' | 'coupe' | 'truck';

export interface BuiltVehicle {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  headlightMats: THREE.MeshStandardMaterial[];
  tailLampMats: THREE.MeshStandardMaterial[];
  headlightBeams?: THREE.Mesh[];
  headlightLight?: THREE.PointLight;
  lastHeadEmissive?: number;
  driverUpdate?: (dt: number) => void;
}

export interface CruisingCar {
  vehicle: BuiltVehicle;
  s: number; // distance along loop in feet
  speed: number; // target speed in ft/s
  currentSpeed: number;
  /** Live world velocity in ft/s (for spatial drive-by audio: Doppler + speed). */
  vx: number;
  vz: number;
}

export interface HorseCart {
  group: THREE.Group;
  mixer: THREE.AnimationMixer | null;
}

export interface VehicleSystem {
  group: THREE.Group;
  parked: BuiltVehicle[];
  cruising: CruisingCar[];
  horseCart: HorseCart;
  loop: LoopPoint[];
  loopLength: number;
}

interface LoopPoint {
  x: number;
  z: number;
  dist: number;
}

const WHEEL_RADIUS = 1.28;

let cachedVehicleShadowMat: THREE.MeshBasicMaterial | null = null;
function addVehicleGroundShadow(group: THREE.Group, len = 11.4, width = 5.2): void {
  if (!cachedVehicleShadowMat) {
    cachedVehicleShadowMat = new THREE.MeshBasicMaterial({
      color: 0x0e0a07,
      map: contactBlobTexture(),
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
    });
  }
  const geo = new THREE.PlaneGeometry(len, width);
  geo.rotateX(-Math.PI / 2);
  const shadow = new THREE.Mesh(geo, cachedVehicleShadowMat);
  shadow.position.set(0, 0.042, 0);
  shadow.renderOrder = 1;
  group.add(shadow);
}
const SPOKE_COUNT = 10;

function makeArtilleryWheel(
  tireMat: THREE.Material,
  woodMat: THREE.Material,
  brassMat: THREE.Material,
  radius = WHEEL_RADIUS,
  width = 0.42,
): THREE.Group {
  const wheel = new THREE.Group();
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 16),
    tireMat,
  );
  tire.rotation.x = Math.PI / 2;
  tire.castShadow = true;
  wheel.add(tire);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, width + 0.03, 14),
    woodMat,
  );
  rim.rotation.x = Math.PI / 2;
  wheel.add(rim);

  const innerCut = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.66, radius * 0.66, width + 0.05, 14),
    tireMat,
  );
  innerCut.rotation.x = Math.PI / 2;
  // Use spokes visibly protruding on both faces
  for (let i = 0; i < SPOKE_COUNT; i++) {
    const a = (i / SPOKE_COUNT) * Math.PI * 2;
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, radius * 1.48, width * 0.55),
      woodMat,
    );
    spoke.rotation.z = a;
    wheel.add(spoke);
  }
  // Suppress unused variable by not adding innerCut (spokes look cleaner against dark rim)
  void innerCut;

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, width + 0.14, 10),
    brassMat,
  );
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  return wheel;
}

function build1920sCar(kind: VehicleKind, bodyColor: number, withPointLight = false): BuiltVehicle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const headlightMats: THREE.MeshStandardMaterial[] = [];
  const tailLampMats: THREE.MeshStandardMaterial[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.22,
    metalness: 0.36,
    envMapIntensity: 1.15,
  });
  const fenderMat = new THREE.MeshStandardMaterial({
    color: 0x141518,
    roughness: 0.24,
    metalness: 0.38,
    envMapIntensity: 1.1,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.92 });
  const woodWheelMat = new THREE.MeshStandardMaterial({ color: 0x5c3e24, roughness: 0.68 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc8a252,
    roughness: 0.22,
    metalness: 0.86,
    envMapIntensity: 1.25,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x202226,
    roughness: 0.42,
    metalness: 0.45,
    envMapIntensity: 0.95,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x8ea8b8,
    roughness: 0.08,
    metalness: 0.24,
    envMapIntensity: 1.15,
    transparent: true,
    opacity: 0.58,
  });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x2e211a, roughness: 0.85 });
  const canvasMat = new THREE.MeshStandardMaterial({ color: 0x2a2722, roughness: 0.92 });
  const woodBedMat = new THREE.MeshStandardMaterial({ color: 0x765536, roughness: 0.86 });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf4ecd8,
    emissive: 0xffd27a,
    emissiveIntensity: 0.05,
    roughness: 0.2,
  });
  headlightMats.push(headlightMat);

  const tailLampMat = new THREE.MeshStandardMaterial({
    color: 0x6a1818,
    emissive: 0xff2a1a,
    emissiveIntensity: 0.05,
    roughness: 0.3,
  });
  tailLampMats.push(tailLampMat);

  const isTruck = kind === 'truck';
  const wheelBaseHalf = isTruck ? 4.6 : 4.15;
  const trackHalf = 2.38;

  addVehicleGroundShadow(group, isTruck ? 13.4 : 11.4, isTruck ? 5.8 : 5.2);
  // Chassis frame rails
  const chassisLen = isTruck ? 12.6 : 11.2;
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(chassisLen, 0.45, 3.3),
    fenderMat,
  );
  chassis.position.set(isTruck ? -0.3 : 0, 1.35, 0);
  chassis.castShadow = true;
  group.add(chassis);

  // Running boards (between front and rear wheels)
  for (const sz of [-1, 1]) {
    const rb = new THREE.Mesh(
      new THREE.BoxGeometry(isTruck ? 5.2 : 5.4, 0.16, 0.72),
      fenderMat,
    );
    rb.position.set(isTruck ? 0.9 : 0.1, 1.22, sz * 2.38);
    rb.castShadow = true;
    group.add(rb);

    // Front curved fender (3 segments forming a period arch)
    const ffFront = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.82), fenderMat);
    ffFront.position.set(wheelBaseHalf + 0.9, 2.25, sz * 2.38);
    ffFront.rotation.z = -0.58;
    group.add(ffFront);

    const ffTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.82), fenderMat);
    ffTop.position.set(wheelBaseHalf - 0.1, 2.7, sz * 2.38);
    group.add(ffTop);

    const ffBack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.82), fenderMat);
    ffBack.position.set(wheelBaseHalf - 1.25, 2.0, sz * 2.38);
    ffBack.rotation.z = 0.75;
    group.add(ffBack);

    // Rear curved fender
    const rfFront = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.14, 0.82), fenderMat);
    rfFront.position.set(-wheelBaseHalf + 1.25, 2.0, sz * 2.38);
    rfFront.rotation.z = -0.75;
    group.add(rfFront);

    const rfTop = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.82), fenderMat);
    rfTop.position.set(-wheelBaseHalf + 0.1, 2.7, sz * 2.38);
    group.add(rfTop);

    const rfBack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.82), fenderMat);
    rfBack.position.set(-wheelBaseHalf - 0.95, 2.25, sz * 2.38);
    rfBack.rotation.z = 0.55;
    group.add(rfBack);
  }

  // Tall upright brass/black radiator shell (+X is front of car)
  const radX = wheelBaseHalf + 0.55;
  const radiator = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 2.35, 2.05),
    darkTrimMat,
  );
  radiator.position.set(radX, 2.58, 0);
  radiator.castShadow = true;
  group.add(radiator);

  const radBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 2.42, 2.12),
    brassMat,
  );
  radBezel.position.set(radX - 0.04, 2.58, 0);
  group.add(radBezel);

  const radCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 2.0, 1.72),
    new THREE.MeshStandardMaterial({ color: 0x1e1d1a, roughness: 0.85 }),
  );
  radCore.position.set(radX + 0.2, 2.54, 0);
  group.add(radCore);

  const radCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.22, 8),
    brassMat,
  );
  radCap.position.set(radX, 3.88, 0);
  group.add(radCap);

  // Tapered narrow hood
  const hoodLen = 3.25;
  const hoodX = radX - hoodLen * 0.5 - 0.15;
  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(hoodLen, 1.9, 2.18),
    bodyMat,
  );
  hood.position.set(hoodX, 2.68, 0);
  hood.castShadow = true;
  group.add(hood);

  // Rounded hood crown
  const hoodTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06, 1.06, hoodLen, 12, 1, false, 0, Math.PI),
    bodyMat,
  );
  hoodTop.rotation.z = Math.PI / 2;
  hoodTop.rotation.x = Math.PI / 2;
  hoodTop.scale.set(1, 1, 0.32);
  hoodTop.position.set(hoodX, 3.55, 0);
  group.add(hoodTop);

  // Front bumper bar
  const bumper = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.28, 4.9),
    darkTrimMat,
  );
  bumper.position.set(radX + 0.95, 1.65, 0);
  group.add(bumper);

  // Round glass headlights with brass rims
  for (const sz of [-1, 1]) {
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.26, 0.52, 12),
      fenderMat,
    );
    housing.rotation.z = Math.PI / 2;
    housing.position.set(radX + 0.35, 2.9, sz * 1.48);
    group.add(housing);

    const bezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.39, 0.39, 0.1, 12),
      brassMat,
    );
    bezel.rotation.z = Math.PI / 2;
    bezel.position.set(radX + 0.6, 2.9, sz * 1.48);
    group.add(bezel);

    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.06, 12),
      headlightMat,
    );
    lens.rotation.z = Math.PI / 2;
    lens.position.set(radX + 0.64, 2.9, sz * 1.48);
    group.add(lens);
  }

  let headlightLight: THREE.PointLight | undefined;
  if (withPointLight) {
    headlightLight = new THREE.PointLight(0xffd788, 0, 26, 1.8);
    headlightLight.position.set(radX + 2.2, 2.7, 0);
    group.add(headlightLight);
  }

  // Cowl / firewall behind hood
  const cowlX = hoodX - hoodLen * 0.5 - 0.55;
  const cowl = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 2.05, 3.65),
    bodyMat,
  );
  cowl.position.set(cowlX, 2.78, 0);
  cowl.castShadow = true;
  group.add(cowl);

  // Body & cabin by vehicle kind
  if (kind === 'touring') {
    // Open touring tub
    const tubLen = 5.4;
    const tubX = cowlX - tubLen * 0.5 - 0.35;
    // Lower side panels & back
    const tubFloor = new THREE.Mesh(new THREE.BoxGeometry(tubLen, 0.75, 3.9), bodyMat);
    tubFloor.position.set(tubX, 2.0, 0);
    tubFloor.castShadow = true;
    group.add(tubFloor);

    for (const sz of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(tubLen, 1.35, 0.28), bodyMat);
      side.position.set(tubX, 3.0, sz * 1.84);
      side.castShadow = true;
      group.add(side);
    }
    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.45, 3.9), bodyMat);
    rearWall.position.set(tubX - tubLen * 0.5 + 0.15, 3.05, 0);
    group.add(rearWall);

    // Bench seats
    const frontSeat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 3.4), seatMat);
    frontSeat.position.set(tubX + 1.4, 2.85, 0);
    group.add(frontSeat);
    const rearSeat = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.2, 3.4), seatMat);
    rearSeat.position.set(tubX - 1.5, 2.95, 0);
    group.add(rearSeat);

    // Folded canvas top resting at the rear
    const foldedTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.72, 4.05), canvasMat);
    foldedTop.position.set(tubX - tubLen * 0.5 - 0.2, 3.95, 0);
    foldedTop.castShadow = true;
    group.add(foldedTop);

    // Upright brass-framed windshield
    const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.75, 3.6), darkTrimMat);
    wsFrame.position.set(cowlX - 0.45, 4.55, 0);
    group.add(wsFrame);
    const wsGlass = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.5, 3.32), glassMat);
    wsGlass.position.set(cowlX - 0.45, 4.55, 0);
    group.add(wsGlass);

    // Steering column & wooden wheel
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 6), darkTrimMat);
    col.position.set(cowlX - 0.75, 3.65, -0.82);
    col.rotation.z = 0.75;
    group.add(col);
    const sw = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 6, 14), woodWheelMat);
    sw.position.set(cowlX - 1.25, 4.15, -0.82);
    sw.rotation.y = Math.PI / 2;
    sw.rotation.x = 0.75;
    group.add(sw);
  } else if (kind === 'sedan' || kind === 'coupe') {
    const isCoupe = kind === 'coupe';
    const cabLen = isCoupe ? 3.5 : 5.4;
    const cabX = cowlX - cabLen * 0.5 - 0.35;

    // Lower body
    const lower = new THREE.Mesh(new THREE.BoxGeometry(cabLen, 2.05, 4.0), bodyMat);
    lower.position.set(cabX, 2.75, 0);
    lower.castShadow = true;
    group.add(lower);

    // Upright tall greenhouse cabin
    const winH = 2.05;
    const winY = 4.78;
    const winCore = new THREE.Mesh(
      new THREE.BoxGeometry(cabLen - 0.3, winH, 3.75),
      glassMat,
    );
    winCore.position.set(cabX, winY, 0);
    group.add(winCore);

    // Corner & center vertical pillars
    const pillarXs = isCoupe
      ? [cabX + cabLen * 0.5 - 0.14, cabX - cabLen * 0.5 + 0.14]
      : [cabX + cabLen * 0.5 - 0.14, cabX + 0.2, cabX - cabLen * 0.5 + 0.14];
    for (const px of pillarXs) {
      for (const sz of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, winH + 0.1, 0.24), bodyMat);
        p.position.set(px, winY, sz * 1.85);
        group.add(p);
      }
    }
    // Solid rear panel
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.28, winH + 0.1, 3.92), bodyMat);
    backPanel.position.set(cabX - cabLen * 0.5 + 0.14, winY, 0);
    group.add(backPanel);

    // Flat 1920s roof with subtle sun visor over windshield
    const roof = new THREE.Mesh(new THREE.BoxGeometry(cabLen + 0.35, 0.28, 4.18), canvasMat);
    roof.position.set(cabX + 0.1, winY + winH * 0.5 + 0.12, 0);
    roof.castShadow = true;
    group.add(roof);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 3.85), fenderMat);
    visor.position.set(cabX + cabLen * 0.5 + 0.38, winY + winH * 0.5 - 0.08, 0);
    visor.rotation.z = -0.35;
    group.add(visor);

    // Coupe rear turtledeck trunk
    if (isCoupe) {
      const trunk = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.55, 3.55), bodyMat);
      trunk.position.set(cabX - cabLen * 0.5 - 1.0, 2.55, 0);
      trunk.castShadow = true;
      group.add(trunk);
    }
  } else {
    // 1920s Model TT Flatbed / Stake Delivery Truck
    const cabLen = 2.6;
    const cabX = cowlX - cabLen * 0.5 - 0.3;
    const cabLower = new THREE.Mesh(new THREE.BoxGeometry(cabLen, 2.0, 3.8), bodyMat);
    cabLower.position.set(cabX, 2.75, 0);
    cabLower.castShadow = true;
    group.add(cabLower);

    const cabWin = new THREE.Mesh(new THREE.BoxGeometry(cabLen - 0.25, 1.95, 3.55), glassMat);
    cabWin.position.set(cabX, 4.72, 0);
    group.add(cabWin);

    for (const px of [cabX + cabLen * 0.5 - 0.12, cabX - cabLen * 0.5 + 0.12]) {
      for (const sz of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.05, 0.22), bodyMat);
        p.position.set(px, 4.72, sz * 1.75);
        group.add(p);
      }
    }
    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(cabLen + 0.45, 0.26, 4.05), canvasMat);
    cabRoof.position.set(cabX + 0.1, 5.82, 0);
    cabRoof.castShadow = true;
    group.add(cabRoof);

    // Wooden stake flatbed
    const bedLen = 5.4;
    const bedX = cabX - cabLen * 0.5 - bedLen * 0.5 - 0.15;
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(bedLen, 0.32, 4.7), woodBedMat);
    bedFloor.position.set(bedX, 2.38, 0);
    bedFloor.castShadow = true;
    group.add(bedFloor);

    // Stake side rails
    for (const sz of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const sx = bedX - bedLen * 0.45 + (i / 4) * bedLen * 0.9;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.15, 0.14), woodBedMat);
        post.position.set(sx, 3.55, sz * 2.24);
        group.add(post);
      }
      for (const ry of [3.05, 3.7, 4.35]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(bedLen - 0.1, 0.18, 0.1), woodBedMat);
        rail.position.set(bedX, ry, sz * 2.24);
        group.add(rail);
      }
    }
    // Cargo crates in truck bed
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x9c7b52, roughness: 0.9 });
    const crate1 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, 1.6), crateMat);
    crate1.position.set(bedX + 1.0, 3.24, -0.65);
    crate1.castShadow = true;
    group.add(crate1);
    const crate2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.4), crateMat);
    crate2.position.set(bedX - 0.9, 3.09, 0.55);
    crate2.rotation.y = 0.22;
    crate2.castShadow = true;
    group.add(crate2);
  }

  // Rear-mounted spare tire (on passenger cars)
  const rearX = isTruck ? -6.55 : -5.68;
  if (!isTruck) {
    const spare = makeArtilleryWheel(tireMat, woodWheelMat, brassMat, WHEEL_RADIUS * 0.92, 0.36);
    spare.rotation.y = Math.PI / 2;
    spare.position.set(rearX - 0.2, 2.7, 0);
    group.add(spare);
  }

  // Tiny red tail lamp at rear left
  const tailHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 8), fenderMat);
  tailHousing.rotation.z = Math.PI / 2;
  tailHousing.position.set(rearX - 0.05, 2.1, -1.35);
  group.add(tailHousing);

  const tailLens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 8), tailLampMat);
  tailLens.rotation.z = Math.PI / 2;
  tailLens.position.set(rearX - 0.17, 2.1, -1.35);
  group.add(tailLens);

  // 4 spoked artillery wheels
  const wheelCoords: Array<[number, number]> = [
    [wheelBaseHalf, -trackHalf],
    [wheelBaseHalf, trackHalf],
    [-wheelBaseHalf, -trackHalf],
    [-wheelBaseHalf, trackHalf],
  ];
  for (const [wx, wz] of wheelCoords) {
    const w = makeArtilleryWheel(tireMat, woodWheelMat, brassMat);
    w.position.set(wx, WHEEL_RADIUS, wz);
    group.add(w);
    wheels.push(w);
  }

  return { group, wheels, headlightMats, tailLampMats, headlightLight };
}


function buildModelTGlb(
  bodyColor: number,
  withPointLight = false,
  driverStyle?: RealisticDriverStyle,
  bodyStyle: FordBodyStyle = 'coupe',
): BuiltVehicle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const headlightMats: THREE.MeshStandardMaterial[] = [];
  const tailLampMats: THREE.MeshStandardMaterial[] = [];
  const headlightBeams: THREE.Mesh[] = [];

  const isTouring = bodyStyle === 'touring';
  addVehicleGroundShadow(group, isTouring ? 11.6 : 11.0, 5.2);
  const headX = isTouring ? 4.76 : 4.56;
  const headY = isTouring ? 2.85 : 2.88;
  const headZ = isTouring ? 1.34 : 1.60;

  // Subtle warm evening headlight glow cones (+X is forward)
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe4a8,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const sz of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.38, 7.4, 12, 1, true), beamMat);
    beam.rotation.z = Math.PI / 2;
    beam.position.set(headX + 3.7, headY - 0.12, sz * headZ);
    beam.visible = false;
    group.add(beam);
    headlightBeams.push(beam);
  }

  // For the Coupe (single PBR atlas), add flush warm-glass round headlamp lenses aligned to its headlamps
  if (!isTouring) {
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xfff0c8,
      emissive: 0xffcf70,
      emissiveIntensity: 0.05,
      roughness: 0.18,
      metalness: 0.1,
    });
    headlightMats.push(lensMat);
    for (const sz of [-1, 1]) {
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.08, 16), lensMat);
      lens.rotation.z = Math.PI / 2;
      lens.position.set(headX, headY, sz * headZ);
      group.add(lens);
    }
  }

  // Rear red tail lamp (-X)
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xaa2020,
    emissive: 0xff2820,
    emissiveIntensity: 0.05,
    roughness: 0.25,
  });
  tailLampMats.push(tailMat);
  const tailLamp = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), tailMat);
  tailLamp.position.set(isTouring ? -5.35 : -5.18, 2.15, -1.48);
  group.add(tailLamp);

  let headlightLight: THREE.PointLight | undefined;
  if (withPointLight) {
    headlightLight = new THREE.PointLight(0xffd27a, 0, 32, 1.5);
    headlightLight.position.set(headX + 2.6, headY, 0);
    group.add(headlightLight);
  }

  const built: BuiltVehicle = {
    group,
    wheels,
    headlightMats,
    tailLampMats,
    headlightBeams,
    headlightLight,
    lastHeadEmissive: 0.05,
  };

  void loadModelT(bodyStyle).then((gltf) => {
    const clone = gltf.scene.clone(true);

    // Subtle period 1925 Ford enamel tinting (Japan Black, Brewster Green, Dark Maroon)
    const isGreen = bodyColor === 0x17291f;
    const isMaroon = bodyColor === 0x331518;

    clone.traverse((obj) => {
      if (obj.name && obj.name.startsWith('wheel_')) {
        wheels.push(obj);
      }
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const remap = (origMat: THREE.Material): THREE.Material => {
        const m = origMat.clone() as THREE.MeshStandardMaterial;
        const n = (m.name || '').trim();
        if (isTouring) {
          if (n === 'body_true') {
            m.color.setHex(isGreen ? 0x355c44 : isMaroon ? 0x6e2830 : 0x202228);
            m.roughness = 0.22;
            m.metalness = 0.36;
            m.envMapIntensity = 1.15;
          } else if (n === 'headlight_lens') {
            m.color.setHex(0xfff0c8);
            m.emissive = new THREE.Color(0xffcf70);
            m.emissiveIntensity = built.lastHeadEmissive ?? 0.05;
            m.roughness = 0.14;
            m.envMapIntensity = 1.0;
            headlightMats.push(m);
          } else if (n === 'windshield_glass') {
            m.color.setHex(0xd2e2e6);
            m.transparent = true;
            m.opacity = driverStyle ? 0.20 : 0.32;
            m.roughness = 0.08;
            m.metalness = 0.24;
            m.envMapIntensity = 1.15;
          } else {
            m.envMapIntensity = 0.95;
          }
        } else {
          // 1925 Ford Model T Coupe PBR atlas (sleek Japan Black enamel with crisp specular reflection)
          if (isGreen) m.color.setHex(0xd6f0de);
          else if (isMaroon) m.color.setHex(0xf2d0d6);
          else m.color.setHex(0xffffff);
          m.envMapIntensity = 1.1;
        }
        return m;
      };

      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(remap)
        : remap(mesh.material);
    });

    applyMobileTextureBudget(clone, TIER_BUDGET.vehicleTexDim, true);
    // Both GLBs are pre-grounded at exact vertex minY = 0; add +0.02 ft so tires kiss the brick cleanly
    clone.position.y = 0.02;
    group.add(clone);
  });

  // Seated 1925 driver ONLY in moving Model Ts (parked cars remain empty)
  if (driverStyle) {
    const driver = buildRealisticDriver(driverStyle, bodyStyle);
    group.add(driver.group);
    built.driverUpdate = driver.update;
  }

  return built;
}

function buildHorseDrawnCart(): HorseCart {
  const group = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6e4e32, roughness: 0.9 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4b3420, roughness: 0.88 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x262628, roughness: 0.65, metalness: 0.55 });
  const sackMat = new THREE.MeshStandardMaterial({ color: 0xb59b72, roughness: 0.95 });
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x8f6e48, roughness: 0.9 });
  const harnessMat = new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 0.7 });

  // ---- Wooden Farm Wagon / Cart (centered around x = -3.8) ----
  const cartX = -3.8;
  const bedLen = 7.4;
  const bedW = 4.2;
  const bedY = 2.65;

  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(bedLen, 0.28, bedW), woodMat);
  bedFloor.position.set(cartX, bedY, 0);
  bedFloor.castShadow = true;
  group.add(bedFloor);

  // Slatted wooden side panels
  for (const sz of [-1, 1]) {
    for (const ry of [0.42, 0.92, 1.42]) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(bedLen, 0.32, 0.14), woodMat);
      plank.position.set(cartX, bedY + ry, sz * (bedW * 0.5 - 0.08));
      plank.castShadow = true;
      group.add(plank);
    }
    for (let i = 0; i < 4; i++) {
      const px = cartX - bedLen * 0.44 + (i / 3) * bedLen * 0.88;
      const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.7, 0.18), darkWoodMat);
      cleat.position.set(px, bedY + 0.85, sz * (bedW * 0.5 + 0.02));
      group.add(cleat);
    }
  }
  // Front & tailgate boards
  for (const fx of [cartX + bedLen * 0.5 - 0.08, cartX - bedLen * 0.5 + 0.08]) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.45, bedW - 0.12), woodMat);
    board.position.set(fx, bedY + 0.82, 0);
    group.add(board);
  }

  // Driver's bench seat at front of wagon
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, bedW - 0.2), darkWoodMat);
  seat.position.set(cartX + bedLen * 0.36, bedY + 1.85, 0);
  seat.castShadow = true;
  group.add(seat);
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, bedW - 0.3), darkWoodMat);
  seatBack.position.set(cartX + bedLen * 0.36 - 0.5, bedY + 2.25, 0);
  group.add(seatBack);

  // Burlap grain sacks & produce crate in cart bed
  const sack1 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), sackMat);
  sack1.scale.set(1.25, 0.72, 0.85);
  sack1.position.set(cartX - 1.1, bedY + 0.72, -0.7);
  sack1.castShadow = true;
  group.add(sack1);

  const sack2 = new THREE.Mesh(new THREE.SphereGeometry(0.88, 10, 8), sackMat);
  sack2.scale.set(1.2, 0.68, 0.88);
  sack2.position.set(cartX - 1.5, bedY + 0.68, 0.85);
  sack2.rotation.y = 0.4;
  sack2.castShadow = true;
  group.add(sack2);

  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 1.45), crateMat);
  crate.position.set(cartX + 0.65, bedY + 0.72, 0.55);
  crate.castShadow = true;
  group.add(crate);

  // Tall wooden spoked wagon wheels (rear slightly taller than front)
  const makeWagonWheel = (radius: number) => {
    const wg = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.12, 8, 20), ironMat);
    rim.castShadow = true;
    wg.add(rim);
    const felloe = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.14, 0.1, 8, 20), woodMat);
    wg.add(felloe);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.08, radius * 1.88, 0.08), woodMat);
      sp.rotation.z = a;
      wg.add(sp);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.52, 10), darkWoodMat);
    hub.rotation.x = Math.PI / 2;
    wg.add(hub);
    return wg;
  };

  const frontR = 1.68;
  const rearR = 2.02;
  for (const sz of [-1, 1]) {
    const fw = makeWagonWheel(frontR);
    fw.position.set(cartX + 2.35, frontR, sz * 2.42);
    group.add(fw);

    const rw = makeWagonWheel(rearR);
    rw.position.set(cartX - 2.35, rearR, sz * 2.42);
    group.add(rw);
  }
  // Axles
  const fAxle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 5.0), darkWoodMat);
  fAxle.position.set(cartX + 2.35, frontR, 0);
  group.add(fAxle);
  const rAxle = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 5.0), darkWoodMat);
  rAxle.position.set(cartX - 2.35, rearR, 0);
  group.add(rAxle);

  // Twin wooden shafts extending forward to the hitched horse
  for (const sz of [-1, 1]) {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 0.14), darkWoodMat);
    shaft.position.set(cartX + bedLen * 0.5 + 3.2, 2.95, sz * 1.18);
    shaft.rotation.z = 0.07;
    shaft.castShadow = true;
    group.add(shaft);
  }

  // ---- Hitched Rigged Bay Horse (horse.glb, centered at x = +3.6, facing +X) ----
  const horseX = 3.6;
  const horseGroup = new THREE.Group();
  horseGroup.position.set(horseX, 0, 0);
  group.add(horseGroup);

  // Leather harness traces connecting horse shoulders to the cart singletree & reins to driver bench
  for (const sz of [-1, 1]) {
    const trace = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 0.06), harnessMat);
    trace.position.set(2.2, 3.1, sz * 0.98);
    trace.rotation.z = 0.1;
    group.add(trace);

    const rein = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.05, 0.05), harnessMat);
    rein.position.set(2.6, 4.55, sz * 0.52);
    rein.rotation.z = 0.06;
    group.add(rein);
  }
  const singletree = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 2.5), darkWoodMat);
  singletree.position.set(cartX + bedLen * 0.5 + 0.35, 2.8, 0);
  group.add(singletree);

  const horseCart: HorseCart = { group, mixer: null };

  void loadHorse().then((gltf) => {
    const clone = SkeletonUtils.clone(gltf.scene);
    clone.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
    });

    const mixer = new THREE.AnimationMixer(clone);
    const clips = gltf.animations;
    const idleClip =
      clips.find((c) => /\|idle$/i.test(c.name)) ??
      clips.find((c) => /idle/i.test(c.name)) ??
      clips[0];
    if (idleClip) {
      const act = mixer.clipAction(idleClip);
      act.timeScale = 0.85;
      act.play();
      mixer.update(0.1);
    }

    // Measure skinned bbox in Idle pose to plant hooves squarely on the brick street (y = 0)
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    clone.traverse((o) => {
      const sm = o as THREE.SkinnedMesh;
      if (sm.isMesh || sm.isSkinnedMesh) {
        const pos = sm.geometry.attributes.position;
        if (!pos) return;
        for (let i = 0; i < pos.count; i += 2) {
          sm.getVertexPosition(i, v);
          v.applyMatrix4(sm.matrixWorld);
          box.expandByPoint(v);
        }
      }
    });

    // Scale to ~5.2 ft shoulder height / ~6.5 ft ear tips / ~7.6 ft nose-to-tail
    const scale = 1.34;
    const wrapper = new THREE.Group();
    wrapper.rotation.y = Math.PI / 2; // horse.glb faces +Z; rotate to face +X in cart shafts
    wrapper.scale.setScalar(scale);
    wrapper.position.y = -box.min.y * scale;
    wrapper.add(clone);
    horseGroup.add(wrapper);

    horseCart.mixer = mixer;
  });

  return horseCart;
}

function buildSquareRoadLoop(): { loop: LoopPoint[]; loopLength: number } {
  // Counterclockwise traffic loop through the middle of each widened brick Square roadway,
  // between the parked cars along the storefront curbs and those along the Courthouse island.
  const xW = (LAYOUT.westFront + LAYOUT.sidewalk + LAYOUT.lawnWest) / 2;
  const xE = (LAYOUT.eastFront - LAYOUT.sidewalk + LAYOUT.lawnEast) / 2;
  const zN = (LAYOUT.northFront + LAYOUT.sidewalk + LAYOUT.lawnNorth) / 2;
  const zS = (LAYOUT.southFront - LAYOUT.sidewalk + LAYOUT.lawnSouth) / 2;
  const r = 14;

  const raw: Array<[number, number]> = [];
  const pushArc = (cx: number, cz: number, a0: number, a1: number, steps = 8) => {
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      raw.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
  };

  // SE corner (turning from East to North)
  pushArc(xE - r, zS - r, Math.PI / 2, 0);
  // NE corner (turning from North to West)
  pushArc(xE - r, zN + r, 0, -Math.PI / 2);
  // NW corner (turning from West to South)
  pushArc(xW + r, zN + r, -Math.PI / 2, -Math.PI);
  // SW corner (turning from South to East)
  pushArc(xW + r, zS - r, Math.PI, Math.PI / 2);

  const loop: LoopPoint[] = [];
  let total = 0;
  for (let i = 0; i < raw.length; i++) {
    const [x, z] = raw[i];
    if (i > 0) {
      const [px, pz] = raw[i - 1];
      total += Math.hypot(x - px, z - pz);
    }
    loop.push({ x, z, dist: total });
  }
  const last = raw[raw.length - 1];
  const first = raw[0];
  total += Math.hypot(first[0] - last[0], first[1] - last[1]);
  return { loop, loopLength: total };
}

function sampleLoop(
  loop: LoopPoint[],
  loopLength: number,
  s: number,
): { x: number; z: number; yaw: number } {
  const d = ((s % loopLength) + loopLength) % loopLength;
  let i = 0;
  while (i < loop.length - 1 && loop[i + 1].dist < d) i++;
  const a = loop[i];
  const b = loop[(i + 1) % loop.length];
  const segLen = i === loop.length - 1 ? loopLength - a.dist : b.dist - a.dist;
  const f = segLen > 0.0001 ? (d - a.dist) / segLen : 0;
  const x = a.x + (b.x - a.x) * f;
  const z = a.z + (b.z - a.z) * f;
  // Car's front is +X in local space; rotation.y = atan2(-dz, dx) aligns +X with (dx, dz)
  const yaw = Math.atan2(-(b.z - a.z), b.x - a.x);
  return { x, z, yaw };
}

type StorefrontSide = 'north' | 'south' | 'east' | 'west';

/** Conservative local bounds of the existing models, including lamps and bumpers.
 * Every vehicle's front (radiator, or the horse) is along local +X. */
const PARKING_FOOTPRINTS: Record<
  VehicleKind | 'cart',
  { rear: number; front: number; halfWidth: number }
> = {
  coupe: { rear: -5.35, front: 4.9, halfWidth: 2.95 },
  sedan: { rear: -5.35, front: 4.9, halfWidth: 2.95 },
  touring: { rear: -5.52, front: 5.42, halfWidth: 2.81 },
  truck: { rear: -7.27, front: 6.23, halfWidth: 2.81 },
  cart: { rear: -8.32, front: 8.45, halfWidth: 2.72 }, // includes room for the horse's idle motion
};

/** Period angled parking: turn right with the counterclockwise traffic toward the storefront,
 * and place the full rotated footprint just off the curb face. */
function angledParking(
  side: StorefrontSide,
  along: number,
  kind: VehicleKind | 'cart',
  angleDeg: number,
): { x: number; z: number; yaw: number } {
  // Road-facing curb coordinates, direction into the roadway, and traffic heading.
  // West and east curb stones extend 0.9 ft beyond the sidewalk; north and south stones
  // lie within it (see streetscape.ts).
  const curbs = {
    north: { x: along, z: LAYOUT.northFront + LAYOUT.sidewalk, roadX: 0, roadZ: 1, trafficYaw: Math.PI },
    south: { x: along, z: LAYOUT.southFront - LAYOUT.sidewalk, roadX: 0, roadZ: -1, trafficYaw: 0 },
    west: { x: LAYOUT.westFront + LAYOUT.sidewalk + 0.9, z: along, roadX: 1, roadZ: 0, trafficYaw: -Math.PI / 2 },
    east: { x: LAYOUT.eastFront - LAYOUT.sidewalk - 0.9, z: along, roadX: -1, roadZ: 0, trafficYaw: Math.PI / 2 },
  };
  const { x, z, roadX, roadZ, trafficYaw } = curbs[side];
  const yaw = trafficYaw - (angleDeg * Math.PI) / 180;
  const f = PARKING_FOOTPRINTS[kind];
  let towardCurb = -Infinity;
  for (const lx of [f.rear, f.front]) {
    for (const lz of [-f.halfWidth, f.halfWidth]) {
      const dx = Math.cos(yaw) * lx + Math.sin(yaw) * lz;
      const dz = -Math.sin(yaw) * lx + Math.cos(yaw) * lz;
      towardCurb = Math.max(towardCurb, -(dx * roadX + dz * roadZ));
    }
  }
  const curbGap = 0.8;
  const offset = towardCurb + curbGap;
  return { x: x + roadX * offset, z: z + roadZ * offset, yaw };
}

type IslandSide = 'north' | 'south' | 'east' | 'west';

/**
 * Angled nose-in parking along the Courthouse island curbs, as seen in the later aerial postcard
 * of the Square (angled rows on both the storefront curbs and the courthouse curb).
 * The nose points at the island curb, slanted the same way as the storefront rows on that side of
 * the Square (each car's tail swings toward the direction traffic arrives from).
 */
function angledIslandParking(
  side: IslandSide,
  along: number,
  kind: VehicleKind,
  angleDeg: number,
): { x: number; z: number; yaw: number } {
  // Road-facing island edge, direction from the island out into the roadway, and nose heading.
  const edges = {
    north: { x: along, z: LAYOUT.lawnNorth, roadX: 0, roadZ: -1, noseYaw: -Math.PI / 2 },
    south: { x: along, z: LAYOUT.lawnSouth, roadX: 0, roadZ: 1, noseYaw: Math.PI / 2 },
    west: { x: LAYOUT.lawnWest, z: along, roadX: -1, roadZ: 0, noseYaw: 0 },
    east: { x: LAYOUT.lawnEast, z: along, roadX: 1, roadZ: 0, noseYaw: Math.PI },
  };
  const { x, z, roadX, roadZ, noseYaw } = edges[side];
  // Slant matches the storefront rows: north/south rows lean with +X, west/east rows lean with +Z.
  const slant = ((90 - angleDeg) * Math.PI) / 180;
  const yaw = noseYaw - slant;
  const f = PARKING_FOOTPRINTS[kind];
  let towardCurb = -Infinity;
  for (const lx of [f.rear, f.front]) {
    for (const lz of [-f.halfWidth, f.halfWidth]) {
      const dx = Math.cos(yaw) * lx + Math.sin(yaw) * lz;
      const dz = -Math.sin(yaw) * lx + Math.cos(yaw) * lz;
      towardCurb = Math.max(towardCurb, -(dx * roadX + dz * roadZ));
    }
  }
  const curbGap = 0.8;
  const offset = towardCurb + curbGap;
  return { x: x + roadX * offset, z: z + roadZ * offset, yaw };
}

export function buildVehicles(): VehicleSystem {
  const group = new THREE.Group();
  const parked: BuiltVehicle[] = [];
  const cruising: CruisingCar[] = [];

  // Angled nose-in parking along the storefront curbs, as seen in the 1916 Square photograph.
  // Adjacent stalls leave about 3–5 ft between vehicles and clear the Main Street crossings.
  const parkedSpecs: Array<{
    x: number;
    z: number;
    yaw: number;
    kind: VehicleKind;
    color: number;
  }> = [
    // North Side (traffic facing West; turn right toward the northern curb)
    { ...angledParking('north', -96, 'sedan', 49), kind: 'sedan', color: 0x141518 },
    { ...angledParking('north', -83.1, 'touring', 51), kind: 'touring', color: 0x17291f },
    { ...angledParking('north', 48, 'coupe', 52), kind: 'coupe', color: 0x141518 },
    { ...angledParking('north', 60.8, 'sedan', 48.5), kind: 'sedan', color: 0x331518 },
    // South Side (traffic facing East; the horse-drawn farm cart stands outside the saddlery)
    { ...angledParking('south', -118, 'touring', 50), kind: 'touring', color: 0x141518 },
    { ...angledParking('south', 60, 'sedan', 51), kind: 'sedan', color: 0x331518 },
    { ...angledParking('south', 72.3, 'truck', 49), kind: 'truck', color: 0x263128 },
    // West Side (traffic facing South)
    { ...angledParking('west', -92, 'coupe', 50), kind: 'coupe', color: 0x141518 },
    { ...angledParking('west', -79, 'touring', 52), kind: 'touring', color: 0x17291f },
    { ...angledParking('west', -66.1, 'sedan', 48), kind: 'sedan', color: 0x141518 },
    // East Side (traffic facing North)
    { ...angledParking('east', -82, 'sedan', 49), kind: 'sedan', color: 0x141518 },
    { ...angledParking('east', 76, 'touring', 52), kind: 'touring', color: 0x331518 },
    { ...angledParking('east', 89, 'coupe', 50), kind: 'coupe', color: 0x17291f },
    // TR-95: removed the parked black Model T on the sidewalk in front of the e1101 Coca-Cola mural
    // so the 16-ft Capitol Theatre alley stays clean and unobstructed.
    // Angled nose-in parking along the Courthouse island curbs, clear of the north & south crossings.
    { ...angledIslandParking('north', -52, 'touring', 50), kind: 'touring', color: 0x141518 },
    { ...angledIslandParking('north', -39.5, 'coupe', 50), kind: 'coupe', color: 0x263128 },
    { ...angledIslandParking('north', 48, 'coupe', 50), kind: 'coupe', color: 0x263128 },
    { ...angledIslandParking('south', -48, 'sedan', 50), kind: 'sedan', color: 0x17291f },
    { ...angledIslandParking('south', 42, 'touring', 50), kind: 'touring', color: 0x141518 },
    { ...angledIslandParking('south', 54.5, 'sedan', 50), kind: 'sedan', color: 0x17291f },
    { ...angledIslandParking('west', -42, 'sedan', 50), kind: 'sedan', color: 0x331518 },
    { ...angledIslandParking('west', 43, 'touring', 50), kind: 'touring', color: 0x141518 },
    { ...angledIslandParking('east', -40, 'touring', 50), kind: 'touring', color: 0x17291f },
    { ...angledIslandParking('east', 40, 'sedan', 50), kind: 'sedan', color: 0x141518 },
  ];

  for (const s of parkedSpecs) {
    const v = s.kind === 'truck'
      ? build1920sCar('truck', s.color, false)
      : buildModelTGlb(s.color, false, undefined, s.kind === 'touring' ? 'touring' : 'coupe');
    v.group.position.set(s.x, 0, s.z);
    v.group.rotation.y = s.yaw;
    group.add(v.group);
    parked.push(v);
  }

  // ---- Hitched Horse-Drawn Farm Cart along South Side outside A. D. Jackson Saddlery ----
  const horseCart = buildHorseDrawnCart();
  const cartPose = angledParking('south', -82, 'cart', 49);
  horseCart.group.position.set(cartPose.x, 0, cartPose.z);
  horseCart.group.rotation.y = cartPose.yaw;
  group.add(horseCart.group);

  // ---- 3 Gently Cruising 1925 Model Ts (each with a realistic seated period driver) ----
  const { loop, loopLength } = buildSquareRoadLoop();
  const cruisingSpecs: Array<{
    frac: number;
    kind: VehicleKind;
    color: number;
    speed: number;
    driver: RealisticDriverStyle;
  }> = [
    {
      frac: 0.08, kind: 'touring', color: 0x141518, speed: 12.5,
      driver: { model: 'suit-01', hat: 'cap', hatColor: 0x463a2e },
    },
    {
      frac: 0.42, kind: 'sedan', color: 0x17291f, speed: 11.8,
      driver: { model: 'suit-02', hat: 'none', hatColor: 0x2c2824 },
    },
    {
      frac: 0.76, kind: 'touring', color: 0x331518, speed: 13.0,
      driver: { model: 'suit-03', hat: 'cap', hatColor: 0x3a322a },
    },
  ];
  for (const c of cruisingSpecs) {
    const v = buildModelTGlb(c.color, true, c.driver, c.kind === 'touring' ? 'touring' : 'coupe');
    const startS = c.frac * loopLength;
    const pose = sampleLoop(loop, loopLength, startS);
    v.group.position.set(pose.x, 0, pose.z);
    v.group.rotation.y = pose.yaw;
    group.add(v.group);
    cruising.push({
      vehicle: v,
      s: startS,
      speed: c.speed,
      currentSpeed: c.speed,
      vx: 0,
      vz: 0,
    });
  }

  return { group, parked, cruising, horseCart, loop, loopLength };
}

/** Parked pitch-black 1920s touring car for Charlie Birger's dusk/evening visit along the South Side curb. */
export function buildBirgerTouringCar(): BuiltVehicle {
  const v = buildModelTGlb(0x0d0e12, true, undefined, 'touring');
  const pose = angledParking('south', -43.5, 'touring', 51);
  v.group.position.set(pose.x, 0, pose.z);
  v.group.rotation.y = pose.yaw;
  return v;
}

export function setSingleVehicleLights(v: BuiltVehicle, night: boolean, golden: boolean, active: boolean): void {
  const hVal = !active ? 0.05 : night ? 2.1 : golden ? 0.85 : 0.05;
  const tVal = !active ? 0.05 : night ? 1.5 : golden ? 0.55 : 0.05;
  v.lastHeadEmissive = hVal;
  for (const m of v.headlightMats) m.emissiveIntensity = hVal;
  for (const m of v.tailLampMats) m.emissiveIntensity = tVal;
  if (v.headlightBeams) {
    for (const b of v.headlightBeams) b.visible = active && (night || golden);
  }
  if (v.headlightLight) {
    v.headlightLight.intensity = !active ? 0 : night ? 14 : golden ? 5 : 0;
  }
}

export function setVehiclesNight(sys: VehicleSystem, night: boolean, golden: boolean): void {
  const headEmissive = night ? 2.4 : golden ? 0.65 : 0.05;
  const tailEmissive = night ? 1.8 : golden ? 0.5 : 0.05;
  const lightIntensity = night ? 18 : golden ? 4 : 0;

  const apply = (v: BuiltVehicle, isCruising: boolean) => {
    const hVal = isCruising ? headEmissive : night ? 1.4 : golden ? 0.35 : 0.05;
    v.lastHeadEmissive = hVal;
    for (const m of v.headlightMats) {
      m.emissiveIntensity = hVal;
    }
    for (const m of v.tailLampMats) {
      m.emissiveIntensity = isCruising ? tailEmissive : night ? 1.0 : 0.05;
    }
    if (v.headlightBeams) {
      for (const b of v.headlightBeams) {
        b.visible = night || (golden && isCruising);
      }
    }
    if (v.headlightLight) {
      v.headlightLight.intensity = lightIntensity;
    }
  };

  for (const v of sys.parked) apply(v, false);
  for (const c of sys.cruising) apply(c.vehicle, true);
}

export function updateVehicles(
  sys: VehicleSystem,
  dt: number,
  _t: number,
  px: number,
  pz: number,
): void {
  // Skeletal idle animation on the hitched bay horse
  if (sys.horseCart.mixer) {
    sys.horseCart.mixer.update(dt);
  }

  // Update cruising Model Ts
  for (const car of sys.cruising) {
    const pos = car.vehicle.group.position;
    const yaw = car.vehicle.group.rotation.y;
    // Forward direction (+X rotated by yaw)
    const fx = Math.cos(yaw);
    const fz = -Math.sin(yaw);

    // Yield smoothly if player walks right in front of the car
    const dx = px - pos.x;
    const dz = pz - pos.z;
    const ahead = dx * fx + dz * fz;
    const lateral = Math.abs(-dx * fz + dz * fx);
    const blocked = ahead > 2.5 && ahead < 18 && lateral < 5.5;

    const target = blocked ? 0 : car.speed;
    car.currentSpeed += (target - car.currentSpeed) * Math.min(1, dt * 4.5);

    const ds = car.currentSpeed * dt;
    car.s = (car.s + ds) % sys.loopLength;

    const pose = sampleLoop(sys.loop, sys.loopLength, car.s);
    car.vehicle.group.position.set(pose.x, 0, pose.z);
    {
      const hy = car.vehicle.group.rotation.y;
      car.vx = Math.cos(hy) * car.currentSpeed;
      car.vz = -Math.sin(hy) * car.currentSpeed;
    }

    // Smooth yaw wrap
    let diff = pose.yaw - car.vehicle.group.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    car.vehicle.group.rotation.y += diff * Math.min(1, dt * 8);

    // Rotate spoked wheels
    const dAngle = ds / WHEEL_RADIUS;
    for (const w of car.vehicle.wheels) {
      w.rotation.z -= dAngle;
    }
    car.vehicle.driverUpdate?.(dt);
  }
}
