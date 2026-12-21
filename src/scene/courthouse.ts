import * as THREE from 'three';
import { COURTHOUSE_OUTLINE } from '../data/layout';
import type { TextureBank } from './textures';

function outlineShape(): THREE.Shape {
  const shape = new THREE.Shape();
  COURTHOUSE_OUTLINE.forEach(([x, z], i) => {
    if (i === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();
  return shape;
}

function addQuoins(group: THREE.Group, limestone: THREE.Material): void {
  const corners: Array<[number, number]> = [
    [-11, -38], [11, -38], [40, -7], [40, 17], [12, 38], [-12, 38], [-40, 17], [-40, -7],
    [25, -24], [-25, -24], [25, 34], [-25, 34],
  ];
  for (const [x, z] of corners) {
    for (let y = 1.2; y < 36; y += 2.4) {
      const q = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 1.5), limestone);
      q.position.set(x, y, z);
      q.castShadow = true;
      group.add(q);
    }
  }
}

function addWindow(
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY: number,
  w: number,
  h: number,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  group.add(mesh);
  return mesh;
}

export interface CourthouseBuild {
  group: THREE.Group;
  windows: THREE.Mesh[];
}

export function buildCourthouse(bank: TextureBank): CourthouseBuild {
  const group = new THREE.Group();
  group.name = 'courthouse';
  group.userData.buildingId = 'courthouse';

  const brick = new THREE.MeshStandardMaterial({
    map: bank.brickFor(0xd8c4a4),
    roughness: 0.86,
    metalness: 0.02,
  });
  const limestone = new THREE.MeshStandardMaterial({
    map: bank.limestone,
    roughness: 0.7,
    metalness: 0.04,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: bank.roof,
    roughness: 0.78,
    metalness: 0.05,
  });

  const walls = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 38, bevelEnabled: false }),
    brick,
  );
  walls.rotation.x = -Math.PI / 2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  walls.userData.buildingId = 'courthouse';
  group.add(walls);

  const roof = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 5.5, bevelEnabled: false }),
    roofMat,
  );
  roof.rotation.x = -Math.PI / 2;
  roof.position.y = 38;
  roof.scale.set(1.03, 1.03, 1);
  roof.castShadow = true;
  group.add(roof);

  const hip = new THREE.Mesh(new THREE.ConeGeometry(18, 8, 4), roofMat);
  hip.position.set(0, 44.5, 2);
  hip.rotation.y = Math.PI / 4;
  hip.castShadow = true;
  group.add(hip);

  const cornice = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 1.4, bevelEnabled: false }),
    limestone,
  );
  cornice.rotation.x = -Math.PI / 2;
  cornice.position.y = 36.6;
  cornice.scale.set(1.04, 1.04, 1);
  group.add(cornice);

  addQuoins(group, limestone);

  const windows: THREE.Mesh[] = [];
  const dayArch = new THREE.MeshStandardMaterial({ map: bank.archDay, roughness: 0.35 });
  const dayWin = new THREE.MeshStandardMaterial({ map: bank.windowDay, roughness: 0.35 });

  // South face — assumed main entrance (unverified).
  windows.push(addWindow(group, dayArch, -4.2, 24, 38.15, 0, 5.2, 12));
  windows.push(addWindow(group, dayArch, 4.2, 24, 38.15, 0, 5.2, 12));
  windows.push(addWindow(group, dayWin, -18, 22, 34.15, 0, 4.2, 10));
  windows.push(addWindow(group, dayWin, 18, 22, 34.15, 0, 4.2, 10));
  windows.push(addWindow(group, dayWin, -18, 8, 34.15, 0, 4.2, 7));
  windows.push(addWindow(group, dayWin, 18, 8, 34.15, 0, 4.2, 7));
  windows.push(addWindow(group, dayArch, -32, 22, 17.15, 0, 4.4, 10));
  windows.push(addWindow(group, dayArch, 32, 22, 17.15, 0, 4.4, 10));

  // North face
  windows.push(addWindow(group, dayArch, -4.2, 24, -38.15, Math.PI, 5.2, 12));
  windows.push(addWindow(group, dayArch, 4.2, 24, -38.15, Math.PI, 5.2, 12));
  windows.push(addWindow(group, dayWin, -18, 22, -24.15, Math.PI, 4.2, 10));
  windows.push(addWindow(group, dayWin, 18, 22, -24.15, Math.PI, 4.2, 10));

  // East / west arms
  windows.push(addWindow(group, dayArch, 40.15, 22, 5, Math.PI / 2, 5, 11));
  windows.push(addWindow(group, dayArch, -40.15, 22, 5, -Math.PI / 2, 5, 11));
  windows.push(addWindow(group, dayWin, 40.15, 8, 5, Math.PI / 2, 4.2, 7));
  windows.push(addWindow(group, dayWin, -40.15, 8, 5, -Math.PI / 2, 4.2, 7));

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 10, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.6 }),
  );
  door.position.set(0, 5.2, 38.2);
  group.add(door);

  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.35, 8, 18, Math.PI),
    limestone,
  );
  arch.position.set(0, 10.2, 38.25);
  group.add(arch);

  for (let i = 0; i < 5; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(14 - i * 0.4, 0.7, 1.6), limestone);
    step.position.set(0, 0.35 + i * 0.7, 40.2 + i * 1.5);
    step.receiveShadow = true;
    group.add(step);
  }

  const base = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 1.6, bevelEnabled: false }),
    limestone,
  );
  base.rotation.x = -Math.PI / 2;
  base.scale.set(1.02, 1.02, 1);
  group.add(base);

  return { group, windows };
}

export function setCourthouseNight(windows: THREE.Mesh[], night: boolean, bank: TextureBank): void {
  for (const w of windows) {
    const arched = (w.geometry as THREE.PlaneGeometry).parameters.height > 9.5;
    const mat = w.material as THREE.MeshStandardMaterial;
    mat.map = night ? (arched ? bank.archNight : bank.windowNight) : arched ? bank.archDay : bank.windowDay;
    mat.emissive = new THREE.Color(night ? 0x553310 : 0x000000);
    mat.emissiveIntensity = night ? 0.35 : 0;
    mat.needsUpdate = true;
  }
}
