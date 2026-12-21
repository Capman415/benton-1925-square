import * as THREE from 'three';
import type { TextureBank } from './textures';

export interface CapitolBuild {
  group: THREE.Group;
  bulbs: THREE.Mesh[];
  windows: THREE.Mesh[];
}

export function buildCapitolDetails(bank: TextureBank): CapitolBuild {
  const group = new THREE.Group();
  group.name = 'capitol-details';

  const brick = new THREE.MeshStandardMaterial({
    map: bank.brickFor(0x6a3228),
    roughness: 0.86,
  });
  const stone = new THREE.MeshStandardMaterial({ map: bank.limestone, roughness: 0.68 });

  // Street-facing theatre front rising behind the 1-story shops.
  const facade = new THREE.Mesh(new THREE.BoxGeometry(46, 40, 3.2), brick);
  facade.position.set(198, 20, 176.4);
  facade.castShadow = true;
  facade.userData.buildingId = 'capitol';
  group.add(facade);

  for (const x of [178, 188, 208, 218]) {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(2.2, 40, 1.2), stone);
    pilaster.position.set(x, 20, 174.6);
    group.add(pilaster);
  }

  const windows: THREE.Mesh[] = [];
  const winMat = new THREE.MeshStandardMaterial({ map: bank.windowDay, roughness: 0.35 });
  for (const y of [24, 33]) {
    for (const x of [183, 193, 203, 213]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 6.2), winMat.clone());
      win.position.set(x, y, 174.7);
      win.rotation.y = Math.PI;
      win.userData.buildingId = 'capitol';
      group.add(win);
      windows.push(win);
    }
  }

  const marquee = new THREE.Mesh(
    new THREE.BoxGeometry(42, 4.2, 12),
    new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.5 }),
  );
  marquee.position.set(198, 13.6, 168.8);
  marquee.castShadow = true;
  group.add(marquee);

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 3.8),
    new THREE.MeshStandardMaterial({
      map: bank.marquee,
      roughness: 0.35,
      emissive: 0x332208,
      emissiveIntensity: 0.25,
    }),
  );
  face.position.set(198, 13.6, 162.7);
  face.rotation.y = Math.PI;
  group.add(face);

  const marqueeLight = new THREE.PointLight(0xffd27a, 8, 40, 1.8);
  marqueeLight.position.set(198, 13.6, 160);
  group.add(marqueeLight);

  const bulbs: THREE.Mesh[] = [];
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe7a0,
    emissive: 0xffcc66,
    emissiveIntensity: 0.2,
  });
  for (let i = 0; i < 22; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), bulbMat.clone());
    bulb.position.set(178.5 + i * 1.85, 15.9, 162.8);
    group.add(bulb);
    bulbs.push(bulb);
    const bulb2 = bulb.clone();
    bulb2.position.y = 11.3;
    bulb2.position.z = 162.8;
    group.add(bulb2);
    bulbs.push(bulb2);
  }

  const booth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 8, 4.2), stone);
  booth.position.set(198, 4, 170);
  group.add(booth);
  const boothGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshStandardMaterial({ map: bank.storeDay, roughness: 0.3 }),
  );
  boothGlass.position.set(198, 5.2, 167.8);
  boothGlass.rotation.y = Math.PI;
  group.add(boothGlass);

  const posterCase = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 12, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x3a2a20, roughness: 0.55 }),
  );
  posterCase.position.set(176, 6.2, 170);
  group.add(posterCase);
  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 10.5),
    new THREE.MeshStandardMaterial({ map: bank.poster, roughness: 0.5 }),
  );
  poster.position.set(176, 6.4, 169.2);
  poster.rotation.y = Math.PI;
  group.add(poster);

  const posterCase2 = posterCase.clone();
  posterCase2.position.x = 220;
  group.add(posterCase2);
  const poster2 = poster.clone();
  poster2.position.x = 220;
  group.add(poster2);

  return { group, bulbs, windows };
}

export function setCapitolNight(build: CapitolBuild, night: boolean, bank: TextureBank): void {
  for (const b of build.bulbs) {
    const mat = b.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = night ? 1.6 : 0.15;
  }
  for (const w of build.windows) {
    const mat = w.material as THREE.MeshStandardMaterial;
    mat.map = night ? bank.windowNight : bank.windowDay;
    mat.emissive = new THREE.Color(night ? 0x664411 : 0x000000);
    mat.emissiveIntensity = night ? 0.4 : 0;
    mat.needsUpdate = true;
  }
}
