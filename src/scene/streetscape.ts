import * as THREE from 'three';
import { LAYOUT } from '../data/layout';
import type { TextureBank } from './textures';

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

function addTree(group: THREE.Group, x: number, z: number, scale = 1): void {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55 * scale, 0.8 * scale, 8 * scale, 7),
    new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.9 }),
  );
  trunk.position.set(x, LAWN_Y + 4 * scale, z);
  trunk.castShadow = true;
  group.add(trunk);
  const leaf = new THREE.MeshStandardMaterial({ color: 0x3f6b2c, roughness: 0.85 });
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(5.4 * scale, 8, 7), leaf);
  canopy.position.set(x, LAWN_Y + 10.5 * scale, z);
  canopy.castShadow = true;
  group.add(canopy);
  const canopy2 = new THREE.Mesh(new THREE.SphereGeometry(3.8 * scale, 8, 7), leaf);
  canopy2.position.set(x + 2.2 * scale, LAWN_Y + 9.2 * scale, z - 1.4 * scale);
  group.add(canopy2);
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
}

function makeLampMats(bank: TextureBank): LampMats {
  const iron = new THREE.MeshStandardMaterial({
    color: 0x232523,
    roughness: 0.48,
    metalness: 0.55,
    bumpMap: bank.fluteBump,
    bumpScale: 0.6,
  });
  const globe = new THREE.MeshStandardMaterial({
    color: 0xf6f2e6,
    emissive: 0xffdfa0,
    emissiveIntensity: 0.08,
    roughness: 0.32,
  });
  return { iron, globe };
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
    // End cap + downward bell shade holder
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 0.32, 10), iron);
    cap.position.set(s * 1.98, 10.72, 0);
    lamp.add(cap);
    // Downward-hanging bell globe
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 10), mats.globe);
    bell.scale.set(0.95, 1.22, 0.95);
    bell.position.set(s * 1.98, 10.02, 0);
    lamp.add(bell);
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

function addCar(group: THREE.Group, x: number, z: number, rot: number, color: number): void {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.25 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(12.5, 2.4, 5.4), bodyMat);
  body.position.y = 2.1;
  body.castShadow = true;
  car.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.3, 5.1), bodyMat);
  cabin.position.set(-0.6, 4.2, 0);
  car.add(cabin);
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.6, 5.15),
    new THREE.MeshStandardMaterial({ color: 0x8aa4b4, roughness: 0.2, metalness: 0.3 }),
  );
  glass.position.set(-0.6, 4.3, 0);
  car.add(glass);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
  for (const [wx, wz] of [[-4, 2.6], [4, 2.6], [-4, -2.6], [4, -2.6]] as const) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.7, 10), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 1.15, wz);
    car.add(wheel);
  }
  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xf0e6c0, emissive: 0x554411, emissiveIntensity: 0.2 }),
  );
  lamp.position.set(6.3, 2.4, 1.6);
  car.add(lamp);
  const lamp2 = lamp.clone();
  lamp2.position.z = -1.6;
  car.add(lamp2);
  // Running boards
  const boardMat = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.7 });
  for (const bz of [2.95, -2.95]) {
    const rb = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 0.7), boardMat);
    rb.position.set(-0.4, 1.05, bz);
    car.add(rb);
  }
  car.position.set(x, 0, z);
  car.rotation.y = rot;
  group.add(car);
}

function addHydrant(group: THREE.Group, x: number, z: number, baseY: number): void {
  const hyd = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.55, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x8b2a22, roughness: 0.5, metalness: 0.2 }),
  );
  hyd.position.set(x, baseY + 1.1, z);
  group.add(hyd);
}

export function buildStreetscape(bank: TextureBank): Streetscape {
  const group = new THREE.Group();
  const lampGlobes: THREE.Mesh[] = [];
  const lampLights: THREE.PointLight[] = [];
  const lampMats = makeLampMats(bank);

  const paving = new THREE.MeshStandardMaterial({
    map: bank.paving,
    bumpMap: bank.pavingBump,
    bumpScale: 0.35,
    roughness: 0.9,
  });
  const gutterMat = new THREE.MeshStandardMaterial({
    map: bank.paving,
    bumpMap: bank.pavingBump,
    bumpScale: 0.3,
    color: 0xb8a89c,
    roughness: 0.92,
  });
  const walk = new THREE.MeshStandardMaterial({
    map: bank.sidewalk,
    bumpMap: bank.sidewalkBump,
    bumpScale: 0.25,
    roughness: 0.9,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    map: bank.limestone,
    color: 0xd9d4c8,
    roughness: 0.82,
  });
  const grass = new THREE.MeshStandardMaterial({ map: bank.grass, roughness: 0.95 });

  // Paved roadway (1911-12 paving) everywhere under the square and street stubs.
  const groundGeo = new THREE.PlaneGeometry(720, 720);
  planeWorldUV(groundGeo, 720, 720, PAVING_TILE_FT);
  const ground = mesh(groundGeo, paving, 20, 0, 20);
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);

  // ---- Storefront sidewalks (raised concrete, scored slabs) ----
  const nWalkS = NF + SW; // street edge of north walk
  const sWalkN = SF - SW;
  const wWalkE = WF + SW;
  const eWalkW = EF - SW;
  slab(group, walk, X0, X1, Z0, nWalkS, 0, WALK_TOP, SIDEWALK_TILE_FT);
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
  const SSW = 5; // narrow stub walks so the roadway stays open (North Main opening is ~24 ft)
  const nStubZ0 = NF - stubLen;
  const sStubZ1 = SF + stubLen;
  const wStubX0 = WF - stubLen;
  const eStubX1 = EF + stubLen + 24;
  // North Main
  slab(group, walk, LAYOUT.nMainWest, LAYOUT.nMainWest + SSW, nStubZ0, NF, 0, WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, LAYOUT.nMainEast - SSW, LAYOUT.nMainEast, nStubZ0, NF, 0, WALK_TOP, SIDEWALK_TILE_FT);
  curb(LAYOUT.nMainWest + SSW, LAYOUT.nMainWest + SSW + CW, nStubZ0, NF);
  curb(LAYOUT.nMainEast - SSW - CW, LAYOUT.nMainEast - SSW, nStubZ0, NF);
  // South Main
  slab(group, walk, LAYOUT.sMainWest, LAYOUT.sMainWest + SSW, SF, sStubZ1, 0, WALK_TOP, SIDEWALK_TILE_FT);
  slab(group, walk, LAYOUT.sMainEast - SSW, LAYOUT.sMainEast, SF, sStubZ1, 0, WALK_TOP, SIDEWALK_TILE_FT);
  curb(LAYOUT.sMainWest + SSW, LAYOUT.sMainWest + SSW + CW, SF, sStubZ1);
  curb(LAYOUT.sMainEast - SSW - CW, LAYOUT.sMainEast - SSW, SF, sStubZ1);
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
    grass,
    (lW + lE) / 2,
    LAWN_Y,
    (lN + lS) / 2,
  );
  lawn.rotation.x = -Math.PI / 2;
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
  const gapsEW: Array<[number, number]> = [[2, 14]]; // E-W walk at z = 8 (z 4..12)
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

  // entrance walks across the lawn
  const pathMat = walk;
  slab(group, pathMat, -4, 4, lN, lS, LAWN_Y - 0.01, LAWN_WALK_TOP + 0.01, SIDEWALK_TILE_FT);
  slab(group, pathMat, lW, lE, 4, 12, LAWN_Y - 0.01, LAWN_WALK_TOP + 0.01, SIDEWALK_TILE_FT);

  const trees: Array<[number, number, number]> = [
    [-70, -70, 1.1], [70, -68, 1.05], [-78, 70, 1.15], [74, 78, 1.0],
    [-40, -90, 0.95], [42, -88, 1.0], [-48, 100, 1.1], [50, 108, 0.92],
    [-100, 10, 1.05], [102, 16, 1.0], [-20, 70, 0.9], [24, -50, 0.88],
  ];
  for (const [x, z, s] of trees) addTree(group, x, z, s);

  addBench(group, -16, 52, 0);
  addBench(group, 16, 52, 0);
  addBench(group, -16, -48, Math.PI);
  addBench(group, 16, -48, Math.PI);
  addBench(group, 54, 8, Math.PI / 2);
  addBench(group, -54, 8, -Math.PI / 2);

  // ---- Lighting ----
  // Ornamental 3-globe standards at the courthouse entrances (c.1916 postcard).
  for (const [ez, dir] of [[38.0, 1], [-38.0, -1]] as const) {
    for (const side of [-8.2, 8.2]) {
      addThreeGlobeLamp(group, lampMats, lampGlobes, lampLights, side, ez + dir * 6.5, LAWN_Y, dir > 0 ? 0 : Math.PI);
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
  for (const [x, z] of [[-18, 48], [18, 48], [-18, -42], [18, -42]] as const) {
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
    [22, nLampZ, 0],
    [110, nLampZ, 0],
    [-82, sLampZ, 0],
    [52, sLampZ, 0],
    // Square outer corners & Capitol approach
    [wLampX, nLampZ, Math.PI / 4],
    [eLampX, nLampZ, -Math.PI / 4],
    [wLampX, sLampZ, -Math.PI / 4],
    [eLampX, sLampZ, Math.PI / 4],
    [188, 164, 0],
    [220, 164, 0],
  ];
  for (const [x, z, rot] of crossbarLamps) {
    addCrossbarLamp(group, lampMats, lampGlobes, lampLights, x, z, WALK_TOP, rot);
  }

  addHydrant(group, wLampX - 1, nLampZ + 1, WALK_TOP);
  addHydrant(group, eLampX + 1, nLampZ + 1, WALK_TOP);
  addHydrant(group, wLampX - 1, sLampZ + 2, WALK_TOP);
  addHydrant(group, eLampX + 1, sLampZ + 2, WALK_TOP);

  // ---- Parked 1920s cars: parallel to the curb, on the roadway ----
  const carHalfW = 2.95; // includes running boards
  const gap = 0.9;
  const nCarZ = nWalkS + GW + gap + carHalfW;
  const sCarZ = sWalkN - GW - gap - carHalfW;
  const wCarX = wWalkE + CW + GW + gap + carHalfW;
  const eCarX = eWalkW - CW - GW - gap - carHalfW;
  const cars: Array<[number, number, number, number]> = [
    [-90, nCarZ, 0, 0x3a2a22], [-60, nCarZ, 0, 0x2a3a4a], [40, nCarZ, 0, 0x4a3020],
    [90, nCarZ, 0, 0x2c2c28], [-80, sCarZ, Math.PI, 0x3a3030], [50, sCarZ, Math.PI, 0x243040],
    [wCarX, -60, Math.PI / 2, 0x3a2c24], [wCarX, 70, Math.PI / 2, 0x2a3840],
    [eCarX, -70, -Math.PI / 2, 0x403028], [eCarX, 80, -Math.PI / 2, 0x2c3034],
    [170, 158, 0, 0x3a2820],
  ];
  for (const [x, z, r, c] of cars) addCar(group, x, z, r, c);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 28, 8),
    new THREE.MeshStandardMaterial({ color: 0xd8d0c0, roughness: 0.5 }),
  );
  pole.position.set(28, LAWN_Y + 14, 48);
  group.add(pole);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 4.5),
    new THREE.MeshStandardMaterial({ color: 0xb43333, side: THREE.DoubleSide, roughness: 0.7 }),
  );
  flag.position.set(32.2, LAWN_Y + 25, 48);
  group.add(flag);

  return { group, lampGlobes, lampLights };
}

export function setStreetNight(scape: Streetscape, night: boolean, golden: boolean): void {
  for (const g of scape.lampGlobes) {
    const mat = g.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = night ? 1.6 : golden ? 0.45 : 0.08;
  }
  for (const l of scape.lampLights) {
    l.intensity = night ? 26 : golden ? 5 : 0;
  }
}
