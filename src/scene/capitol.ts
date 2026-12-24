import * as THREE from 'three';
import { signTexture, type TextureBank } from './textures';
import { AD_ASPECT, getAdTexture } from './windowDisplays';

export interface CapitolBuild {
  group: THREE.Group;
  bulbs: THREE.Mesh[];
  windows: THREE.Mesh[];
  posterMats: THREE.MeshStandardMaterial[];
}

/**
 * Photo-matched 1924 Capitol Theatre facade (SE corner, facing North toward square at z ~ 176.4).
 * Matches capitol-theatre-exterior-1924.png: dark red-brown brick with bold pale-stone quoined pilasters,
 * three tall upper-story windows with ornate classical stone lintel crests, scalloped-cresting marquee
 * reading "CAPITOL • THEATRE", recessed glazed lobby & ticket booth, and the classical pedimented
 * "SCHOOL PALS" poster showcase at left.
 */
export function buildCapitolDetails(bank: TextureBank): CapitolBuild {
  const group = new THREE.Group();
  group.name = 'capitol-details';

  const brick = new THREE.MeshStandardMaterial({
    map: bank.brickFor(0x6e3326),
    bumpMap: bank.brickBump,
    bumpScale: 0.22,
    roughness: 0.85,
  });
  const stone = new THREE.MeshStandardMaterial({
    map: bank.limestone,
    bumpMap: bank.limestoneBump,
    bumpScale: 0.14,
    roughness: 0.66,
  });
  const darkIron = new THREE.MeshStandardMaterial({
    color: 0x1d1714,
    roughness: 0.45,
    metalness: 0.55,
  });
  const woodTrim = new THREE.MeshStandardMaterial({
    color: 0x3b2218,
    roughness: 0.55,
  });

  // 1) Main 3-story brick theatre front wall (x = 175..221, y = 0..40, z = 176.4)
  const facade = new THREE.Mesh(new THREE.BoxGeometry(46, 40, 3.6), brick);
  facade.position.set(198, 20, 176.4);
  facade.castShadow = true;
  facade.receiveShadow = true;
  facade.userData.buildingId = 'capitol';
  group.add(facade);

  // Bold alternating pale-stone quoined pilasters at left & right edges (matching 1924 photo!)
  for (const edgeX of [175.8, 220.2]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.8, 40, 1.0), stone);
    strip.position.set(edgeX, 20, 174.5);
    group.add(strip);
    let row = 0;
    for (let y = 1.6; y < 39.2; y += 2.1) {
      const wide = row % 2 === 0;
      const q = new THREE.Mesh(
        new THREE.BoxGeometry(wide ? 3.2 : 2.0, 1.65, 1.25),
        stone,
      );
      q.position.set(edgeX + (edgeX < 198 ? 0.5 : -0.5), y, 174.45);
      group.add(q);
      row++;
    }
  }

  // Slender vertical brick/stone pilaster piers framing the 3 upper window bays
  for (const px of [181.2, 191.8, 204.2, 214.8]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(1.3, 24.5, 0.9), brick);
    pil.position.set(px, 27.6, 174.55);
    group.add(pil);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 1.2), stone);
    cap.position.set(px, 39.4, 174.4);
    group.add(cap);
  }

  // 2) Stepped Classical Parapet & Cornice with "CAPITOL • 1924" stone crest
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(48.4, 1.8, 5.2), stone);
  cornice.position.set(198, 40.3, 175.6);
  cornice.castShadow = true;
  group.add(cornice);

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(46.6, 2.4, 2.2), brick);
  parapet.position.set(198, 42.2, 175.8);
  group.add(parapet);

  const centerPed = new THREE.Mesh(new THREE.BoxGeometry(18, 3.6, 2.6), stone);
  centerPed.position.set(198, 43.2, 175.6);
  group.add(centerPed);

  const tablet = new THREE.Mesh(
    new THREE.PlaneGeometry(15.6, 2.4),
    new THREE.MeshStandardMaterial({
      map: signTexture('CAPITOL  •  1924', '#d8cfbe', '#2d231b'),
      roughness: 0.6,
    }),
  );
  tablet.position.set(198, 43.2, 174.25);
  tablet.rotation.y = Math.PI;
  group.add(tablet);

  // 3) Three tall recessed upper-story windows per floor with ornate classical stone crest lintels
  const windows: THREE.Mesh[] = [];
  const winMat = new THREE.MeshStandardMaterial({ map: bank.windowDay, roughness: 0.3 });
  const winXs = [186.5, 198.0, 209.5];
  for (const y of [22.8, 33.2]) {
    for (const x of winXs) {
      const wg = new THREE.Group();
      wg.position.set(x, y, 174.55);
      wg.rotation.y = Math.PI;

      // Stone surround
      const surround = new THREE.Mesh(new THREE.BoxGeometry(7.0, 8.6, 0.55), stone);
      wg.add(surround);
      // Dark reveal
      const reveal = new THREE.Mesh(new THREE.BoxGeometry(5.6, 7.2, 0.65), darkIron);
      reveal.position.z = 0.05;
      wg.add(reveal);
      // Glazed pane (cleanly proud of reveal front at 0.375)
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.8), winMat);
      pane.position.z = 0.46;
      pane.userData.buildingId = 'capitol';
      wg.add(pane);
      windows.push(pane);

      // Projecting sill
      const sill = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.65, 1.0), stone);
      sill.position.set(0, -4.4, 0.25);
      wg.add(sill);

      // Ornate raised classical stone crest/scroll lintel (matching 1924 photo!)
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.9, 0.95), stone);
      lintel.position.set(0, 4.45, 0.22);
      wg.add(lintel);
      const crest = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 1.1), stone);
      crest.position.set(0, 5.15, 0.26);
      wg.add(crest);

      group.add(wg);
    }
  }

  // 4) Signature 1924 Projecting Rectangular Marquee (crisp 8 ft sidewalk canopy matching archival photo)
  const marqueeW = 38.0;
  const marqueeD = 8.0;
  const marqueeY = 13.8;
  const marqueeZ = 171.2;

  const marquee = new THREE.Mesh(
    new THREE.BoxGeometry(marqueeW, 4.2, marqueeD),
    darkIron,
  );
  marquee.position.set(198, marqueeY, marqueeZ);
  marquee.castShadow = true;
  marquee.userData.buildingId = 'capitol';
  group.add(marquee);

  // Decorative scalloped / Spanish-tile cresting along top front edge of marquee (1924 photo!)
  const crestBar = new THREE.Mesh(new THREE.BoxGeometry(marqueeW + 0.8, 0.5, 0.8), darkIron);
  crestBar.position.set(198, marqueeY + 2.35, marqueeZ - marqueeD / 2 + 0.2);
  group.add(crestBar);
  for (let i = 0; i < 22; i++) {
    const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.8, 8), darkIron);
    sc.rotation.x = Math.PI / 2;
    sc.position.set(179.8 + i * 1.73, marqueeY + 2.6, marqueeZ - marqueeD / 2 + 0.15);
    group.add(sc);
  }

  // Glowing front fascia ("CAPITOL • THEATRE") + side returns
  const fasciaMat = new THREE.MeshStandardMaterial({
    map: bank.marquee,
    roughness: 0.3,
    emissive: 0x442c0c,
    emissiveIntensity: 0.32,
  });
  const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(marqueeW - 0.6, 3.85), fasciaMat);
  frontFace.position.set(198, marqueeY, marqueeZ - marqueeD / 2 - 0.08);
  frontFace.rotation.y = Math.PI;
  group.add(frontFace);

  const sideSignMat = new THREE.MeshStandardMaterial({
    map: signTexture('CAPITOL', '#1b1512', '#fff6dc'),
    roughness: 0.35,
    emissive: 0x332008,
    emissiveIntensity: 0.25,
  });
  for (const [sx, rot] of [
    [198 - marqueeW / 2 - 0.08, -Math.PI / 2],
    [198 + marqueeW / 2 + 0.08, Math.PI / 2],
  ] as const) {
    const sf = new THREE.Mesh(new THREE.PlaneGeometry(marqueeD - 0.6, 3.6), sideSignMat);
    sf.position.set(sx, marqueeY, marqueeZ);
    sf.rotation.y = rot;
    group.add(sf);
  }

  // Coffered warm-cream marquee soffit ceiling underneath
  const soffit = new THREE.Mesh(
    new THREE.PlaneGeometry(marqueeW - 1.2, marqueeD - 1.2),
    new THREE.MeshStandardMaterial({
      color: 0xe8dcc2,
      emissive: 0xffcc66,
      emissiveIntensity: 0.22,
      roughness: 0.55,
    }),
  );
  soffit.rotation.x = Math.PI / 2;
  soffit.position.set(198, marqueeY - 2.14, marqueeZ);
  group.add(soffit);
  // Subtle dark-iron coffer ribs across the marquee underside
  for (const cx of [-12, -4, 4, 12]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, marqueeD - 0.8), darkIron);
    rib.position.set(198 + cx, marqueeY - 2.18, marqueeZ);
    group.add(rib);
  }

  // Diagonal iron tie-rods supporting the marquee from the brick facade
  for (const rx of [181, 215]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 13.5, 6), darkIron);
    rod.position.set(rx, marqueeY + 5.2, marqueeZ + 0.5);
    rod.rotation.x = -0.78;
    group.add(rod);
  }

  const marqueeLight = new THREE.PointLight(0xffd27a, 10, 44, 1.7);
  marqueeLight.position.set(198, marqueeY - 2.5, marqueeZ - 4.5);
  group.add(marqueeLight);

  // Shared bulb material (updated in setCapitolNight)
  const bulbs: THREE.Mesh[] = [];
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe8a8,
    emissive: 0xffcc66,
    emissiveIntensity: 0.35,
  });
  const bulbGeo = new THREE.SphereGeometry(0.24, 6, 6);
  for (let i = 0; i < 22; i++) {
    const bx = 179.8 + i * 1.73;
    const topB = new THREE.Mesh(bulbGeo, bulbMat);
    topB.position.set(bx, marqueeY + 2.02, marqueeZ - marqueeD / 2 - 0.16);
    group.add(topB);
    bulbs.push(topB);

    const botB = new THREE.Mesh(bulbGeo, bulbMat);
    botB.position.set(bx, marqueeY - 2.02, marqueeZ - marqueeD / 2 - 0.16);
    group.add(botB);
    bulbs.push(botB);
  }

  // Subtle scalloped lower fringe hanging below the marquee (Sesquicentennial matinee photo)
  const fringeMat = new THREE.MeshStandardMaterial({ color: 0x2a1c16, roughness: 0.7, side: THREE.DoubleSide });
  const scallops = 22;
  for (let i = 0; i < scallops; i++) {
    const fx = 198 - marqueeW / 2 + 0.9 + (i * (marqueeW - 1.8)) / (scallops - 1);
    const sc = new THREE.Mesh(new THREE.CircleGeometry(0.62, 12, Math.PI, Math.PI), fringeMat);
    sc.position.set(fx, marqueeY - 2.1, marqueeZ - marqueeD / 2 - 0.1);
    group.add(sc);
  }

  // 5) Recessed Glazed Lobby Vestibule, Ticket Booth & 1924 Feature Banner
  const lobbyBack = new THREE.Mesh(
    new THREE.BoxGeometry(34, 11.8, 1.0),
    woodTrim,
  );
  lobbyBack.position.set(198, 5.9, 174.4);
  group.add(lobbyBack);

  const lobbyDoors = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 9.6),
    new THREE.MeshStandardMaterial({ map: bank.storeDay, roughness: 0.3 }),
  );
  lobbyDoors.position.set(198, 5.4, 173.85);
  lobbyDoors.rotation.y = Math.PI;
  group.add(lobbyDoors);

  // Central 1924 glass-and-brass octagonal ticket booth tucked neatly under the marquee
  const boothZ = 172.0;
  const brassTrim = new THREE.MeshStandardMaterial({ color: 0xc99a3c, roughness: 0.34, metalness: 0.72 });
  const boothBase = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.1, 3.3, 8), woodTrim);
  boothBase.position.set(198, 1.65, boothZ);
  group.add(boothBase);
  const boothSill = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.22, 8), stone);
  boothSill.position.set(198, 3.38, boothZ);
  group.add(boothSill);
  const boothGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(1.85, 1.85, 3.4, 8),
    new THREE.MeshStandardMaterial({
      color: 0xe6c88a,
      emissive: 0xffc864,
      emissiveIntensity: 0.42,
      roughness: 0.18,
      transparent: true,
      opacity: 0.72,
    }),
  );
  boothGlass.position.set(198, 5.15, boothZ);
  group.add(boothGlass);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.55, 0.14), brassTrim);
    mull.position.set(198 + Math.cos(a) * 1.9, 5.15, boothZ + Math.sin(a) * 1.9);
    group.add(mull);
  }
  const boothCornice = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.1, 0.38, 8), brassTrim);
  boothCornice.position.set(198, 7.05, boothZ);
  group.add(boothCornice);
  const boothCap = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.15, 1.0, 8), darkIron);
  boothCap.position.set(198, 7.72, boothZ);
  group.add(boothCap);

  // Feature film banner ("The Perfect Flapper with Colleen Moore") under marquee
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 4.2),
    new THREE.MeshStandardMaterial({ map: bank.lobbyBanner, roughness: 0.48 }),
  );
  banner.position.set(198, 9.8, 173.4);
  banner.rotation.y = Math.PI;
  group.add(banner);

  // 6) Ornate Classical Pedimented "SCHOOL PALS" Poster Showcase at Left (exact 1924 photo detail!)
  const caseG = new THREE.Group();
  caseG.position.set(219.8, 0, 174.4);
  caseG.rotation.y = Math.PI;

  const caseBody = new THREE.Mesh(new THREE.BoxGeometry(6.8, 12.6, 1.6), stone);
  caseBody.position.y = 6.3;
  caseBody.castShadow = true;
  caseG.add(caseBody);

  // Fluted side pilasters
  for (const sx of [-2.9, 2.9]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 11.4, 1.9), stone);
    p.position.set(sx, 6.0, 0.15);
    caseG.add(p);
  }
  // Curved classical broken-arch pediment & finial on top
  const pedBase = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.85, 2.1), stone);
  pedBase.position.set(0, 12.8, 0.15);
  caseG.add(pedBase);
  const pedArch = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 1.6, 14, 1, false, 0, Math.PI), stone);
  pedArch.rotation.z = Math.PI / 2;
  pedArch.rotation.y = Math.PI / 2;
  pedArch.position.set(0, 13.0, 0.1);
  caseG.add(pedArch);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), stone);
  finial.position.set(0, 16.5, 0.15);
  caseG.add(finial);

  const brassFrame = new THREE.MeshStandardMaterial({
    color: 0xc99a3c,
    roughness: 0.34,
    metalness: 0.72,
  });
  const velvetMat = new THREE.MeshStandardMaterial({ color: 0x1e1312, roughness: 0.92 });
  const makePosterMat = (filename: string) => {
    const tex = getAdTexture(filename);
    return new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      roughness: 0.34,
      emissive: new THREE.Color(0xffe4b0),
      emissiveIntensity: 0.16,
    });
  };
  const fitPoster = (filename: string, maxW: number, maxH: number): [number, number] => {
    const aspect = AD_ASPECT[filename] ?? 0.68;
    let w = maxW;
    let h = w / aspect;
    if (h > maxH) {
      h = maxH;
      w = h * aspect;
    }
    return [w, h];
  };
  const posterMats: THREE.MeshStandardMaterial[] = [];

  // Left classical pediment showcase: "THE PHANTOM OF THE OPERA" (1925)
  const phantomFile = 'theatre-phantom-1925.jpg';
  const phantomMat = makePosterMat(phantomFile);
  posterMats.push(phantomMat);
  const leftBrass = new THREE.Mesh(new THREE.BoxGeometry(5.2, 10.0, 0.18), brassFrame);
  leftBrass.position.set(0, 6.2, 0.82);
  caseG.add(leftBrass);
  const leftVelvet = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 9.55), velvetMat);
  leftVelvet.position.set(0, 6.2, 0.92);
  caseG.add(leftVelvet);
  const [phW, phH] = fitPoster(phantomFile, 4.65, 9.2);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(phW, phH), phantomMat);
  poster.position.set(0, 6.2, 0.95);
  caseG.add(poster);
  group.add(caseG);

  // Right-side showcase: "THE GOLD RUSH" (1925)
  const goldRushFile = 'theatre-goldrush-1925.jpg';
  const rightCase = new THREE.Mesh(new THREE.BoxGeometry(5.0, 10.4, 0.9), darkIron);
  rightCase.position.set(176.2, 5.2, 174.3);
  group.add(rightCase);
  const rightBrass = new THREE.Mesh(new THREE.BoxGeometry(4.85, 9.85, 0.18), brassFrame);
  rightBrass.position.set(176.2, 5.2, 173.82);
  group.add(rightBrass);
  const rightVelvet = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 9.4), velvetMat);
  rightVelvet.position.set(176.2, 5.2, 173.71);
  rightVelvet.rotation.y = Math.PI;
  group.add(rightVelvet);
  const goldRushMat = makePosterMat(goldRushFile);
  posterMats.push(goldRushMat);
  const [grW, grH] = fitPoster(goldRushFile, 4.35, 9.0);
  const rightPoster = new THREE.Mesh(new THREE.PlaneGeometry(grW, grH), goldRushMat);
  rightPoster.position.set(176.2, 5.2, 173.68);
  rightPoster.rotation.y = Math.PI;
  group.add(rightPoster);

  // Flanking illuminated brass-framed lobby poster boxes ("THE LOST WORLD" & "THE FRESHMAN", 1925)
  const lobbyPosters: Array<[number, string]> = [
    [183.4, 'theatre-lostworld-1925.jpg'],
    [212.6, 'theatre-freshman-1925.jpg'],
  ];
  for (const [px, filename] of lobbyPosters) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(4.2, 7.6, 0.45), brassFrame);
    box.position.set(px, 4.9, 173.85);
    group.add(box);
    const lVelvet = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 7.2), velvetMat);
    lVelvet.position.set(px, 4.9, 173.61);
    lVelvet.rotation.y = Math.PI;
    group.add(lVelvet);
    const pMat = makePosterMat(filename);
    posterMats.push(pMat);
    const [lw, lh] = fitPoster(filename, 3.65, 6.95);
    const pFace = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), pMat);
    pFace.position.set(px, 4.9, 173.57);
    pFace.rotation.y = Math.PI;
    group.add(pFace);
  }

  return { group, bulbs, windows, posterMats };
}

export function setCapitolNight(build: CapitolBuild, night: boolean, bank: TextureBank): void {
  const seenBulbs = new Set<THREE.MeshStandardMaterial>();
  for (const b of build.bulbs) {
    const mat = b.material as THREE.MeshStandardMaterial;
    if (seenBulbs.has(mat)) continue;
    seenBulbs.add(mat);
    mat.emissiveIntensity = night ? 1.4 : 0.35;
  }
  const seenWins = new Set<THREE.MeshStandardMaterial>();
  for (const w of build.windows) {
    const mat = w.material as THREE.MeshStandardMaterial;
    if (seenWins.has(mat)) continue;
    seenWins.add(mat);
    mat.map = night ? bank.windowNight : bank.windowDay;
    mat.emissive = new THREE.Color(night ? 0x664411 : 0x000000);
    mat.emissiveIntensity = night ? 0.5 : 0;
    mat.needsUpdate = true;
  }
  for (const pm of build.posterMats) {
    pm.emissive = new THREE.Color(night ? 0x8a5c1c : 0x3a260a);
    pm.emissiveIntensity = night ? 0.85 : 0.14;
    pm.needsUpdate = true;
  }
}
