import * as THREE from 'three';
import { CAVALLI_STORE as C } from '../data/cavalliStore';
import { LAYOUT } from '../data/layout';
import { signTexture, type TextureBank } from './textures';

export function buildCavalliStore(bank: TextureBank): THREE.Group {
  const root = new THREE.Group();
  root.name = 'cavalli-grocery';

  const width = C.southZ - C.northZ;
  const depth = C.backX - C.frontX;
  const facade = new THREE.Group();
  facade.position.set(C.frontX, 0, C.centerZ);
  facade.rotation.y = -Math.PI / 2;
  root.add(facade);

  const brick = new THREE.MeshStandardMaterial({ map: bank.brickFor(0x94503a), bumpMap: bank.brickBump, bumpScale: 0.2, roughness: 0.9 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x3c6952, roughness: 0.72 });
  const stone = new THREE.MeshStandardMaterial({ map: bank.limestone, color: 0xd8ccb4, roughness: 0.85 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x68462b, roughness: 0.8 });
  const glass = new THREE.MeshStandardMaterial({ map: bank.storeDay, roughness: 0.35 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x30251b, roughness: 0.5 });
  const roof = new THREE.MeshStandardMaterial({ map: bank.roof, roughness: 0.95 });
  const walk = new THREE.MeshStandardMaterial({ map: bank.sidewalk, color: 0xd0c9b9, roughness: 0.92 });

  const box = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    facade.add(m);
    return m;
  };

  // Widen the South Main sidewalk directly in front of this separate store.
  const ext = C.frontX - LAYOUT.sMainEast;
  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(ext, C.sidewalkY, width), walk);
  sidewalk.position.set(LAYOUT.sMainEast + ext / 2, C.sidewalkY / 2, C.centerZ);
  sidewalk.receiveShadow = true;
  root.add(sidewalk);

  box(width, 17, depth, 0, 8.5, -depth / 2, brick);
  box(width + 0.8, 0.65, depth + 0.8, 0, 17.1, -depth / 2, stone);
  box(width, 1.3, 0.7, 0, 17.9, -0.1, brick);
  box(width + 0.4, 0.3, 0.9, 0, 18.65, -0.1, stone);
  box(width - 0.4, 0.15, depth - 0.4, 0, 17.48, -depth / 2, roof);

  // Painted timber storefront, central glazed door and two grocery display windows.
  box(width - 0.8, 10.4, 0.22, 0, 5.6, 0.08, trim);
  for (const x of [-8.5, 8.5]) {
    box(9.2, 2.0, 0.35, x, 1.5, 0.25, trim);
    box(8.5, 6.1, 0.12, x, 5.65, 0.28, glass);
    box(9.3, 0.25, 0.65, x, 2.55, 0.35, stone);
    box(0.16, 6.2, 0.25, x, 5.65, 0.38, trim);
    for (const dx of [-4.65, 4.65]) box(0.3, 6.6, 0.4, x + dx, 5.65, 0.35, trim);
    box(9.3, 1.25, 0.12, x, 9.45, 0.28, dark);
    for (const dx of [-3, 0, 3]) box(0.12, 1.25, 0.22, x + dx, 9.45, 0.36, trim);
  }

  box(4.6, 8.5, 0.3, 0, 4.75, 0.3, wood);
  box(3.5, 5.3, 0.12, 0, 5.85, 0.49, dark);
  box(3.5, 1.8, 0.12, 0, 1.8, 0.49, trim);
  box(0.12, 5.3, 0.16, 0, 5.85, 0.57, wood);
  box(0.15, 0.5, 0.2, 1.75, 4.3, 0.62, stone);
  for (const x of [-2.6, 2.6]) box(0.45, 9.2, 0.55, x, 5.1, 0.35, trim);
  for (const x of [-13.6, 13.6]) box(0.8, 16.5, 0.65, x, 8.5, 0.25, stone);

  // Large fascia sign, unobstructed by an awning.
  box(25.5, 4.0, 0.55, 0, 12.65, 0.35, trim);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(24.6, 3.3),
    new THREE.MeshStandardMaterial({
      map: signTexture('CAVALLI’S GROCERY', '#263f31', '#fff4cf'),
      roughness: 0.65,
    }),
  );
  sign.name = 'cavalli-grocery-sign';
  sign.position.set(0, 12.65, 0.64);
  facade.add(sign);

  const upper = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 1.5),
    new THREE.MeshStandardMaterial({
      map: signTexture('GROCERIES · PRODUCE', '#d8ccb4', '#3d3024'),
      roughness: 0.8,
    }),
  );
  upper.position.set(0, 15.65, 0.12);
  facade.add(upper);

  // The west-facing facade sits in daytime shade; retain readable detail in the painted front.
  for (const mat of [brick, trim, stone, wood, glass]) {
    mat.emissive.set(0xffffff);
    mat.emissiveMap = mat.map;
    mat.emissiveIntensity = 0.28;
    if (!mat.map) mat.emissive.copy(mat.color);
  }
  const signMat = sign.material as THREE.MeshStandardMaterial;
  signMat.emissive.set(0xffffff);
  signMat.emissiveMap = signMat.map;
  signMat.emissiveIntensity = 0.65;

  return root;
}
