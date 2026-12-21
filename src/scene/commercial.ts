import * as THREE from 'three';
import type { BuildingSpec } from '../data/layout';
import type { TextureBank } from './textures';
import { signTexture } from './textures';

export interface BuiltBuilding {
  spec: BuildingSpec;
  group: THREE.Group;
  windows: THREE.Mesh[];
  storefronts: THREE.Mesh[];
  wallMats: THREE.MeshStandardMaterial[];
}

interface Front {
  axis: 'x' | 'z';
  dir: 1 | -1;
  pos: number;
  along0: number;
  along1: number;
}

function frontOf(spec: BuildingSpec): Front {
  if (spec.side === 'north') {
    return { axis: 'z', dir: 1, pos: spec.z1, along0: spec.x0, along1: spec.x1 };
  }
  if (spec.side === 'south' || spec.side === 'capitol') {
    return { axis: 'z', dir: -1, pos: spec.z0, along0: spec.x0, along1: spec.x1 };
  }
  if (spec.side === 'west') {
    return { axis: 'x', dir: 1, pos: spec.x1, along0: spec.z0, along1: spec.z1 };
  }
  return { axis: 'x', dir: -1, pos: spec.x0, along0: spec.z0, along1: spec.z1 };
}

function placeOnFront(front: Front, along: number, y: number, inset: number): THREE.Vector3 {
  if (front.axis === 'z') return new THREE.Vector3(along, y, front.pos + front.dir * inset);
  return new THREE.Vector3(front.pos + front.dir * inset, y, along);
}

function rotFor(front: Front): number {
  if (front.axis === 'z') return front.dir > 0 ? 0 : Math.PI;
  return front.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
}

export function buildCommercial(spec: BuildingSpec, bank: TextureBank): BuiltBuilding {
  const group = new THREE.Group();
  group.userData.buildingId = spec.id;
  const w = spec.x1 - spec.x0;
  const d = spec.z1 - spec.z0;
  const h = spec.height;
  const cx = (spec.x0 + spec.x1) / 2;
  const cz = (spec.z0 + spec.z1) / 2;

  const wallMat = new THREE.MeshStandardMaterial({
    map: spec.material === 'frame' ? bank.brickFor(0xb08958) : bank.brickFor(spec.brick),
    roughness: 0.88,
    metalness: 0.03,
    color: spec.material === 'fireproof' ? 0xddd0c8 : 0xffffff,
  });
  const walls = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  walls.position.set(cx, h / 2, cz);
  walls.castShadow = true;
  walls.receiveShadow = true;
  walls.userData.buildingId = spec.id;
  group.add(walls);

  const roofMat = new THREE.MeshStandardMaterial({ map: bank.roof, roughness: 0.8 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 1.1, d + 0.8), roofMat);
  roof.position.set(cx, h + 0.4, cz);
  roof.castShadow = true;
  group.add(roof);

  const trim = new THREE.MeshStandardMaterial({
    map: bank.limestone,
    color: spec.material === 'fireproof' ? 0xe8e0d2 : 0xd8c8b0,
    roughness: 0.7,
  });
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 1.3, d + 1.2), trim);
  cornice.position.set(cx, h - 0.4, cz);
  group.add(cornice);

  if (spec.material === 'fireproof') {
    const floors = Math.max(2, Math.round(spec.stories));
    for (let i = 1; i < floors; i++) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.7, d + 0.4), trim);
      band.position.set(cx, (h / floors) * i, cz);
      group.add(band);
    }
  }

  const front = frontOf(spec);
  const width = front.along1 - front.along0;
  const windows: THREE.Mesh[] = [];
  const storefronts: THREE.Mesh[] = [];
  const rot = rotFor(front);

  const storeH = Math.min(13, Math.max(10, h * 0.38));
  const storeBays = Math.max(1, Math.round(width / 14));
  const storeMat = new THREE.MeshStandardMaterial({ map: bank.storeDay, roughness: 0.4 });
  for (let b = 0; b < storeBays; b++) {
    const along = front.along0 + ((b + 0.5) * width) / storeBays;
    const bayW = Math.max(6, width / storeBays - 1.2);
    const store = new THREE.Mesh(new THREE.PlaneGeometry(bayW, storeH), storeMat.clone());
    store.position.copy(placeOnFront(front, along, storeH / 2 + 0.35, 0.16));
    store.rotation.y = rot;
    store.userData.buildingId = spec.id;
    group.add(store);
    storefronts.push(store);
  }

  const floors = Math.max(1, Math.round(spec.stories));
  if (floors > 1) {
    const bays = Math.max(1, Math.round(width / 9));
    const winMat = new THREE.MeshStandardMaterial({ map: bank.windowDay, roughness: 0.35 });
    const floorH = (h - storeH - 3.2) / Math.max(1, floors - 1);
    for (let f = 1; f < floors; f++) {
      const y = storeH + 2.4 + (f - 0.5) * floorH;
      for (let b = 0; b < bays; b++) {
        const along = front.along0 + ((b + 0.5) * width) / bays;
        const win = new THREE.Mesh(new THREE.PlaneGeometry(4.2, Math.min(6.4, floorH - 1.4)), winMat.clone());
        win.position.copy(placeOnFront(front, along, y, 0.18));
        win.rotation.y = rot;
        win.userData.buildingId = spec.id;
        group.add(win);
        windows.push(win);
      }
    }
  }

  if (spec.sign) {
    const signMat = new THREE.MeshStandardMaterial({
      map: signTexture(spec.sign, spec.material === 'fireproof' ? '#1a1612' : '#2a1c14'),
      roughness: 0.55,
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(width - 1.2, 34), 3.1), signMat);
    sign.position.copy(placeOnFront(front, (front.along0 + front.along1) / 2, storeH + 2.2, 0.24));
    sign.rotation.y = rot;
    group.add(sign);
  }

  if (spec.awning || spec.canopy) {
    const awnMat = new THREE.MeshStandardMaterial({
      map: spec.side === 'south' ? bank.awningGreen : bank.awningRed,
      roughness: 0.75,
      side: THREE.DoubleSide,
    });
    const depth = spec.canopy ? 9 : 5.5;
    const awn = new THREE.Mesh(new THREE.BoxGeometry(
      front.axis === 'z' ? width - 0.6 : depth,
      0.25,
      front.axis === 'z' ? depth : width - 0.6,
    ), awnMat);
    const mid = placeOnFront(front, (front.along0 + front.along1) / 2, storeH + 0.3, depth / 2);
    awn.position.copy(mid);
    awn.rotation.x = front.axis === 'z' ? front.dir * 0.12 : 0;
    awn.rotation.z = front.axis === 'x' ? -front.dir * 0.12 : 0;
    group.add(awn);
  }

  return { spec, group, windows, storefronts, wallMats: [wallMat] };
}

export function setBuildingNight(built: BuiltBuilding, night: boolean, bank: TextureBank): void {
  for (const w of built.windows) {
    const mat = w.material as THREE.MeshStandardMaterial;
    mat.map = night ? bank.windowNight : bank.windowDay;
    mat.emissive = new THREE.Color(night ? 0x664411 : 0x000000);
    mat.emissiveIntensity = night ? 0.45 : 0;
    mat.needsUpdate = true;
  }
  for (const s of built.storefronts) {
    const mat = s.material as THREE.MeshStandardMaterial;
    mat.map = night ? bank.storeNight : bank.storeDay;
    mat.emissive = new THREE.Color(night ? 0x553308 : 0x000000);
    mat.emissiveIntensity = night ? 0.4 : 0;
    mat.needsUpdate = true;
  }
}

export function tintBuilding(built: BuiltBuilding, color: number | null): void {
  for (const mat of built.wallMats) {
    mat.emissive = new THREE.Color(color ?? 0x000000);
    mat.emissiveIntensity = color ? 0.28 : 0;
  }
}
