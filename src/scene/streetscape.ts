import * as THREE from 'three';
import { LAYOUT } from '../data/layout';
import type { TextureBank } from './textures';
import { addContactBlob, createContactBlobMat } from './contactShadows';
import {
  buildLawnLandscaping,
  courthouseLawnTexture,
  createFoliageMats,
} from './foliage';

export interface Streetscape {
  group: THREE.Group;
  lampGlobes: THREE.Mesh[];
  lampLights: THREE.PointLight[];
}

/** Vertical levels (feet). Road surface is y = 0. */
const WALK_TOP = 0.5; // raised concrete sidewalk, ~6 in curb reveal
const CURB_TOP = 0.56;
const LAWN_Y = 0.06;
const LAWN_WALK_TOP = 0.42;
const GUTTER_TOP = 0.025;

const SIDEWALK_TILE_FT = 12;
const PAVING_TILE_FT = 8;

const NF = LAYOUT.northFront;
const SF = LAYOUT.southFront;
const WF = LAYOUT.westFront;
const EF = LAYOUT.eastFront;
const SW = LAYOUT.sidewalk; // 12 ft storefront walks (layout assumption; exact 1925 width unverified)
const LW = 6; // courthouse-lawn perimeter walk (width unverified, visual assumption)

// Outer extent of the corner sidewalks.
const X0 = WF - 24;
const X1 = EF + 70;
const Z0 = NF - 24;
const Z1 = SF + 24;

function mesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  receive = true,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.receiveShadow = receive;
  return m;
}

/** Scale a horizontal plane's UVs (in feet) so the texture tiles at a fixed real-world size. */
function planeWorldUV(geo: THREE.PlaneGeometry, wFt: number, dFt: number, tileFt: number): void {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) * wFt) / tileFt, (uv.getY(i) * dFt) / tileFt);
  }
}

/** Scale a box's UVs per face by its real dimensions (feet) for consistent texel density. */
function boxWorldUV(geo: THREE.BoxGeometry, w: number, h: number, d: number, tileFt: number): void {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const faceScale: Array<[number, number]> = [
    [d, h], [d, h],
    [w, d], [w, d],
    [w, h], [w, h],
  ];
  for (let f = 0; f < 6; f++) {
    for (let i = 0; i < 4; i++) {
      const idx = f * 4 + i;
      uv.setXY(idx, (uv.getX(idx) * faceScale[f][0]) / tileFt, (uv.getY(idx) * faceScale[f][1]) / tileFt);
    }
  }
}

/** Axis-aligned horizontal slab from (x0,z0) to (x1,z1), spanning y0..y1. */
function slab(
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  y0: number,
  y1: number,
  tileFt: number,
  cast = false,
): THREE.Mesh {
  const w = x1 - x0;
  const d = z1 - z0;
  const h = y1 - y0;
  const geo = new THREE.BoxGeometry(w, h, d);
  boxWorldUV(geo, w, h, d, tileFt);
  const m = mesh(geo, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = cast;
  group.add(m);
  return m;
}

function addBench(group: THREE.Group, x: number, z: number, rot = 0): void {
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a4a2c, roughness: 0.8 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x232323, roughness: 0.5, metalness: 0.5 });
  const g = new THREE.Group();
  g.position.set(x, LAWN_Y, z);
  g.rotation.y = rot;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(6, 0.3, 1.8), wood);
  seat.position.set(0, 1.5, 0);
  seat.castShadow = true;
  g.add(seat);
  for (const by of [2.15, 2.75]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(6, 0.42, 0.18), wood);
    slat.position.set(0, by, -0.82);
    g.add(slat);
  }
  for (const sx of [-2.6, 2.6]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.5, 1.7), iron);
    leg.position.set(sx, 0.75, 0);
    g.add(leg);
    const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.6, 0.18), iron);
    backPost.position.set(sx, 2.3, -0.86);
    g.add(backPost);
  }
  group.add(g);
}

interface LampMats {
  iron: THREE.MeshStandardMaterial;
  globe: THREE.MeshStandardMaterial;
  shadow: THREE.MeshBasicMaterial;
}

function makeLampMats(bank: TextureBank): LampMats {
  const iron = new THREE.MeshStandardMaterial({
    color: 0x202321,
    roughness: 0.36,
    metalness: 0.68,
    envMapIntensity: 0.95,
    bumpMap: bank.fluteBump,
    bumpScale: 0.6,
  });
  const globe = new THREE.MeshStandardMaterial({
    color: 0xf6f2e6,
    emissive: 0xffdfa0,
    emissiveIntensity: 0.08,
    roughness: 0.22,
    envMapIntensity: 0.75,
  });
  const shadow = createContactBlobMat(bank, 0.38);
  return { iron, globe, shadow };
}

function cyl(
  parent: THREE.Object3D,
  mat: THREE.Material,
  rTop: number,
  rBot: number,
  h: number,
  y: number,
  seg = 12,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
  m.position.y = y + h / 2;
  m.castShadow = true;
  parent.add(m);
  return m;
}

/**
 * Single-globe fluted cast-iron streetlamp: stepped base, fluted shaft, decorative
 * collars and a white milk-glass globe. Period-accurate Southern Illinois boulevard
 * style infill; the exact 1925 lamp style on the square is not documented.
 */
function addGlobeLamp(
  group: THREE.Group,
  mats: LampMats,
  globes: THREE.Mesh[],
  lights: THREE.PointLight[],
  x: number,
  z: number,
  baseY: number,
): void {
  const lamp = new THREE.Group();
  lamp.position.set(x, baseY, z);
  const { iron } = mats;
  addContactBlob(lamp, mats.shadow, 0, 0.024, 0, 3.4, 3.4);
  // stepped base
  cyl(lamp, iron, 0.78, 0.86, 0.28, 0, 8);
  cyl(lamp, iron, 0.62, 0.74, 0.55, 0.28, 8);
  cyl(lamp, iron, 0.46, 0.58, 1.5, 0.83, 12);
  cyl(lamp, iron, 0.5, 0.5, 0.16, 2.33, 12); // collar
  cyl(lamp, iron, 0.34, 0.42, 0.5, 2.49, 12);
  // fluted shaft
  cyl(lamp, iron, 0.2, 0.3, 7.6, 2.99, 16);
  cyl(lamp, iron, 0.36, 0.36, 0.18, 10.59, 12); // neck collar
  cyl(lamp, iron, 0.2, 0.3, 0.55, 10.77, 10);
  cyl(lamp, iron, 0.5, 0.24, 0.32, 11.32, 12); // globe cup
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), mats.globe);
  globe.scale.set(1, 1.12, 1);
  globe.position.y = 12.35;
  lamp.add(globe);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), iron);
  cap.position.y = 13.42;
  lamp.add(cap);
  globes.push(globe);
  const light = new THREE.PointLight(0xffd9a0, 0, 55, 1.6);
  light.position.y = 12.3;
  lamp.add(light);
  lights.push(light);
  group.add(lamp);
}

/**
 * Ornamental 3-globe cast-iron standard matching the c.1916 courthouse postcard:
 * stepped/fluted base and shaft, central top milk-glass globe, and two curved side
 * arms that sweep out and up to matching globes.
 */
function addThreeGlobeLamp(
  group: THREE.Group,
  mats: LampMats,
  globes: THREE.Mesh[],
  lights: THREE.PointLight[],
  x: number,
  z: number,
  baseY: number,
  rotY = 0,
): void {
  const lamp = new THREE.Group();
  lamp.position.set(x, baseY, z);
  lamp.rotation.y = rotY;
  const { iron } = mats;
  addContactBlob(lamp, mats.shadow, 0, 0.024, 0, 3.8, 3.8);
  cyl(lamp, iron, 0.82, 0.92, 0.3, 0, 8);
  cyl(lamp, iron, 0.66, 0.78, 0.6, 0.3, 8);
  cyl(lamp, iron, 0.48, 0.62, 1.7, 0.9, 12);
  cyl(lamp, iron, 0.56, 0.56, 0.2, 2.6, 12);
  cyl(lamp, iron, 0.36, 0.46, 0.45, 2.8, 12);
  cyl(lamp, iron, 0.21, 0.32, 7.3, 3.25, 16);
  // arm hub
  cyl(lamp, iron, 0.34, 0.3, 0.7, 10.55, 12);
  cyl(lamp, iron, 0.22, 0.3, 0.9, 11.25, 10);
  cyl(lamp, iron, 0.46, 0.22, 0.3, 12.15, 12);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.82, 16, 12), mats.globe);
  top.position.y = 13.2;
  lamp.add(top);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), iron);
  finial.position.y = 14.05;
  lamp.add(finial);
  globes.push(top);

  for (const s of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.2, 10.75, 0),
      new THREE.Vector3(s * 1.25, 10.62, 0),
      new THREE.Vector3(s * 2.05, 10.95, 0),
      new THREE.Vector3(s * 2.3, 11.55, 0),
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.1, 7, false), iron);
    arm.castShadow = true;
    lamp.add(arm);
    // small scroll under the arm
    const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 6, 12, Math.PI * 1.4), iron);
    scroll.position.set(s * 1.05, 10.35, 0);
    scroll.rotation.z = s > 0 ? Math.PI * 0.9 : Math.PI * 0.7;
    lamp.add(scroll);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.18, 0.3, 10), iron);
    cup.position.set(s * 2.3, 11.68, 0);
    lamp.add(cup);
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12), mats.globe);
    g.position.set(s * 2.3, 12.45, 0);
    lamp.add(g);
    globes.push(g);
  }
  const light = new THREE.PointLight(0xffd9a0, 0, 60, 1.6);
  light.position.y = 12.8;
  lamp.add(light);
  lights.push(light);
  group.add(lamp);
}

/**
 * 3-light horizontal-crossbar cast-iron streetlamp matching the archival West Main photo
 * and the 1928 Birger trial Historypin photo: tall fluted dark-iron post, large top white
 * milk-glass globe, and a horizontal crossbar holding two smaller downward-hanging bell globes.
 */
function addCrossbarLamp(
  group: THREE.Group,
  mats: LampMats,
  globes: THREE.Mesh[],
  lights: THREE.PointLight[],
  x: number,
  z: number,
  baseY: number,
  rotY = 0,
): void {
  const lamp = new THREE.Group();
  lamp.position.set(x, baseY, z);
  lamp.rotation.y = rotY;
  const { iron } = mats;
  addContactBlob(lamp, mats.shadow, 0, 0.024, 0, 3.6, 3.6);
  // Stepped pedestal & fluted shaft
  cyl(lamp, iron, 0.76, 0.86, 0.28, 0, 8);
  cyl(lamp, iron, 0.6, 0.72, 0.55, 0.28, 8);
  cyl(lamp, iron, 0.44, 0.56, 1.55, 0.83, 12);
  cyl(lamp, iron, 0.52, 0.52, 0.18, 2.38, 12);
  cyl(lamp, iron, 0.34, 0.42, 0.45, 2.56, 12);
  cyl(lamp, iron, 0.2, 0.3, 7.6, 3.01, 16);
  // Crossbar hub & neck
  cyl(lamp, iron, 0.36, 0.32, 0.62, 10.61, 12);
  cyl(lamp, iron, 0.22, 0.28, 0.75, 11.23, 10);
  cyl(lamp, iron, 0.48, 0.22, 0.3, 11.98, 12);
  // Large central top white globe
  const topGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.88, 16, 12), mats.globe);
  topGlobe.scale.set(1, 1.08, 1);
  topGlobe.position.y = 13.05;
  lamp.add(topGlobe);
  const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), iron);
  topCap.position.y = 14.02;
  lamp.add(topCap);
  globes.push(topGlobe);

  // Horizontal cast-iron crossbar + two downward-hanging bell globes
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 4.1, 10), iron);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 10.95;
  bar.castShadow = true;
  lamp.add(bar);
  for (const s of [-1, 1]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.1), iron);
    brace.position.set(s * 0.65, 10.45, 0);
    brace.rotation.z = s * 0.62;
    lamp.add(brace);
    // Short drop rod from the cross-arm end
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 8), iron);
    drop.position.set(s * 1.98, 10.62, 0);
    lamp.add(drop);
    // Dark iron cap / shade over each downward-hanging side lamp
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.46, 0.34, 12), iron);
    cap.position.set(s * 1.98, 10.28, 0);
    lamp.add(cap);
    // Downward-hanging bell globe
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 10), mats.globe);
    bell.scale.set(0.92, 1.28, 0.92);
    bell.position.set(s * 1.98, 9.62, 0);
    lamp.add(bell);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), iron);
    tip.position.set(s * 1.98, 8.92, 0);
    lamp.add(tip);
    globes.push(bell);
  }
  const light = new THREE.PointLight(0xffd9a0, 0, 58, 1.6);
  light.position.y = 11.8;
  lamp.add(light);
  lights.push(light);
  group.add(lamp);
}

/**
 * 5-globe cluster cast-iron boulevard post verified in the 1928 Birger trial Historypin
 * photo: central large top milk-glass globe surrounded by 4 curved iron arms holding
 * matching side globes at the four main courthouse lawn / square corners.
 */
function addFiveGlobeLamp(
  group: THREE.Group,
  mats: LampMats,
  globes: THREE.Mesh[],
  lights: THREE.PointLight[],
  x: number,
  z: number,
  baseY: number,
): void {
  const lamp = new THREE.Group();
  lamp.position.set(x, baseY, z);
  const { iron } = mats;
  addContactBlob(lamp, mats.shadow, 0, 0.024, 0, 4.2, 4.2);
  cyl(lamp, iron, 0.88, 0.98, 0.32, 0, 8);
  cyl(lamp, iron, 0.7, 0.82, 0.6, 0.32, 8);
  cyl(lamp, iron, 0.52, 0.66, 1.75, 0.92, 12);
  cyl(lamp, iron, 0.6, 0.6, 0.22, 2.67, 12);
  cyl(lamp, iron, 0.38, 0.48, 0.48, 2.89, 12);
  cyl(lamp, iron, 0.23, 0.34, 7.6, 3.37, 16);
  cyl(lamp, iron, 0.38, 0.34, 0.75, 10.97, 12);
  cyl(lamp, iron, 0.24, 0.32, 0.95, 11.72, 10);
  cyl(lamp, iron, 0.52, 0.24, 0.34, 12.67, 12);

  // Large central top globe
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.96, 16, 12), mats.globe);
  top.scale.set(1, 1.06, 1);
  top.position.y = 13.82;
  lamp.add(top);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), iron);
  finial.position.y = 14.84;
  lamp.add(finial);
  globes.push(top);

  // 4 symmetrical curved arms at 0, 90, 180, 270 deg
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const armGroup = new THREE.Group();
    armGroup.rotation.y = ang;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.22, 11.15, 0),
      new THREE.Vector3(1.18, 10.98, 0),
      new THREE.Vector3(1.98, 11.3, 0),
      new THREE.Vector3(2.22, 11.95, 0),
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.095, 7, false), iron);
    arm.castShadow = true;
    armGroup.add(arm);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.18, 0.28, 10), iron);
    cup.position.set(2.22, 12.08, 0);
    armGroup.add(cup);
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 10), mats.globe);
    g.position.set(2.22, 12.8, 0);
    armGroup.add(g);
    globes.push(g);
    lamp.add(armGroup);
  }

  const light = new THREE.PointLight(0xffd9a0, 0, 68, 1.55);
  light.position.y = 13.4;
  lamp.add(light);
  lights.push(light);
  group.add(lamp);
}

/** Shared geometries/materials for the four Square hydrants (batched by material afterwards). */
let hydrantKit: {
  mats: { red: THREE.MeshStandardMaterial; dark: THREE.MeshStandardMaterial; cap: THREE.MeshStandardMaterial };
  geos: Record<string, THREE.BufferGeometry>;
} | null = null;

function getHydrantKit() {
  if (hydrantKit) return hydrantKit;
  // Deep weathered oxide-red cast iron, darker than fresh paint.
  const red = new THREE.MeshStandardMaterial({ color: 0x6a2c26, roughness: 0.74, metalness: 0.28 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3e2a26, roughness: 0.8, metalness: 0.34 });
  const cap = new THREE.MeshStandardMaterial({ color: 0x5a302a, roughness: 0.62, metalness: 0.4 });
  const geos: Record<string, THREE.BufferGeometry> = {
    flange: new THREE.CylinderGeometry(0.50, 0.54, 0.07, 20),
    bolt: new THREE.CylinderGeometry(0.028, 0.028, 0.04, 6),
    shoe: new THREE.CylinderGeometry(0.39, 0.44, 0.14, 20),
    barrel: new THREE.CylinderGeometry(0.345, 0.365, 1.74, 22),
    band: new THREE.CylinderGeometry(0.385, 0.385, 0.055, 22),
    sideBoss: new THREE.CylinderGeometry(0.125, 0.135, 0.12, 14),
    sideCap: new THREE.CylinderGeometry(0.138, 0.138, 0.055, 6),
    sideLug: new THREE.BoxGeometry(0.028, 0.045, 0.055),
    pumperBoss: new THREE.CylinderGeometry(0.165, 0.175, 0.13, 16),
    pumperCap: new THREE.CylinderGeometry(0.182, 0.182, 0.06, 6),
    pumperLug: new THREE.BoxGeometry(0.032, 0.055, 0.06),
    collarLow: new THREE.CylinderGeometry(0.40, 0.375, 0.07, 22),
    collarHigh: new THREE.CylinderGeometry(0.375, 0.40, 0.06, 22),
    bonnet: new THREE.SphereGeometry(0.39, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
    nutBase: new THREE.CylinderGeometry(0.07, 0.085, 0.045, 10),
    nut: new THREE.CylinderGeometry(0.062, 0.07, 0.10, 5),
  };
  hydrantKit = { mats: { red, dark, cap }, geos };
  return hydrantKit;
}

/**
 * 1925 Mueller-style cast-iron fire hydrant (Decatur, IL proportions): bolted base flange,
 * tall slim barrel, compact side hose nozzles and front pumper with short hex caps,
 * stepped upper collar, sloped bonnet dome, and a pentagon operating nut.
 * About 2.8 ft tall. `faceYaw` turns the front pumper toward the street.
 */
function addHydrant(
  group: THREE.Group,
  x: number,
  z: number,
  baseY: number,
  faceYaw: number,
): void {
  const { mats, geos } = getHydrantKit();
  const hyd = new THREE.Group();
  hyd.position.set(x, baseY, z);
  hyd.rotation.y = faceYaw;

  const add = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    px: number,
    py: number,
    pz: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    hyd.add(m);
    return m;
  };

  // Bolted circular base flange seated flush on the sidewalk
  add(geos.flange, mats.dark, 0, 0.035, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    add(geos.bolt, mats.cap, Math.cos(a) * 0.455, 0.085, Math.sin(a) * 0.455);
  }
  add(geos.shoe, mats.red, 0, 0.14, 0);
  // Tall slim barrel
  add(geos.barrel, mats.red, 0, 1.07, 0);
  add(geos.band, mats.dark, 0, 0.30, 0);

  // Compact side hose nozzles: short bosses, hex caps, small lug ears. Axis along X.
  const nozzleY = 1.48;
  for (const sx of [-1, 1]) {
    add(geos.sideBoss, mats.red, sx * 0.36, nozzleY, 0, 0, 0, Math.PI / 2);
    add(geos.sideCap, mats.cap, sx * 0.445, nozzleY, 0, 0, 0, Math.PI / 2);
    add(geos.sideLug, mats.dark, sx * 0.445, nozzleY + 0.145, 0);
    add(geos.sideLug, mats.dark, sx * 0.445, nozzleY - 0.145, 0);
  }
  // Front pumper nozzle, axis along +Z (toward the street), slightly lower and larger
  const pumperY = 1.22;
  add(geos.pumperBoss, mats.red, 0, pumperY, 0.37, Math.PI / 2, 0, 0);
  add(geos.pumperCap, mats.cap, 0, pumperY, 0.455, Math.PI / 2, 0, 0);
  add(geos.pumperLug, mats.dark, 0.19, pumperY, 0.455);
  add(geos.pumperLug, mats.dark, -0.19, pumperY, 0.455);

  // Stepped upper collar, sloped bonnet dome, pentagon operating nut
  add(geos.collarLow, mats.dark, 0, 1.97, 0);
  add(geos.collarHigh, mats.red, 0, 2.035, 0);
  const bonnet = add(geos.bonnet, mats.red, 0, 2.06, 0);
  bonnet.scale.y = 0.92;
  add(geos.nutBase, mats.dark, 0, 2.43, 0);
  add(geos.nut, mats.cap, 0, 2.50, 0);

  group.add(hyd);
}

/**
 * Period 1912–1925 wooden utility poles with crossarms, glass insulators, and subtle sagging
 * catenary overhead power/telegraph lines along the outer sidewalk curb lines and Main St. approaches.
 * All poles sit cleanly inside the curb (clear of canopies, awnings, trees, and buildings).
 */
function addUtilityPolesAndWires(group: THREE.Group, baseY: number): void {
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.92 });
  const armMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.88 });
  const insulatorMat = new THREE.MeshStandardMaterial({ color: 0x6ea8a8, roughness: 0.28, metalness: 0.1 });
  const wireMat = new THREE.MeshStandardMaterial({ color: 0x1e1d1c, roughness: 0.75, metalness: 0.25 });

  interface PoleSpec {
    id: string;
    x: number;
    z: number;
    rotY: number;
    h?: number;
  }

  const poles: PoleSpec[] = [
    // West Side & West Main (includes iconic Hart Building SW corner pole from 1912 p044 bottom!)
    { id: 'w-sw-corner', x: -150.8, z: 30.8, rotY: 0 },
    { id: 'w-nw-corner', x: -150.8, z: -15.2, rotY: 0 },
    { id: 'w-north-mid', x: -150.8, z: -82.0, rotY: 0 },
    { id: 'w-north-end', x: -150.8, z: -138.0, rotY: 0 },
    { id: 'w-south-mid', x: -150.8, z: 92.0, rotY: 0 },
    { id: 'w-south-end', x: -150.8, z: 152.0, rotY: 0 },
    { id: 'wmain-1', x: -194.0, z: 28.6, rotY: Math.PI / 2 },
    { id: 'wmain-2', x: -232.0, z: 28.6, rotY: Math.PI / 2 },

    // South Side & South Main (matches 1912 p038 top overhead lines above South Main)
    { id: 's-west-mid', x: -92.0, z: 157.4, rotY: Math.PI / 2 },
    { id: 's-sw-main', x: -21.4, z: 157.4, rotY: Math.PI / 2 },
    { id: 's-se-main', x: 21.7, z: 157.4, rotY: Math.PI / 2 },
    { id: 's-east-mid', x: 86.0, z: 157.4, rotY: Math.PI / 2 },
    { id: 's-east-end', x: 147.0, z: 157.4, rotY: Math.PI / 2 },
    { id: 'smain-w1', x: -21.4, z: 215.0, rotY: 0 },
    // Terminate north of W. Church St. to keep the First Baptist Church front clear.
    { id: 'smain-w2', x: -21.4, z: 278.0, rotY: 0 },
    { id: 'smain-e1', x: 21.7, z: 215.0, rotY: 0 },
    { id: 'smain-e2', x: 21.7, z: 278.0, rotY: 0 },
    { id: 'smain-e3', x: 21.7, z: 342.0, rotY: 0 },

    // East Side & East Main
    { id: 'e-south-mid', x: 150.4, z: 88.0, rotY: 0 },
    { id: 'e-se-main', x: 150.4, z: 29.5, rotY: 0 },
    { id: 'e-ne-main', x: 150.4, z: -15.5, rotY: 0 },
    { id: 'e-north-mid', x: 150.4, z: -82.0, rotY: 0 },
    { id: 'e-north-end', x: 150.4, z: -138.0, rotY: 0 },
    { id: 'emain-1', x: 196.0, z: 27.6, rotY: Math.PI / 2 },

    // North Side & North Main
    { id: 'n-west-mid', x: -88.0, z: -143.2, rotY: Math.PI / 2 },
    { id: 'n-nw-main', x: -22.2, z: -143.2, rotY: Math.PI / 2 },
    { id: 'n-ne-main', x: 22.2, z: -143.2, rotY: Math.PI / 2 },
    { id: 'n-east-mid', x: 56.0, z: -143.2, rotY: Math.PI / 2 },
    { id: 'n-east-end', x: 112.0, z: -143.2, rotY: Math.PI / 2 },
    { id: 'nmain-1', x: -22.2, z: -195.0, rotY: 0 },
    { id: 'nmain-e1', x: 22.2, z: -195.0, rotY: 0 },
  ];

  const poleMap = new Map<string, { x: number; z: number; topY: number; rotY: number }>();

  for (const p of poles) {
    const h = p.h ?? 31.5;
    const g = new THREE.Group();
    g.position.set(p.x, baseY, p.z);
    g.rotation.y = p.rotY;

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, h, 8), poleMat);
    shaft.position.y = h / 2;
    shaft.castShadow = true;
    g.add(shaft);

    for (const ay of [h - 1.4, h - 3.4]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 0.26), armMat);
      arm.position.set(0, ay, 0.26);
      g.add(arm);
      for (const ix of [-2.3, -1.0, 1.0, 2.3]) {
        const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 6), insulatorMat);
        ins.position.set(ix, ay + 0.24, 0.26);
        g.add(ins);
      }
    }

    group.add(g);
    poleMap.set(p.id, { x: p.x, z: p.z, topY: baseY + h - 1.2, rotY: p.rotY });
  }

  const spans: Array<[string, string]> = [
    ['w-north-end', 'w-north-mid'],
    ['w-north-mid', 'w-nw-corner'],
    ['w-nw-corner', 'w-sw-corner'],
    ['w-sw-corner', 'w-south-mid'],
    ['w-south-mid', 'w-south-end'],
    ['w-sw-corner', 'wmain-1'],
    ['wmain-1', 'wmain-2'],

    ['w-south-end', 's-west-mid'],
    ['s-west-mid', 's-sw-main'],
    ['s-sw-main', 's-se-main'],
    ['s-se-main', 's-east-mid'],
    ['s-east-mid', 's-east-end'],
    ['s-sw-main', 'smain-w1'],
    ['smain-w1', 'smain-w2'],
    ['s-se-main', 'smain-e1'],
    ['smain-e1', 'smain-e2'],
    ['smain-e2', 'smain-e3'],
    ['s-sw-main', 'smain-e1'],

    ['s-east-end', 'e-south-mid'],
    ['e-south-mid', 'e-se-main'],
    ['e-se-main', 'e-ne-main'],
    ['e-ne-main', 'e-north-mid'],
    ['e-north-mid', 'e-north-end'],
    ['e-se-main', 'emain-1'],

    ['w-north-end', 'n-west-mid'],
    ['n-west-mid', 'n-nw-main'],
    ['n-nw-main', 'n-ne-main'],
    ['n-ne-main', 'n-east-mid'],
    ['n-east-mid', 'n-east-end'],
    ['n-east-end', 'e-north-end'],
    ['n-nw-main', 'nmain-1'],
    ['n-ne-main', 'nmain-e1'],
  ];

  for (const [aId, bId] of spans) {
    const a = poleMap.get(aId);
    const b = poleMap.get(bId);
    if (!a || !b) continue;
    const dist = Math.hypot(b.x - a.x, b.z - a.z);
    const sag = Math.min(2.6, dist * 0.028);
    const nx = -(b.z - a.z) / Math.max(1, dist);
    const nz = (b.x - a.x) / Math.max(1, dist);
    for (const offset of [-1.2, 1.2]) {
      const p0 = new THREE.Vector3(a.x + nx * offset, a.topY, a.z + nz * offset);
      const p1 = new THREE.Vector3(
        (a.x + b.x) / 2 + nx * offset,
        (a.topY + b.topY) / 2 - sag,
        (a.z + b.z) / 2 + nz * offset,
      );
      const p2 = new THREE.Vector3(b.x + nx * offset, b.topY, b.z + nz * offset);
      const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.042, 4, false), wireMat);
      group.add(tube);
    }
  }
}

export function buildStreetscape(bank: TextureBank): Streetscape {
  const group = new THREE.Group();
  const lampGlobes: THREE.Mesh[] = [];
  const lampLights: THREE.PointLight[] = [];
  const lampMats = makeLampMats(bank);

  const paving = new THREE.MeshStandardMaterial({
    map: bank.paving,
    normalMap: bank.pavingNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: bank.pavingRoughness,
    roughness: 1.0,
    metalness: 0.04,
  });
  const gutterMat = new THREE.MeshStandardMaterial({
    map: bank.paving,
    normalMap: bank.pavingNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: bank.pavingRoughness,
    color: 0xa8988b,
    roughness: 1.0,
    metalness: 0.04,
  });
  const walk = new THREE.MeshStandardMaterial({
    map: bank.sidewalk,
    normalMap: bank.sidewalkNormal,
    normalScale: new THREE.Vector2(0.62, 0.62),
    roughnessMap: bank.sidewalkRoughness,
    roughness: 1.0,
    metalness: 0.02,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    map: bank.sandstoneCurb,
    normalMap: bank.limestoneNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: bank.limestoneRoughness,
    color: 0xdccfb8,
    roughness: 0.94,
    metalness: 0.02,
  });
  const lawnMat = new THREE.MeshStandardMaterial({ map: bank.grass, roughness: 0.95 });

  // Paved roadway (1911-12 paving) everywhere under the square and street stubs.
  const groundGeo = new THREE.PlaneGeometry(720, 820);
  planeWorldUV(groundGeo, 720, 820, PAVING_TILE_FT);
  const ground = mesh(groundGeo, paving, 20, 0, 60);
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);

  // ---- Storefront sidewalks (raised concrete, scored slabs) ----
  const nWalkS = NF + SW; // street edge of north walk
  const sWalkN = SF - SW;
  const wWalkE = WF + SW;
  const eWalkW = EF - SW;
  // Split North storefront sidewalk around the full ~51 ft North Main opening so the brick roadway stays clear
  slab(group, walk, X0, LAYOUT.nMainWest, Z0, nWalkS, 0, WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, LAYOUT.nMainEast, X1, Z0, nWalkS, 0, WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, X0, X1, sWalkN, Z1, 0, WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, X0, wWalkE, nWalkS, sWalkN, 0, WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, eWalkW, X1, nWalkS, sWalkN, 0, WALK_TOP, SIDEWALK_TILE_FT);

  // ---- Curbs and gutters
  const CW = 0.9; // curb block width
  const GW = 1.6; // gutter band width
  const curb = (x0: number, x1: number, z0: number, z1: number) =>
    slab(group, curbMat, x0, x1, z0, z1, 0, CURB_TOP, 6, true);
  const gutter = (x0: number, x1: number, z0: number, z1: number) =>
    slab(group, gutterMat, x0, x1, z0, z1, 0.004, GUTTER_TOP, PAVING_TILE_FT);

  // ---- Main Street stubs: paved roadway with raised sidewalks + curbs along the approaching streets.
  // Stub sidewalks sit inside the street opening (the flanking buildings fill the outer side).
  const stubLen = 70;
  const SSW = 5; // stub sidewalks along each ~50 ft Main Street approach
  const nStubZ0 = NF - stubLen;
  const wStubX0 = WF - stubLen;
  const eStubX1 = EF + stubLen + 24;
  // North Main (full ~51 ft opening, collinear with South Main)
  slab(group, walk, LAYOUT.nMainWest, LAYOUT.nMainWest + SSW, nStubZ0, nWalkS, 0, WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, LAYOUT.nMainEast - SSW, LAYOUT.nMainEast, nStubZ0, nWalkS, 0, WALK_TOP, SIDEWALK_TILE_FT);
  curb(LAYOUT.nMainWest + SSW, LAYOUT.nMainWest + SSW + CW, nStubZ0, nWalkS);
  curb(LAYOUT.nMainEast - SSW - CW, LAYOUT.nMainEast - SSW, nStubZ0, nWalkS);
  gutter(LAYOUT.nMainWest + SSW + CW, LAYOUT.nMainWest + SSW + CW + GW, nStubZ0, nWalkS);
  gutter(LAYOUT.nMainEast - SSW - CW - GW, LAYOUT.nMainEast - SSW - CW, nStubZ0, nWalkS);
  // South Main — extended cleanly past 807 side wing & 1922 First Baptist Church (z = 385)
  const sMainEnd = 385;
  slab(group, walk, LAYOUT.sMainWest, LAYOUT.sMainWest + SSW, SF, sMainEnd, 0, WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, LAYOUT.sMainEast - SSW, LAYOUT.sMainEast, SF, sMainEnd, 0, WALK_TOP, SIDEWALK_TILE_FT);
  curb(LAYOUT.sMainWest + SSW, LAYOUT.sMainWest + SSW + CW, SF, sMainEnd);
  curb(LAYOUT.sMainEast - SSW - CW, LAYOUT.sMainEast - SSW, SF, sMainEnd);
  gutter(LAYOUT.sMainWest + SSW + CW, LAYOUT.sMainWest + SSW + CW + GW, SF, sMainEnd);
  gutter(LAYOUT.sMainEast - SSW - CW - GW, LAYOUT.sMainEast - SSW - CW, SF, sMainEnd);
  // West Main
  slab(group, walk, wStubX0, WF, LAYOUT.wMainNorth, LAYOUT.wMainNorth + SSW, 0, WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, wStubX0, WF, LAYOUT.wMainSouth - SSW, LAYOUT.wMainSouth, 0, WALK_TOP, SIDEWALK_TILE_FT);
  curb(wStubX0, WF, LAYOUT.wMainNorth + SSW, LAYOUT.wMainNorth + SSW + CW);
  curb(wStubX0, WF, LAYOUT.wMainSouth - SSW - CW, LAYOUT.wMainSouth - SSW);
  // East Main
  slab(group, walk, EF, eStubX1, LAYOUT.eMainNorth, LAYOUT.eMainNorth + SSW, 0, WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, EF, eStubX1, LAYOUT.eMainSouth - SSW, LAYOUT.eMainSouth, 0, WALK_TOP, SIDEWALK_TILE_FT);
  curb(EF, eStubX1, LAYOUT.eMainNorth + SSW, LAYOUT.eMainNorth + SSW + CW);
  curb(EF, eStubX1, LAYOUT.eMainSouth - SSW - CW, LAYOUT.eMainSouth - SSW);

  // ---- Curbs and brick gutter bands along the storefront sidewalks ----

  // North side: split around the North Main opening.
  for (const [a, b] of [[X0, LAYOUT.nMainWest], [LAYOUT.nMainEast, X1]] as const) {
    curb(a, b, nWalkS - CW, nWalkS);
    gutter(a, b, nWalkS, nWalkS + GW);
  }
  // South side
  for (const [a, b] of [[X0, LAYOUT.sMainWest], [LAYOUT.sMainEast, X1]] as const) {
    curb(a, b, sWalkN, sWalkN + CW);
    gutter(a, b, sWalkN - GW, sWalkN);
  }
  // West side
  for (const [a, b] of [[nWalkS, LAYOUT.wMainNorth], [LAYOUT.wMainSouth, sWalkN]] as const) {
    curb(wWalkE, wWalkE + CW, a, b);
    gutter(wWalkE + CW, wWalkE + CW + GW, a, b);
  }
  // East side
  for (const [a, b] of [[nWalkS, LAYOUT.eMainNorth], [LAYOUT.eMainSouth, sWalkN]] as const) {
    curb(eWalkW - CW, eWalkW, a, b);
    gutter(eWalkW - CW - GW, eWalkW - CW, a, b);
  }

  // ---- Courthouse lawn, perimeter walk, curb and gutter ----
  const lW = LAYOUT.lawnWest;
  const lE = LAYOUT.lawnEast;
  const lN = LAYOUT.lawnNorth;
  const lS = LAYOUT.lawnSouth;
  const lawn = mesh(
    new THREE.PlaneGeometry(lE - lW, lS - lN),
    lawnMat,
    (lW + lE) / 2,
    LAWN_Y,
    (lN + lS) / 2,
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  group.add(lawn);

  // perimeter concrete walk (ring of four slabs, slightly raised above the lawn)
  slab(group, walk, lW, lE, lN, lN + LW, LAWN_Y - 0.02, LAWN_WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, lW, lE, lS - LW, lS, LAWN_Y - 0.02, LAWN_WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, lW, lW + LW, lN + LW, lS - LW, LAWN_Y - 0.02, LAWN_WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, lE - LW, lE, lN + LW, lS - LW, LAWN_Y - 0.02, LAWN_WALK_TOP, SIDEWALK_TILE_FT);

  // lawn curb + gutter, broken where the entrance walks meet the street
  const lawnCurb = (x0: number, x1: number, z0: number, z1: number) =>
    slab(group, curbMat, x0, x1, z0, z1, 0, LAWN_WALK_TOP + 0.05, 6, true);
  const gapsNS: Array<[number, number]> = [[-6.5, 6.5]]; // N-S entrance walk (x -4..4) crossing
  // East & west lawn curbs are continuous: the 1875 Courthouse had entrances only on the
  // north and south ends of the central hallway (1941 WPA First Floor Plan, 1912 photo),
  // so there are no east/west lawn entry walks and no curb cuts on those sides.
  const gapsEW: Array<[number, number]> = [];
  const split = (a: number, b: number, gaps: Array<[number, number]>): Array<[number, number]> => {
    let segs: Array<[number, number]> = [[a, b]];
    for (const [g0, g1] of gaps) {
      const next: Array<[number, number]> = [];
      for (const [s0, s1] of segs) {
        if (g1 <= s0 || g0 >= s1) { next.push([s0, s1]); continue; }
        if (g0 > s0) next.push([s0, g0]);
        if (g1 < s1) next.push([g1, s1]);
      }
      segs = next;
    }
    return segs;
  };
  for (const [a, b] of split(lW - CW, lE + CW, gapsNS)) {
    lawnCurb(a, b, lN - CW, lN);
    gutter(a, b, lN - CW - GW, lN - CW);
    lawnCurb(a, b, lS, lS + CW);
    gutter(a, b, lS + CW, lS + CW + GW);
  }
  for (const [a, b] of split(lN, lS, gapsEW)) {
    lawnCurb(lW - CW, lW, a, b);
    gutter(lW - CW - GW, lW - CW, a, b);
    lawnCurb(lE, lE + CW, a, b);
    gutter(lE + CW, lE + CW + GW, a, b);
  }

  // straight 90-degree entrance walks across the lawn (1912 Prospects: perimeter walk + straight entry walks, no diagonal corner walks)
  // Only the north and south entry walks exist (to the north & south hallway doors); the east and west
  // lawn sides are clean grass up to the West/East Vault foundation plantings.
  const pathMat = walk;
  slab(group, pathMat, -4, 4, lN, lS, LAWN_Y - 0.01, LAWN_WALK_TOP + 0.01, SIDEWALK_TILE_FT);
  const trees: Array<[number, number, number]> = [
    [-66, -62, 0.98], [66, -61, 0.95], [-67, 62, 1.0], [66, 63, 0.92],
    [-36, -65, 0.88], [35, -64, 0.9], [-43, 67, 0.95], [38, 67, 0.88],
    [-70, -18, 0.95], [70, 20, 0.92], [-70, 23, 0.86], [69, -22, 0.86],
  ];
  // Organic single-image lawn texture (no visible tiling) with darker walk edges and tree shade.
  lawnMat.map = courthouseLawnTexture({
    lawnWest: lW,
    lawnEast: lE,
    lawnNorth: lN,
    lawnSouth: lS,
    walkWidth: LW,
    trees,
  });
  lawnMat.needsUpdate = true;
  // Mature branching shade trees, mulch rings, foundation shrubs and grass tufts.
  buildLawnLandscaping(group, trees, createFoliageMats());

  addBench(group, -19, 55, 0);
  addBench(group, 19, 55, 0);
  addBench(group, -19, -54, Math.PI);
  addBench(group, 19, -54, Math.PI);
  // East & West Vault benches: set against the blank vault brick walls (x = ±42, z −12..12),
  // centred on each wall (z = 0) with the backrest toward the brick, facing outward to the Square.
  // Backrest posts reach ~0.95 ft behind the bench centre, so the centre sits at ±44.0 and the backrest clears the projecting limestone plinth (~±42.76).
  addBench(group, 44.0, 0, Math.PI / 2); // East Vault: faces east (+x)
  addBench(group, -44.0, 0, -Math.PI / 2); // West Vault: faces west (−x)

  // ---- Lighting ----
  // Ornamental 3-globe standards at the courthouse entrances (c.1916 postcard).
  for (const [ez, dir] of [[46.0, 1], [-46.0, -1]] as const) {
    for (const side of [-7.4, 7.4]) {
      addThreeGlobeLamp(group, lampMats, lampGlobes, lampLights, side, ez + dir * 6.8, LAWN_Y, dir > 0 ? 0 : Math.PI);
    }
  }

  // 5-globe cluster boulevard standards at the four main courthouse lawn / square corners
  // (verified in the 1928 Birger trial Historypin photo).
  const cornerFiveGlobes: Array<[number, number]> = [
    [lW + LW / 2, lN + LW / 2],
    [lE - LW / 2, lN + LW / 2],
    [lW + LW / 2, lS - LW / 2],
    [lE - LW / 2, lS - LW / 2],
  ];
  for (const [x, z] of cornerFiveGlobes) {
    addFiveGlobeLamp(group, lampMats, lampGlobes, lampLights, x, z, LAWN_WALK_TOP);
  }

  // Secondary inner-lawn globe lamps
  for (const [x, z] of [[-22, 50], [22, 50], [-22, -50], [22, -50]] as const) {
    addGlobeLamp(group, lampMats, lampGlobes, lampLights, x, z, LAWN_Y);
  }

  // 3-light horizontal-crossbar cast-iron streetlamps along the square sidewalks and West Main corners
  // (verified in the archival "Looking down West Main from Benton Square" and 1928 Birger photos).
  const nLampZ = nWalkS - 2.6;
  const sLampZ = sWalkN + 2.6;
  const wLampX = wWalkE - 2.6;
  const eLampX = eWalkW + 2.6;
  const crossbarLamps: Array<[number, number, number]> = [
    // West Side & West Main corners (crossbar aligned along the street curb)
    [wLampX, LAYOUT.wMainNorth - 2.5, Math.PI / 2],
    [wLampX, LAYOUT.wMainSouth + 2.5, Math.PI / 2],
    [wLampX - 24, LAYOUT.wMainNorth - 2.0, 0],
    [wLampX - 24, LAYOUT.wMainSouth + 2.0, 0],
    [wLampX, -88, Math.PI / 2],
    [wLampX, 95, Math.PI / 2],
    // East Side & East Main corners
    [eLampX, LAYOUT.eMainNorth - 2.5, Math.PI / 2],
    [eLampX, LAYOUT.eMainSouth + 2.5, Math.PI / 2],
    [eLampX, -88, Math.PI / 2],
    [eLampX, 95, Math.PI / 2],
    // North & South Sides
    [-82, nLampZ, 0],
    [50, nLampZ, 0],
    [110, nLampZ, 0],
    [-82, sLampZ, 0],
    [52, sLampZ, 0],
    // Square outer corners & Capitol approach
    [wLampX, nLampZ, Math.PI / 4],
    [eLampX, nLampZ, -Math.PI / 4],
    [wLampX, sLampZ, -Math.PI / 4],
    [eLampX, sLampZ, Math.PI / 4],
    // TR-95: removed the two 3-globe crossbar lamps in front of the Capitol Theatre marquee
    // (none in the 1924 exterior photo; the first collided with the marquee edge).
  ];
  for (const [x, z, rot] of crossbarLamps) {
    addCrossbarLamp(group, lampMats, lampGlobes, lampLights, x, z, WALK_TOP, rot);
  }

  // On the sidewalk near the curb, shifted along the north/south walks so each hydrant
  // stays about 10 ft (3.1 m) from the corner lamp base and clear of poles and doorways.
  // Front pumper faces the street: +Z on the north walk, -Z on the south walk.
  addHydrant(group, -142.0, -143.8, WALK_TOP, 0);
  addHydrant(group, 141.5, -143.8, WALK_TOP, 0);
  addHydrant(group, -142.0, 157.6, WALK_TOP, Math.PI);
  addHydrant(group, 136.0, 157.6, WALK_TOP, Math.PI);

  // Period 1912–1925 wooden utility poles & subtle overhead power/telegraph lines
  addUtilityPolesAndWires(group, WALK_TOP);

  // 1925 vehicles & South Side horse-drawn farm cart are built by src/scene/vehicles.ts

  // The old placeholder plain-red flag and pole on the courthouse lawn were removed;
  // the period 1925 lawn flags now live in src/scene/flags.ts.

  return { group, lampGlobes, lampLights };
}

export function setStreetNight(scape: Streetscape, night: boolean, golden: boolean): void {
  for (const g of scape.lampGlobes) {
    const mat = g.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = night ? 1.85 : golden ? 0.52 : 0.08;
  }
  for (const l of scape.lampLights) {
    l.intensity = night ? 32 : golden ? 6.5 : 0;
  }
}
