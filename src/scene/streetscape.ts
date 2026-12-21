import * as THREE from 'three';
import { LAYOUT } from '../data/layout';
import type { TextureBank } from './textures';

export interface Streetscape {
  group: THREE.Group;
  lampGlobes: THREE.Mesh[];
  lampLights: THREE.PointLight[];
}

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

function addTree(group: THREE.Group, x: number, z: number, scale = 1): void {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55 * scale, 0.8 * scale, 8 * scale, 7),
    new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.9 }),
  );
  trunk.position.set(x, 4 * scale, z);
  trunk.castShadow = true;
  group.add(trunk);
  const leaf = new THREE.MeshStandardMaterial({ color: 0x3f6b2c, roughness: 0.85 });
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(5.4 * scale, 8, 7), leaf);
  canopy.position.set(x, 10.5 * scale, z);
  canopy.castShadow = true;
  group.add(canopy);
  const canopy2 = new THREE.Mesh(new THREE.SphereGeometry(3.8 * scale, 8, 7), leaf);
  canopy2.position.set(x + 2.2 * scale, 9.2 * scale, z - 1.4 * scale);
  group.add(canopy2);
}

function addBench(group: THREE.Group, x: number, z: number, rot = 0): void {
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a4a2c, roughness: 0.8 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(6, 0.35, 1.8), wood);
  seat.position.set(x, 1.5, z);
  seat.rotation.y = rot;
  group.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(6, 1.6, 0.25), wood);
  back.position.set(x, 2.3, z);
  back.rotation.y = rot;
  group.add(back);
}

function addLamp(
  group: THREE.Group,
  globes: THREE.Mesh[],
  lights: THREE.PointLight[],
  x: number,
  z: number,
): void {
  const iron = new THREE.MeshStandardMaterial({ color: 0x2a2a28, roughness: 0.45, metalness: 0.4 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 11, 8), iron);
  post.position.set(x, 5.5, z);
  post.castShadow = true;
  group.add(post);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0xf4f0e4,
      emissive: 0xffe2a0,
      emissiveIntensity: 0.08,
      roughness: 0.25,
    }),
  );
  globe.position.set(x, 11.6, z);
  group.add(globe);
  globes.push(globe);
  const light = new THREE.PointLight(0xffd9a0, 0, 55, 1.6);
  light.position.set(x, 11.6, z);
  group.add(light);
  lights.push(light);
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
  car.position.set(x, 0, z);
  car.rotation.y = rot;
  group.add(car);
}

function addHydrant(group: THREE.Group, x: number, z: number): void {
  const hyd = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.55, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x8b2a22, roughness: 0.5, metalness: 0.2 }),
  );
  hyd.position.set(x, 1.1, z);
  group.add(hyd);
}

export function buildStreetscape(bank: TextureBank): Streetscape {
  const group = new THREE.Group();
  const lampGlobes: THREE.Mesh[] = [];
  const lampLights: THREE.PointLight[] = [];

  const paving = new THREE.MeshStandardMaterial({ map: bank.paving, roughness: 0.92 });
  const walk = new THREE.MeshStandardMaterial({ map: bank.sidewalk, roughness: 0.88 });
  const grass = new THREE.MeshStandardMaterial({ map: bank.grass, roughness: 0.95 });

  const ground = mesh(new THREE.PlaneGeometry(720, 720), paving, 20, 0, 20);
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);

  const lawnW = LAYOUT.lawnEast - LAYOUT.lawnWest;
  const lawnD = LAYOUT.lawnSouth - LAYOUT.lawnNorth;
  const lawn = mesh(
    new THREE.PlaneGeometry(lawnW, lawnD),
    grass,
    (LAYOUT.lawnWest + LAYOUT.lawnEast) / 2,
    0.04,
    (LAYOUT.lawnNorth + LAYOUT.lawnSouth) / 2,
  );
  lawn.rotation.x = -Math.PI / 2;
  group.add(lawn);

  const pathMat = new THREE.MeshStandardMaterial({ map: bank.sidewalk, roughness: 0.86 });
  const pathNS = mesh(new THREE.BoxGeometry(8, 0.12, lawnD - 8), pathMat, 0, 0.08, (LAYOUT.lawnNorth + LAYOUT.lawnSouth) / 2);
  const pathEW = mesh(new THREE.BoxGeometry(lawnW - 8, 0.12, 8), pathMat, 0, 0.08, 8);
  group.add(pathNS, pathEW);

  const addWalk = (w: number, d: number, x: number, z: number) => {
    const m = mesh(new THREE.BoxGeometry(w, 0.28, d), walk, x, 0.14, z);
    group.add(m);
  };

  // Sidewalks along the four storefronts.
  addWalk(LAYOUT.eastFront - LAYOUT.westFront + 24, 12, 0, LAYOUT.northFront + 6);
  addWalk(LAYOUT.eastFront - LAYOUT.westFront + 24, 12, 0, LAYOUT.southFront - 6);
  addWalk(12, LAYOUT.southFront - LAYOUT.northFront + 8, LAYOUT.westFront + 6, 8);
  addWalk(12, LAYOUT.southFront - LAYOUT.northFront + 8, LAYOUT.eastFront - 6, 8);
  addWalk(90, 12, 198, 170);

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

  const lamps: Array<[number, number]> = [
    [-18, 48], [18, 48], [-18, -42], [18, -42],
    [-120, -112], [120, -112], [-120, 132], [120, 132],
    [-148, -20], [-148, 40], [148, -20], [148, 40],
    [0, -140], [0, 154], [-148, -140], [148, -140],
    [188, 164], [220, 164],
  ];
  for (const [x, z] of lamps) addLamp(group, lampGlobes, lampLights, x, z);

  addHydrant(group, -148, -140);
  addHydrant(group, 148, -140);
  addHydrant(group, -148, 154);
  addHydrant(group, 148, 154);

  const cars: Array<[number, number, number, number]> = [
    [-90, -136, 0, 0x3a2a22], [-60, -136, 0, 0x2a3a4a], [40, -136, 0, 0x4a3020],
    [90, -136, 0, 0x2c2c28], [-80, 150, Math.PI, 0x3a3030], [50, 150, Math.PI, 0x243040],
    [-146, -60, Math.PI / 2, 0x3a2c24], [-146, 70, Math.PI / 2, 0x2a3840],
    [146, -70, -Math.PI / 2, 0x403028], [146, 80, -Math.PI / 2, 0x2c3034],
    [170, 158, 0, 0x3a2820],
  ];
  for (const [x, z, r, c] of cars) addCar(group, x, z, r, c);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 28, 8),
    new THREE.MeshStandardMaterial({ color: 0xd8d0c0, roughness: 0.5 }),
  );
  pole.position.set(28, 14, 48);
  group.add(pole);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 4.5),
    new THREE.MeshStandardMaterial({ color: 0xb43333, side: THREE.DoubleSide, roughness: 0.7 }),
  );
  flag.position.set(32.2, 25, 48);
  group.add(flag);

  return { group, lampGlobes, lampLights };
}

export function setStreetNight(scape: Streetscape, night: boolean, golden: boolean): void {
  for (const g of scape.lampGlobes) {
    const mat = g.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = night ? 1.4 : golden ? 0.35 : 0.08;
  }
  for (const l of scape.lampLights) {
    l.intensity = night ? 28 : golden ? 4 : 0;
  }
}
