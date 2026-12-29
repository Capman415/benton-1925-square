import * as THREE from 'three';
import type { TextureBank } from './textures';
import type { NightGlowEntry } from './storefrontDressing';

export interface SouthMainBuild {
  group: THREE.Group;
  nightGlows: NightGlowEntry[];
  lampGlobes: THREE.Mesh[];
  lampLights: THREE.PointLight[];
}

/**
 * Proper recessed 1925 commercial side door, built in a flank group's local frame
 * (local +z points out of the wall, wall face at z = 0). Replaces the old flat brown
 * rectangle: stone threshold + lintel, projecting dark jambs/head forming a reveal,
 * a door leaf set back inside the reveal with an upper glazed lite (with muntin) over
 * two recessed lower panels, brass lever handle and brass kickplate.
 * Uses only shared/untextured color materials, so GPU texture memory is unchanged.
 */
function addRecessedSideDoor(
  parent: THREE.Group,
  x: number,
  w: number,
  h: number,
  mats: {
    wood: THREE.Material;
    dark: THREE.Material;
    glass: THREE.Material;
    stone: THREE.Material;
    brass: THREE.Material;
  },
  buildingId?: string,
): void {
  const g = new THREE.Group();
  g.position.set(x, 0, 0);
  parent.add(g);
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, px: number, py: number, pz: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    if (buildingId) m.userData.buildingId = buildingId;
    g.add(m);
    return m;
  };
  const J = 0.3; // jamb width
  const base = 0.22; // top of threshold
  const top = base + h; // underside of head jamb
  const front = 0.3; // front face of the projecting jambs
  // Dark reveal back + jambs + head (the leaf sits back inside this reveal)
  add(new THREE.BoxGeometry(w + J * 2, h + J, 0.06), mats.dark, 0, base + (h + J) / 2, 0.03);
  for (const sx of [-1, 1]) {
    add(new THREE.BoxGeometry(J, h + J, front), mats.dark, sx * (w / 2 + J / 2), base + (h + J) / 2, front / 2);
  }
  add(new THREE.BoxGeometry(w + J * 2, J, front), mats.dark, 0, top + J / 2, front / 2);

  // Door leaf, recessed behind the jamb front
  const LZ = 0.1;
  const leaf = add(new THREE.BoxGeometry(w - 0.06, h - 0.06, 0.12), mats.wood, 0, base + h / 2, LZ);
  void leaf;
  const lf = LZ + 0.06;
  const ST = 0.3;
  const innerW = w - 0.06 - ST * 2;
  const liteTop = base + h - 0.42;
  const liteBot = base + h * 0.5;
  const glass = add(new THREE.PlaneGeometry(innerW, liteTop - liteBot), mats.glass, 0, (liteTop + liteBot) / 2, lf + 0.004);
  void glass;
  // muntin cross in the glazed lite
  add(new THREE.BoxGeometry(0.08, liteTop - liteBot, 0.04), mats.wood, 0, (liteTop + liteBot) / 2, lf + 0.012);
  add(new THREE.BoxGeometry(innerW, 0.08, 0.04), mats.wood, 0, (liteTop + liteBot) / 2, lf + 0.012);
  // stiles and rails
  for (const sx of [-1, 1]) {
    add(new THREE.BoxGeometry(ST, h - 0.06, 0.04), mats.wood, sx * (w / 2 - 0.03 - ST / 2), base + h / 2, lf + 0.02);
  }
  add(new THREE.BoxGeometry(innerW, 0.4, 0.04), mats.wood, 0, base + h - 0.22, lf + 0.02);
  const lockTop = liteBot;
  const lockBot = liteBot - 0.42;
  add(new THREE.BoxGeometry(innerW, 0.42, 0.04), mats.wood, 0, (lockTop + lockBot) / 2, lf + 0.02);
  add(new THREE.BoxGeometry(innerW, 0.5, 0.04), mats.wood, 0, base + 0.28, lf + 0.02);
  // two recessed lower panels side by side separated by a muntin
  const pTop = lockBot;
  const pBot = base + 0.53;
  const pw = (innerW - 0.22) / 2;
  for (const sx of [-1, 1]) {
    const px = sx * (0.11 + pw / 2);
    add(new THREE.BoxGeometry(pw, pTop - pBot, 0.015), mats.dark, px, (pTop + pBot) / 2, lf + 0.004);
    add(new THREE.BoxGeometry(pw - 0.22, pTop - pBot - 0.22, 0.03), mats.wood, px, (pTop + pBot) / 2, lf + 0.012);
  }
  add(new THREE.BoxGeometry(0.22, pTop - pBot, 0.04), mats.wood, 0, (pTop + pBot) / 2, lf + 0.02);
  // brass kickplate and lever handle
  add(new THREE.BoxGeometry(w - 0.2, 0.36, 0.03), mats.brass, 0, base + 0.26, lf + 0.05);
  add(new THREE.BoxGeometry(0.12, 0.34, 0.05), mats.brass, w / 2 - 0.03 - ST / 2 - 0.02, base + 3.25, lf + 0.06);
  add(new THREE.BoxGeometry(0.46, 0.08, 0.08), mats.brass, w / 2 - 0.03 - ST / 2 - 0.2, base + 3.3, lf + 0.11);

  // Stone threshold / sill and stone lintel
  add(new THREE.BoxGeometry(w + J * 2 + 0.5, base, 0.62), mats.stone, 0, base / 2, 0.26);
  add(new THREE.BoxGeometry(w + J * 2 + 0.7, 0.55, 0.5), mats.stone, 0, top + J + 0.275, 0.2);
}

function carvedLimestoneFriezeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1536;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  // Warm buff Indiana limestone background with subtle ashlar joint lines & weathering
  const bg = ctx.createLinearGradient(0, 0, 0, 160);
  bg.addColorStop(0, '#cfc3a8');
  bg.addColorStop(0.5, '#d8ccb2');
  bg.addColorStop(1, '#c8bba0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1536, 160);

  // Subtle vertical limestone block joints
  ctx.strokeStyle = 'rgba(90, 78, 60, 0.22)';
  ctx.lineWidth = 2;
  for (let x = 192; x < 1536; x += 192) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 160);
    ctx.stroke();
  }

  // Carved incise shadow + warm highlight lettering: "1841   FIRST BAPTIST CHURCH   -1922-"
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const drawCarved = (text: string, x: number, y: number, size: number) => {
    ctx.font = `600 ${size}px Georgia, "Times New Roman", serif`;
    // Bottom-right stone highlight
    ctx.fillStyle = 'rgba(248, 240, 222, 0.72)';
    ctx.fillText(text, x + 2, y + 2);
    // Deep carved shadow
    ctx.fillStyle = 'rgba(68, 56, 40, 0.85)';
    ctx.fillText(text, x, y);
  };

  drawCarved('1841', 150, 84, 48);
  drawCarved('FIRST BAPTIST CHURCH', 768, 84, 68);
  drawCarved('-1922-', 1385, 84, 52);

  // Subtle carved border molding lines
  ctx.strokeStyle = 'rgba(84, 72, 54, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, 1516, 140);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function vintageBrickSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  // Weathered 1925 cream-on-brick painted sign (authentic period alternative to modern mural)
  ctx.fillStyle = 'rgba(240, 226, 194, 0.16)';
  ctx.fillRect(14, 14, 484, 228);
  ctx.strokeStyle = 'rgba(240, 226, 194, 0.52)';
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 18, 476, 220);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(245, 232, 198, 0.78)';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('O. Q. WILSON', 256, 74);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('JEWELER & OPTICIAN', 256, 128);
  ctx.fillStyle = 'rgba(235, 210, 156, 0.72)';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('DIAMONDS • WATCHES • GLASSES', 256, 178);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('807 PUBLIC SQUARE — BENTON, ILL.', 256, 214);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function stainedSanctuaryGlassTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, '#7c6542');
  g.addColorStop(0.5, '#a88c5c');
  g.addColorStop(1, '#6e5738');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 192, 384);

  // Leaded church window grid + top transom panels
  ctx.strokeStyle = '#2a2218';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 184, 376);
  ctx.beginPath();
  ctx.moveTo(96, 4);
  ctx.lineTo(96, 380);
  for (let y = 64; y < 384; y += 64) {
    ctx.moveTo(4, y);
    ctx.lineTo(188, y);
  }
  ctx.stroke();

  // Subtle amber diamond accents
  ctx.fillStyle = 'rgba(245, 215, 148, 0.25)';
  for (let y = 32; y < 384; y += 64) {
    for (const x of [48, 144]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 16);
      ctx.lineTo(x + 14, y);
      ctx.lineTo(x, y + 16);
      ctx.lineTo(x - 14, y);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function addSouthMainLamp(
  parent: THREE.Group,
  ironMat: THREE.Material,
  globeMat: THREE.Material,
  globes: THREE.Mesh[],
  lights: THREE.PointLight[],
  x: number,
  z: number,
): void {
  const lamp = new THREE.Group();
  lamp.position.set(x, 0.5, z);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 1.8, 10), ironMat);
  base.position.y = 0.9;
  lamp.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 9.2, 10), ironMat);
  pole.position.y = 6.2;
  lamp.add(pole);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.22, 0.4, 10), ironMat);
  cup.position.y = 11.0;
  lamp.add(cup);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.78, 14, 10), globeMat);
  globe.scale.set(1, 1.15, 1);
  globe.position.y = 11.95;
  lamp.add(globe);
  globes.push(globe);

  const light = new THREE.PointLight(0xffd9a0, 0, 50, 1.6);
  light.position.y = 12.0;
  lamp.add(light);
  lights.push(light);

  parent.add(lamp);
}

/**
 * Builds the photo-matched South Main Street west-side architectural ensemble:
 * 1) Long continuous 2-story red-brick side wing of 807 Public Square (126 ft along South Main,
 *    with 12 segmental-arched 2nd-floor windows, 2nd-floor iron landing, ground-floor arches/doors,
 *    weathered 1925 painted brick sign, and south storefront bay).
 * 2) 1922 First Baptist Church (201 S. Main St.) right behind it down South Main Street, featuring
 *    6 monumental buff-limestone cylindrical columns, carved "1841 FIRST BAPTIST CHURCH -1922-"
 *    entablature with dentil cornice, deep red-brown brick sanctuary front wall with 3 oak double
 *    doors, tall sanctuary windows, blind brick arches, and wide stepped stairs with iron handrails.
 */
export function buildSouthMainArchitecture(bank: TextureBank): SouthMainBuild {
  const group = new THREE.Group();
  group.name = 'south-main-architecture';

  const nightGlows: NightGlowEntry[] = [];
  const lampGlobes: THREE.Mesh[] = [];
  const lampLights: THREE.PointLight[] = [];

  const brick807Mat = new THREE.MeshStandardMaterial({
    map: bank.brickFor(0x8c3c2d),
    bumpMap: bank.brickBump,
    bumpScale: 0.24,
    roughness: 0.86,
  });
  const churchBrickMat = new THREE.MeshStandardMaterial({
    map: bank.brickFor(0x5d2c22),
    bumpMap: bank.brickBump,
    bumpScale: 0.22,
    roughness: 0.86,
  });
  const limestoneMat = new THREE.MeshStandardMaterial({
    map: bank.limestone,
    bumpMap: bank.limestoneBump,
    bumpScale: 0.12,
    color: 0xd8ccb4,
    roughness: 0.66,
  });
  const stepConcreteMat = new THREE.MeshStandardMaterial({
    map: bank.sidewalk,
    color: 0xc2c6ca,
    roughness: 0.78,
  });
  const terraCapMat = new THREE.MeshStandardMaterial({
    color: 0x9c452d,
    roughness: 0.72,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1d1c1b,
    roughness: 0.44,
    metalness: 0.58,
  });
  const oakDoorMat = new THREE.MeshStandardMaterial({
    color: 0x764522,
    roughness: 0.55,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x261d17,
    roughness: 0.62,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: bank.roof,
    roughness: 0.86,
  });
  const globeMat = new THREE.MeshStandardMaterial({
    color: 0xf6f0df,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
    roughness: 0.35,
  });

  // Shared lit / dark glazing materials for 807 side windows
  const winDarkMat = new THREE.MeshStandardMaterial({
    map: bank.archDay,
    color: 0xaab4bc,
    roughness: 0.3,
  });
  const winWarmMat = new THREE.MeshStandardMaterial({
    map: bank.archDay,
    color: 0xc0c6cc,
    roughness: 0.3,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  nightGlows.push({
    mat: winWarmMat,
    dayIntensity: 0,
    nightIntensity: 0.68,
    nightColor: 0xe8a445,
  });

  // ==========================================================================
  // 1) LONG 2-STORY RED-BRICK SIDE WING ON 807 PUBLIC SQUARE (x = -46.7..-25.3)
  //    Original s807 spans z = 168.3..246.3 (h = 32). Wing extends flush to z = 294.3!
  // ==========================================================================
  const wingX0 = -46.7;
  const wingX1 = -25.3;
  const wingW = wingX1 - wingX0; // 21.4 ft
  const wingCx = (wingX0 + wingX1) / 2;

  // Seamless brick wing extension from z = 246.3 to z = 294.3 (48 ft additional length -> 126 ft total!)
  const extZ0 = 246.3;
  const extZ1 = 294.3;
  const extLen = extZ1 - extZ0;
  const extH = 30.2; // slight historic stepped parapet drop halfway down the block
  const extBody = new THREE.Mesh(new THREE.BoxGeometry(wingW, extH, extLen), brick807Mat);
  extBody.position.set(wingCx, extH / 2, (extZ0 + extZ1) / 2);
  extBody.castShadow = true;
  extBody.receiveShadow = true;
  extBody.userData.buildingId = 's807';
  group.add(extBody);

  const extRoof = new THREE.Mesh(new THREE.BoxGeometry(wingW - 1.6, 0.5, extLen - 1.6), roofMat);
  extRoof.position.set(wingCx, extH + 0.25, (extZ0 + extZ1) / 2);
  group.add(extRoof);

  // Buff-stone parapet coping along the entire 126 ft east roofline (x = -25.3)
  const copingNorth = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 78.2), limestoneMat);
  copingNorth.position.set(wingX1 - 0.15, 32.35, 168.3 + 39.0);
  group.add(copingNorth);
  const copingSouth = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, extLen + 0.2), limestoneMat);
  copingSouth.position.set(wingX1 - 0.15, extH + 0.35, (extZ0 + extZ1) / 2);
  group.add(copingSouth);
  // Subtle brick parapet step-down pilaster at z = 246.3
  const stepPier = new THREE.Mesh(new THREE.BoxGeometry(0.9, 32.6, 1.4), brick807Mat);
  stepPier.position.set(wingX1 + 0.1, 16.3, 246.3);
  group.add(stepPier);

  // Helper to place a segmental-arched brick window on the east wall (x = -25.3, facing +X)
  const addEastArchedWin = (z: number, y: number, w: number, h: number, lit: boolean) => {
    const wg = new THREE.Group();
    wg.position.set(wingX1, y, z);
    wg.rotation.y = Math.PI / 2;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, h + 0.3, 0.22), darkWoodMat);
    frame.position.z = 0.06;
    wg.add(frame);

    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.1), lit ? winWarmMat : winDarkMat);
    pane.position.z = 0.28;
    pane.userData.buildingId = 's807';
    wg.add(pane);

    // Segmental brick-arch header cap
    const archCap = new THREE.Mesh(
      new THREE.CylinderGeometry((w + 0.5) / 2, (w + 0.5) / 2, 0.38, 12, 1, false, 0, Math.PI),
      brick807Mat,
    );
    archCap.rotation.z = Math.PI / 2;
    archCap.rotation.y = Math.PI / 2;
    archCap.scale.set(1, 0.38, 1);
    archCap.position.set(0, h / 2 + 0.15, 0.12);
    wg.add(archCap);

    // Buff limestone sill
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.85, 0.42, 0.68), limestoneMat);
    sill.position.set(0, -h / 2 - 0.22, 0.22);
    wg.add(sill);

    group.add(wg);
  };

  // Field notes (south-square-east-flank-s-main-to-church.md): 19 tall narrow segmental-arch 2nd-floor windows +
  // 1 upper fire-escape door with steel balcony (z = 191.5), spacing tightening midway down toward Church St.!
  const win2Zs = [
    183.5, // 1 corner window over 807 (z=191.5 is the upper fire-escape door on the iron balcony)
    200.0, 208.2, 216.4, 224.6, 232.8, // 5 widely spaced windows
    239.2, 244.8, 250.2, // 3 tighter windows
    255.2, 260.0, 264.8, 269.6, // 4 windows above Shoe Repair
    274.0, 278.0, 282.0, 286.0, 290.0, 293.0, // 6 tight windows to Church St. corner
  ];
  win2Zs.forEach((wz, idx) => {
    const isSouthSection = wz > 246;
    addEastArchedWin(wz, isSouthSection ? 21.6 : 22.8, isSouthSection ? 2.45 : 2.85, isSouthSection ? 6.7 : 7.4, idx % 2 === 0);
  });
  // White fire-escape door opening onto the 2nd-floor steel balcony at z = 191.5
  const fireDoor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 7.6, 3.0), limestoneMat);
  fireDoor.position.set(wingX1 + 0.08, 22.7, 191.5);
  group.add(fireDoor);

  // Restored 1925 1st-floor glazed segmental-arch windows along S. Main St. (north to south):
  // 3 high-set glazed arched windows + 2 tall glazed arched windows + working arched side doorway
  for (const bz of [203.0, 213.0, 223.0]) {
    addEastArchedWin(bz, 9.6, 2.6, 3.4, false);
  }
  for (const bz of [233.5, 241.5]) {
    addEastArchedWin(bz, 5.6, 3.0, 7.6, false);
  }

  // Small dark-iron 2nd-floor side landing / balcony near the north corner (z = 193, matching Street View!)
  const bal = new THREE.Group();
  bal.position.set(wingX1, 18.8, 193.0);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 5.2), ironMat);
  deck.position.set(1.3, 0, 0);
  bal.add(deck);
  for (const bz of [-2.3, 2.3]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 0.16), ironMat);
    brace.position.set(1.1, -1.1, bz);
    brace.rotation.z = 0.72;
    bal.add(brace);
  }
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 5.2), ironMat);
  frontRail.position.set(2.55, 3.0, 0);
  bal.add(frontRail);
  for (let i = 0; i <= 8; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 3.0, 0.09), ironMat);
    post.position.set(2.55, 1.5, -2.5 + (i * 5.0) / 8);
    bal.add(post);
  }
  for (const bz of [-2.55, 2.55]) {
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.14, 0.14), ironMat);
    sideRail.position.set(1.28, 3.0, bz);
    bal.add(sideRail);
  }
  group.add(bal);

  // Weathered 1925 painted brick sign near the north corner (authentic period signage)
  const signMat = new THREE.MeshStandardMaterial({
    map: vintageBrickSignTexture(),
    transparent: true,
    depthWrite: false,
    roughness: 0.9,
  });
  // Positioned cleanly above s807's corner canopy return (y=12.1) and below 2nd-floor sills (y=18.5)
  const brickSign = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 4.6), signMat);
  brickSign.position.set(wingX1 + 0.12, 15.3, 176.5);
  brickSign.rotation.y = Math.PI / 2;
  group.add(brickSign);

  // Ground-floor recessed wooden side entry doors (south of the restored arched windows)
  const sideDoorGlassMat = new THREE.MeshStandardMaterial({
    color: 0x2b3944,
    roughness: 0.14,
    metalness: 0.2,
  });
  const brassSideDoorMat = new THREE.MeshStandardMaterial({
    color: 0xc8a048,
    roughness: 0.26,
    metalness: 0.82,
  });
  for (const dz of [249.5, 258.5]) {
    const dg = new THREE.Group();
    dg.position.set(wingX1, 0, dz);
    dg.rotation.y = Math.PI / 2;
    addRecessedSideDoor(dg, 0, 3.2, 8.4, {
      wood: oakDoorMat,
      dark: darkWoodMat,
      glass: sideDoorGlassMat,
      stone: limestoneMat,
      brass: brassSideDoorMat,
    }, 's807');
    group.add(dg);
  }

  // Secondary South Main storefront bay near the south end of the brick wing (z = 266..288)
  const sfGroup = new THREE.Group();
  sfGroup.position.set(wingX1, 0, 277.0);
  sfGroup.rotation.y = Math.PI / 2;
  const sfCornice = new THREE.Mesh(new THREE.BoxGeometry(22.4, 1.35, 0.95), darkWoodMat);
  sfCornice.position.set(0, 11.4, 0.35);
  sfGroup.add(sfCornice);
  const sfBulk = new THREE.Mesh(new THREE.BoxGeometry(21.6, 2.2, 0.4), darkWoodMat);
  sfBulk.position.set(0, 1.1, 0.18);
  sfGroup.add(sfBulk);
  const sfGlass = new THREE.Mesh(new THREE.PlaneGeometry(20.6, 8.4), winWarmMat);
  sfGlass.position.set(0, 6.4, 0.34);
  sfGroup.add(sfGlass);
  group.add(sfGroup);

  // 4 Vintage black cast-iron single-globe streetlamps along the South Main west sidewalk
  for (const lz of [184, 222, 260, 298]) {
    addSouthMainLamp(group, ironMat, globeMat, lampGlobes, lampLights, -21.2, lz);
  }

  // ==========================================================================
  // 2) 1922 FIRST BAPTIST CHURCH (201 S. MAIN ST.) — z = 308..382, facing +X
  // ==========================================================================
  const church = new THREE.Group();
  church.name = 'first-baptist-church-1922';
  const chZ0 = 308;
  const chZ1 = 382;
  const chW = chZ1 - chZ0; // 74 ft wide frontage along South Main Street
  const chCz = (chZ0 + chZ1) / 2; // 345
  const chFrontWallX = -40.5;
  const chDepth = 62;
  const chBodyH = 40.5;

  // Main deep red-brown brick sanctuary mass (behind the colonnade)
  const sanctuaryBody = new THREE.Mesh(
    new THREE.BoxGeometry(chDepth, chBodyH, chW),
    churchBrickMat,
  );
  sanctuaryBody.position.set(chFrontWallX - chDepth / 2, chBodyH / 2, chCz);
  sanctuaryBody.castShadow = true;
  sanctuaryBody.receiveShadow = true;
  church.add(sanctuaryBody);

  // Limestone water table / plinth wrapping the brick sanctuary base
  const waterTable = new THREE.Mesh(new THREE.BoxGeometry(chDepth + 0.8, 4.6, chW + 0.8), limestoneMat);
  waterTable.position.set(chFrontWallX - chDepth / 2, 2.3, chCz);
  church.add(waterTable);

  // Classical brick & limestone roof parapet over the main sanctuary
  const sanctRoof = new THREE.Mesh(new THREE.BoxGeometry(chDepth - 2, 0.6, chW - 2), roofMat);
  sanctRoof.position.set(chFrontWallX - chDepth / 2, chBodyH + 0.3, chCz);
  church.add(sanctRoof);
  const sanctCornice = new THREE.Mesh(new THREE.BoxGeometry(chDepth + 1.8, 1.5, chW + 1.8), limestoneMat);
  sanctCornice.position.set(chFrontWallX - chDepth / 2, chBodyH - 0.5, chCz);
  church.add(sanctCornice);

  // Portico floor platform (y = 0 .. 4.6, extending east to column line x = -31.2)
  const porticoDeck = new THREE.Mesh(new THREE.BoxGeometry(10.2, 4.6, 66.0), stepConcreteMat);
  porticoDeck.position.set(-36.2, 2.3, chCz);
  porticoDeck.receiveShadow = true;
  church.add(porticoDeck);

  // Wide stepped concrete/limestone staircase descending to the South Main west sidewalk (x = -31.2 .. -25.4)
  const stepCount = 8;
  const stairW = 60.0;
  const totalRise = 4.1; // from sidewalk 0.5 to deck 4.6
  const totalRun = 5.8;
  for (let i = 0; i < stepCount; i++) {
    const frac = (i + 1) / stepCount;
    const stepH = totalRise * (1 - i / stepCount);
    const stepX = -31.2 + (i + 0.5) * (totalRun / stepCount);
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(totalRun / stepCount + 0.08, stepH, stairW),
      stepConcreteMat,
    );
    step.position.set(stepX, 0.5 + stepH / 2, chCz);
    step.receiveShadow = true;
    step.castShadow = true;
    church.add(step);
    void frac;
  }

  // Low gray-stone cheek walls flanking the stairs with terracotta/reddish-brick caps (exact Street View detail!)
  for (const side of [-1, 1] as const) {
    const cz = chCz + side * (stairW / 2 + 1.5);
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.2, 3.0), stepConcreteMat);
    cheek.position.set(-28.4, 2.1, cz);
    cheek.castShadow = true;
    church.add(cheek);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 3.4), terraCapMat);
    cap.position.set(-28.4, 3.9, cz);
    church.add(cap);
  }

  // 4 Black wrought-iron handrails descending the wide steps
  const handrailZs = [chCz - 29.2, chCz - 10.5, chCz + 10.5, chCz + 29.2];
  for (const hz of handrailZs) {
    const slopeRail = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 0.14), ironMat);
    slopeRail.position.set(-28.4, 5.1, hz);
    slopeRail.rotation.z = -0.58;
    church.add(slopeRail);
    for (const [px, py] of [[-31.0, 6.4], [-28.4, 4.9], [-25.8, 3.4]] as const) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.6, 0.12), ironMat);
      post.position.set(px, py - 1.1, hz);
      church.add(post);
    }
  }

  // 6 Monumental smooth buff-limestone cylindrical columns (x = -33.0)
  const colX = -33.0;
  const colZs = [317.5, 328.5, 339.5, 350.5, 361.5, 372.5];
  const colBaseY = 4.6;
  const shaftH = 24.4;
  for (const cz of colZs) {
    const col = new THREE.Group();
    col.position.set(colX, colBaseY, cz);

    // Square plinth + molded Tuscan torus base
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 3.4), limestoneMat);
    plinth.position.y = 0.36;
    col.add(plinth);
    const torus1 = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.68, 0.55, 20), limestoneMat);
    torus1.position.y = 0.98;
    col.add(torus1);
    const torus2 = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.54, 0.42, 20), limestoneMat);
    torus2.position.y = 1.44;
    col.add(torus2);

    // Gently tapered smooth cylindrical shaft
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.38, shaftH, 22), limestoneMat);
    shaft.position.y = 1.65 + shaftH / 2;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    col.add(shaft);

    // Necking ring + flared echinus + square abacus capital
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.14, 0.32, 20), limestoneMat);
    neck.position.y = 1.65 + shaftH + 0.16;
    col.add(neck);
    const echinus = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.18, 0.65, 20), limestoneMat);
    echinus.position.y = 1.65 + shaftH + 0.62;
    col.add(echinus);
    const abacus = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.62, 3.35), limestoneMat);
    abacus.position.y = 1.65 + shaftH + 1.24;
    col.add(abacus);

    church.add(col);
  }

  // Matching square limestone corner pilasters behind outer columns
  for (const pz of [313.5, 376.5]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(1.8, 27.5, 3.2), limestoneMat);
    pil.position.set(chFrontWallX + 0.7, colBaseY + 13.75, pz);
    church.add(pil);
  }

  // Heavy buff-limestone entablature + carved "1841 FIRST BAPTIST CHURCH -1922-" frieze + dentil cornice
  const entabY = colBaseY + 27.6; // 32.2
  const porticoW = 66.5;
  const porticoD = 10.6;
  const porticoCx = -36.0;

  // Architrave + frieze block
  const entabBlock = new THREE.Mesh(new THREE.BoxGeometry(porticoD, 5.2, porticoW), limestoneMat);
  entabBlock.position.set(porticoCx, entabY + 2.6, chCz);
  entabBlock.castShadow = true;
  church.add(entabBlock);

  // Carved stone lettering plane on the east face of the frieze
  const friezeMat = new THREE.MeshStandardMaterial({
    map: carvedLimestoneFriezeTexture(),
    roughness: 0.62,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  nightGlows.push({
    mat: friezeMat,
    dayIntensity: 0,
    nightIntensity: 0.36,
    nightColor: 0xffd28c,
  });
  const friezeFace = new THREE.Mesh(new THREE.PlaneGeometry(porticoW - 1.2, 4.4), friezeMat);
  friezeFace.position.set(porticoCx + porticoD / 2 + 0.06, entabY + 2.6, chCz);
  friezeFace.rotation.y = Math.PI / 2;
  church.add(friezeFace);

  // Carved dentil molding row under the projecting cornice
  for (let i = 0; i < 42; i++) {
    const dz = chCz - porticoW / 2 + 1.1 + (i * (porticoW - 2.2)) / 41;
    const dentil = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.72, 0.68), limestoneMat);
    dentil.position.set(porticoCx + porticoD / 2 + 0.35, entabY + 5.45, dz);
    church.add(dentil);
  }

  // Bold projecting classical stepped cornice + attic parapet
  const mainCornice = new THREE.Mesh(new THREE.BoxGeometry(porticoD + 2.6, 1.35, porticoW + 2.8), limestoneMat);
  mainCornice.position.set(porticoCx + 0.4, entabY + 6.45, chCz);
  mainCornice.castShadow = true;
  church.add(mainCornice);

  const atticParapet = new THREE.Mesh(new THREE.BoxGeometry(porticoD + 0.8, 2.2, porticoW + 0.8), limestoneMat);
  atticParapet.position.set(porticoCx, entabY + 8.15, chCz);
  church.add(atticParapet);

  // Sanctuary front wall details (recessed at x = chFrontWallX, facing +X):
  // 3 warm oak double-entry doors with bracketed limestone lintels + 3 tall sanctuary windows above!
  const stainedMat = new THREE.MeshStandardMaterial({
    map: stainedSanctuaryGlassTexture(),
    emissiveMap: stainedSanctuaryGlassTexture(),
    roughness: 0.32,
    emissive: new THREE.Color(0xffcf82),
    emissiveIntensity: 0.16,
  });
  nightGlows.push({
    mat: stainedMat,
    dayIntensity: 0.16,
    nightIntensity: 0.92,
    nightColor: 0xffc66e,
  });

  for (const dz of [334.0, 345.0, 356.0]) {
    // Oak double-entry door + transom
    const dg = new THREE.Group();
    dg.position.set(chFrontWallX, colBaseY, dz);
    dg.rotation.y = Math.PI / 2;

    const dSurround = new THREE.Mesh(new THREE.BoxGeometry(6.2, 9.8, 0.55), darkWoodMat);
    dSurround.position.set(0, 4.9, 0.12);
    dg.add(dSurround);

    for (const sx of [-1.42, 1.42]) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.65, 7.6, 0.25), oakDoorMat);
      leaf.position.set(sx, 3.8, 0.3);
      dg.add(leaf);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.18), ironMat);
      handle.position.set(sx > 0 ? sx - 1.05 : sx + 1.05, 3.6, 0.48);
      dg.add(handle);
    }

    // Glowing transom window above double doors
    const trans = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.65), stainedMat);
    trans.position.set(0, 8.65, 0.42);
    dg.add(trans);

    // Bracketed buff-limestone lintel cornice above each door
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.95, 1.35), limestoneMat);
    lintel.position.set(0, 10.35, 0.52);
    dg.add(lintel);
    for (const bx of [-3.1, 3.1]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.45, 1.05), limestoneMat);
      bracket.position.set(bx, 9.35, 0.45);
      dg.add(bracket);
    }

    // Tall limestone-trimmed sanctuary window centered above each door
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(5.4, 10.8, 0.28), limestoneMat);
    wFrame.position.set(0, 18.6, 0.08);
    dg.add(wFrame);
    const wGlass = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 9.8), stainedMat);
    wGlass.position.set(0, 18.6, 0.32);
    dg.add(wGlass);
    const wSill = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.65, 0.88), limestoneMat);
    wSill.position.set(0, 13.0, 0.32);
    dg.add(wSill);

    church.add(dg);
  }

  // 2 Flanking glazed stained/amber diamond-pane arched church windows on outer portico bays (z = 323, z = 367)
  for (const bz of [323.0, 367.0]) {
    const bg = new THREE.Group();
    bg.position.set(chFrontWallX, colBaseY + 11.5, bz);
    bg.rotation.y = Math.PI / 2;

    // Dark recessed sash backing + lower rectangular stained-glass pane + semicircular arched fanlight
    const frameBack = new THREE.Mesh(new THREE.BoxGeometry(4.85, 10.1, 0.24), darkWoodMat);
    frameBack.position.z = 0.08;
    bg.add(frameBack);
    const fanBack = new THREE.Mesh(new THREE.CircleGeometry(2.42, 22, 0, Math.PI), darkWoodMat);
    fanBack.position.set(0, 4.95, 0.21);
    bg.add(fanBack);

    const rectGlass = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 9.65), stainedMat);
    rectGlass.position.set(0, 0.02, 0.24);
    bg.add(rectGlass);
    const archGlass = new THREE.Mesh(new THREE.CircleGeometry(2.18, 22, 0, Math.PI), stainedMat);
    archGlass.position.set(0, 4.85, 0.25);
    bg.add(archGlass);

    // Classic dark wood vertical center mullion + spring-line transom bar
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.16, 11.8, 0.14), darkWoodMat);
    mullion.position.set(0, 0.95, 0.28);
    bg.add(mullion);
    const transomBar = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.18, 0.14), darkWoodMat);
    transomBar.position.set(0, 4.85, 0.28);
    bg.add(transomBar);

    // Brick arch hood + limestone keystone + springer blocks + sill
    const archTrim = new THREE.Mesh(
      new THREE.TorusGeometry(2.45, 0.26, 8, 18, Math.PI),
      churchBrickMat,
    );
    archTrim.position.set(0, 4.9, 0.22);
    bg.add(archTrim);
    const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.55), limestoneMat);
    keystone.position.set(0, 7.35, 0.26);
    bg.add(keystone);
    for (const sx of [-2.55, 2.55]) {
      const springer = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 0.52), limestoneMat);
      springer.position.set(sx, 4.85, 0.24);
      bg.add(springer);
    }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.72, 0.88), limestoneMat);
    sill.position.set(0, -5.2, 0.32);
    bg.add(sill);

    church.add(bg);
  }

  // Warm portico ceiling uplights for Evening architectural illumination of the 6 limestone columns
  for (const lz of [328.5, 345.0, 361.5]) {
    const pLight = new THREE.PointLight(0xffd699, 0, 58, 1.5);
    pLight.position.set(-35.5, 29.5, lz);
    church.add(pLight);
    lampLights.push(pLight);
  }

  group.add(church);
  return { group, nightGlows, lampGlobes, lampLights };
}

export function setSouthMainNight(sm: SouthMainBuild, night: boolean, golden: boolean): void {
  for (const g of sm.nightGlows) {
    g.mat.emissive = new THREE.Color(night ? g.nightColor : g.dayIntensity > 0 ? g.nightColor : 0x000000);
    g.mat.emissiveIntensity = night ? g.nightIntensity : g.dayIntensity;
    g.mat.needsUpdate = true;
  }
  for (const globe of sm.lampGlobes) {
    const mat = globe.material as THREE.MeshStandardMaterial;
    mat.emissive = new THREE.Color(night ? 0xffd280 : golden ? 0xffb858 : 0x000000);
    mat.emissiveIntensity = night ? 1.5 : golden ? 0.55 : 0;
  }
  for (const light of sm.lampLights) {
    light.intensity = night ? 1.9 : golden ? 0.55 : 0;
  }
}
