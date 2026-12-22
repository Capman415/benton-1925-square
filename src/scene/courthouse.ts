import * as THREE from 'three';
import { COURTHOUSE_OUTLINE } from '../data/layout';
import { signTexture, type TextureBank } from './textures';

function outlineShape(): THREE.Shape {
  const shape = new THREE.Shape();
  COURTHOUSE_OUTLINE.forEach(([x, z], i) => {
    if (i === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();
  return shape;
}

/** Builds a truncated 4-sided mansard roof section with a subtle concave Second Empire profile. */
function addMansardSection(
  group: THREE.Group,
  roofMat: THREE.Material,
  trimMat: THREE.Material,
  cx: number,
  cz: number,
  widthX: number,
  depthZ: number,
  baseY: number,
  height: number,
): void {
  const lowerH = height * 0.58;
  const upperH = height * 0.42;

  const lowGeo = new THREE.CylinderGeometry(0.74, 1.0, lowerH, 4, 1);
  lowGeo.rotateY(Math.PI / 4);
  const low = new THREE.Mesh(lowGeo, roofMat);
  low.scale.set(widthX / Math.SQRT2, 1, depthZ / Math.SQRT2);
  low.position.set(cx, baseY + lowerH / 2, cz);
  low.castShadow = true;
  low.receiveShadow = true;
  low.userData.buildingId = 'courthouse';
  group.add(low);

  const upGeo = new THREE.CylinderGeometry(0.56, 0.74, upperH, 4, 1);
  upGeo.rotateY(Math.PI / 4);
  const up = new THREE.Mesh(upGeo, roofMat);
  up.scale.set(widthX / Math.SQRT2, 1, depthZ / Math.SQRT2);
  up.position.set(cx, baseY + lowerH + upperH / 2, cz);
  up.castShadow = true;
  up.receiveShadow = true;
  up.userData.buildingId = 'courthouse';
  group.add(up);

  const deckW = widthX * 0.56;
  const deckD = depthZ * 0.56;
  const deckCap = new THREE.Mesh(new THREE.BoxGeometry(deckW + 0.6, 0.5, deckD + 0.6), trimMat);
  deckCap.position.set(cx, baseY + height + 0.15, cz);
  group.add(deckCap);
}

/** Adds alternating long-and-short pale limestone corner quoins matching the 1916 & 2018 photos.
 *  Slim dressed-stone blocks: short runs along each wall face so there is clear brick between every
 *  quoin and the nearest window sill/lintel, and only ~0.16 ft proud of the brick. */
function addQuoins(group: THREE.Group, limestone: THREE.Material): void {
  // [x, z, outward normal of face A, outward normal of face B]
  const corners: Array<[number, number, [number, number], [number, number]]> = [
    [-11, -38, [-1, 0], [0, -1]],
    [11, -38, [1, 0], [0, -1]],
    [40, -7, [1, 0], [0, -1]],
    [40, 17, [1, 0], [0, 1]],
    [12, 38, [1, 0], [0, 1]],
    [-12, 38, [-1, 0], [0, 1]],
    [-40, 17, [-1, 0], [0, 1]],
    [-40, -7, [-1, 0], [0, -1]],
    [25, -24, [1, 0], [0, -1]],
    [-25, -24, [-1, 0], [0, -1]],
    [25, 34, [1, 0], [0, 1]],
    [-25, 34, [-1, 0], [0, 1]],
  ];
  const PROUD = 0.16;
  const EMBED = 0.3;
  const depth = PROUD + EMBED;
  const LONG = 1.25;
  const SHORT = 0.72;
  const COURSE_H = 1.42;
  let idx = 0;
  for (const [x, z, nA, nB] of corners) {
    let row = 0;
    for (let y = 4.2; y < 35.2; y += 1.65) {
      const aLong = row % 2 === 0;
      // Each course: one block on each adjoining face; lengths alternate so the corner reads long/short.
      const faces: Array<[[number, number], [number, number], number]> = [
        [nA, nB, aLong ? LONG : SHORT],
        [nB, nA, aLong ? SHORT : LONG],
      ];
      for (const [n, along, len] of faces) {
        // 'along' is the direction from this corner along the wall face (opposite of the other face's outward normal)
        const ax = -along[0];
        const az = -along[1];
        // span from slightly past the corner (wrapping it by PROUD) to `len` along the wall
        const span = len + PROUD;
        const sizeX = n[0] !== 0 ? depth : span;
        const sizeZ = n[0] !== 0 ? span : depth;
        const q = new THREE.Mesh(new THREE.BoxGeometry(sizeX, COURSE_H, sizeZ), limestone);
        const mid = (len - PROUD) / 2; // centre of the span measured along the wall from the corner
        const off = (PROUD - EMBED) / 2; // centre offset outward from the wall plane
        q.position.set(x + ax * mid + n[0] * off, y, z + az * mid + n[1] * off);
        q.castShadow = idx % 3 === 0;
        q.receiveShadow = true;
        q.userData.buildingId = 'courthouse';
        group.add(q);
      }
      row++;
    }
    idx++;
  }
}

/** Adds paired Italianate eaves brackets around a horizontal edge segment. */
function addBracketRun(
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  outX: number,
  outZ: number,
  y: number,
): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const count = Math.max(2, Math.floor(len / 5.5));
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const px = x0 + (x1 - x0) * t + outX * 0.95;
    const pz = z0 + (z1 - z0) * t + outZ * 0.95;
    for (const off of [-0.42, 0.42]) {
      const bx = px + (outZ !== 0 ? off : 0);
      const bz = pz + (outX !== 0 ? off : 0);
      const bw = outX !== 0 ? 1.45 : 0.34;
      const bd = outZ !== 0 ? 1.45 : 0.34;
      const br = new THREE.Mesh(new THREE.BoxGeometry(bw, 2.0, bd), mat);
      br.position.set(bx, y, bz);
      group.add(br);
      const tip = new THREE.Mesh(
        new THREE.BoxGeometry(outX !== 0 ? 0.7 : 0.34, 0.9, outZ !== 0 ? 0.7 : 0.34),
        mat,
      );
      tip.position.set(bx - outX * 0.35, y - 1.15, bz - outZ * 0.35);
      group.add(tip);
    }
  }
}

/** Adds a recessed arched courthouse window with stone sill, corbels, and curved eyebrow hood. */
function addCourthouseWindow(
  group: THREE.Group,
  glassMat: THREE.Material,
  stoneMat: THREE.Material,
  frameMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY: number,
  w: number,
  h: number,
  roundArch = true,
): THREE.Mesh {
  const wg = new THREE.Group();
  wg.position.set(x, y, z);
  wg.rotation.y = rotY;

  const reveal = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, h + 0.4, 0.45), frameMat);
  reveal.position.z = 0.08;
  wg.add(reveal);

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
  pane.position.z = 0.34;
  pane.userData.buildingId = 'courthouse';
  wg.add(pane);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 1.1, 0.55, 0.85), stoneMat);
  sill.position.set(0, -h / 2 - 0.25, 0.35);
  wg.add(sill);
  for (const sx of [-w * 0.36, w * 0.36]) {
    const corbel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.6), stoneMat);
    corbel.position.set(sx, -h / 2 - 0.72, 0.26);
    wg.add(corbel);
  }

  if (roundArch) {
    const hoodGeo = new THREE.RingGeometry(w * 0.46, w * 0.6, 12, 1, 0, Math.PI);
    const hood = new THREE.Mesh(hoodGeo, stoneMat);
    hood.position.set(0, h / 2 - w * 0.44, 0.46);
    wg.add(hood);
    for (const ang of [Math.PI * 0.22, Math.PI * 0.5, Math.PI * 0.78]) {
      const r = w * 0.53;
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(ang === Math.PI * 0.5 ? 0.85 : w * 0.36, 0.55, 0.65),
        stoneMat,
      );
      seg.position.set(Math.cos(ang) * r, h / 2 - w * 0.44 + Math.sin(ang) * r, 0.36);
      seg.rotation.z = ang - Math.PI / 2;
      wg.add(seg);
    }
  } else {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 1.0, 0.75, 0.65), stoneMat);
    lintel.position.set(0, h / 2 + 0.32, 0.35);
    wg.add(lintel);
    const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.0, 0.78), stoneMat);
    keystone.position.set(0, h / 2 + 0.42, 0.4);
    wg.add(keystone);
  }

  group.add(wg);
  return pane;
}

/** Adds an arched courthouse entrance with stone steps, railings, double doors, transom, and plaque. */
function addEntrance(
  group: THREE.Group,
  stoneMat: THREE.Material,
  doorMat: THREE.Material,
  ironMat: THREE.Material,
  glassMat: THREE.Material,
  plaqueMat: THREE.Material | null,
  x: number,
  z: number,
  rotY: number,
  _withLamps: boolean,
): void {
  const eg = new THREE.Group();
  eg.position.set(x, 0, z);
  eg.rotation.y = rotY;

  const surround = new THREE.Mesh(new THREE.BoxGeometry(10.6, 12.2, 0.8), stoneMat);
  surround.position.set(0, 6.6, 0.2);
  eg.add(surround);

  const recess = new THREE.Mesh(new THREE.BoxGeometry(8.6, 10.8, 0.6), doorMat);
  recess.position.set(0, 6.2, 0.38);
  recess.userData.courthouseDoor = true;
  eg.add(recess);

  for (const dx of [-1.95, 1.95]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.4), glassMat);
    pane.position.set(dx, 6.4, 0.72);
    pane.userData.courthouseDoor = true;
    eg.add(pane);
  }
  // Semicircular fanlight over the double doors (1874 courthouse photos), set inside the stone
  // doorway surround in place of the old rectangular transom. Its arched hood tops out at y ~ 12.75,
  // safely below the entrance cap (top ~13.15) and the "FRANKLIN COUNTY COURTHOUSE" plaque
  // (bottom ~13.45), so the sign stays completely unobstructed.
  const FAN_Y = 8.95; // spring line just above the door tops (~8.6)
  const FAN_R = 3.35;
  const fan = new THREE.Mesh(new THREE.CircleGeometry(FAN_R, 24, 0, Math.PI), glassMat);
  fan.position.set(0, FAN_Y, 0.72);
  eg.add(fan);
  const fanHood = new THREE.Mesh(new THREE.RingGeometry(FAN_R, FAN_R + 0.45, 24, 1, 0, Math.PI), stoneMat);
  fanHood.position.set(0, FAN_Y, 0.76);
  eg.add(fanHood);
  const fanBar = new THREE.Mesh(new THREE.BoxGeometry(FAN_R * 2 + 0.3, 0.26, 0.18), stoneMat);
  fanBar.position.set(0, FAN_Y, 0.78);
  eg.add(fanBar);
  // radiating muntins in the fanlight
  for (const ang of [Math.PI / 6, Math.PI / 3, Math.PI / 2, (2 * Math.PI) / 3, (5 * Math.PI) / 6]) {
    const muntin = new THREE.Mesh(new THREE.BoxGeometry(0.09, FAN_R - 0.1, 0.06), stoneMat);
    muntin.position.set(Math.cos(ang) * (FAN_R / 2), FAN_Y + Math.sin(ang) * (FAN_R / 2), 0.75);
    muntin.rotation.z = ang - Math.PI / 2;
    eg.add(muntin);
  }

  const cap = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.1, 1.3), stoneMat);
  cap.position.set(0, 12.6, 0.55);
  eg.add(cap);

  if (plaqueMat) {
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 2.3), plaqueMat);
    plaque.position.set(0, 14.6, 0.45);
    eg.add(plaque);
  }

  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(11.8 + i * 0.6, 0.75, 1.45),
      stoneMat,
    );
    step.position.set(0, 2.6 - i * 0.72, 1.0 + i * 1.15);
    step.receiveShadow = true;
    eg.add(step);
  }

  for (const sx of [-5.8, 5.8]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 5.2), ironMat);
    rail.position.set(sx, 4.1, 2.8);
    rail.rotation.x = 0.48;
    eg.add(rail);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.6, 6), ironMat);
    post.position.set(sx, 1.5, 4.9);
    eg.add(post);
  }

  group.add(eg);

}

export interface CourthouseBuild {
  group: THREE.Group;
  windows: THREE.Mesh[];
  wallMats: THREE.MeshStandardMaterial[];
}

export function buildCourthouse(bank: TextureBank): CourthouseBuild {
  const group = new THREE.Group();
  group.name = 'courthouse';
  group.userData.buildingId = 'courthouse';

  const chBrickMap = bank.brickFor(0x9c4d39).clone();
  chBrickMap.repeat.set(0.11, 0.11);
  chBrickMap.needsUpdate = true;
  const chBrickBump = bank.brickBump.clone();
  chBrickBump.repeat.set(0.11, 0.11);
  chBrickBump.needsUpdate = true;

  const brick = new THREE.MeshStandardMaterial({
    map: chBrickMap,
    bumpMap: chBrickBump,
    bumpScale: 0.24,
    roughness: 0.84,
    metalness: 0.02,
  });
  const limestone = new THREE.MeshStandardMaterial({
    map: bank.limestone,
    bumpMap: bank.limestoneBump,
    bumpScale: 0.14,
    roughness: 0.72,
    metalness: 0.03,
  });
  const corniceCream = new THREE.MeshStandardMaterial({
    color: 0xe8e2d5,
    roughness: 0.68,
    metalness: 0.03,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: bank.roof,
    roughness: 0.78,
    metalness: 0.08,
  });
  const roofTrimMat = new THREE.MeshStandardMaterial({
    color: 0x3b4046,
    roughness: 0.6,
    metalness: 0.25,
  });
  const darkFrame = new THREE.MeshStandardMaterial({
    color: 0x26201c,
    roughness: 0.75,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x5c261d,
    roughness: 0.58,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x202224,
    roughness: 0.45,
    metalness: 0.6,
  });
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: signTexture('FRANKLIN COUNTY COURTHOUSE', '#5e231c', '#f0e2be'),
    roughness: 0.5,
  });

  const walls = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 34.8, bevelEnabled: false }),
    brick,
  );
  walls.rotation.x = -Math.PI / 2;
  walls.position.y = 3.2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  walls.userData.buildingId = 'courthouse';
  group.add(walls);

  const base = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 3.2, bevelEnabled: false }),
    limestone,
  );
  base.rotation.x = -Math.PI / 2;
  base.scale.set(1.012, 1.012, 1);
  base.castShadow = true;
  base.receiveShadow = true;
  base.userData.buildingId = 'courthouse';
  group.add(base);

  const waterTableCap = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 0.55, bevelEnabled: false }),
    limestone,
  );
  waterTableCap.rotation.x = -Math.PI / 2;
  waterTableCap.position.y = 3.15;
  waterTableCap.scale.set(1.022, 1.022, 1);
  group.add(waterTableCap);

  const frieze = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 2.0, bevelEnabled: false }),
    corniceCream,
  );
  frieze.rotation.x = -Math.PI / 2;
  frieze.position.y = 35.6;
  frieze.scale.set(1.018, 1.018, 1);
  group.add(frieze);

  const eaves = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 1.05, bevelEnabled: false }),
    corniceCream,
  );
  eaves.rotation.x = -Math.PI / 2;
  eaves.position.y = 37.35;
  eaves.scale.set(1.055, 1.055, 1);
  eaves.castShadow = true;
  group.add(eaves);

  addBracketRun(group, corniceCream, -11, 38, 11, 38, 0, 1, 36.2);
  addBracketRun(group, corniceCream, -24, 34, -13, 34, 0, 1, 36.2);
  addBracketRun(group, corniceCream, 13, 34, 24, 34, 0, 1, 36.2);
  addBracketRun(group, corniceCream, -39, 17, -26, 17, 0, 1, 36.2);
  addBracketRun(group, corniceCream, 26, 17, 39, 17, 0, 1, 36.2);

  addBracketRun(group, corniceCream, -10, -38, 10, -38, 0, -1, 36.2);
  addBracketRun(group, corniceCream, -24, -24, -12, -24, 0, -1, 36.2);
  addBracketRun(group, corniceCream, 12, -24, 24, -24, 0, -1, 36.2);
  addBracketRun(group, corniceCream, -39, -7, -26, -7, 0, -1, 36.2);
  addBracketRun(group, corniceCream, 26, -7, 39, -7, 0, -1, 36.2);

  addBracketRun(group, corniceCream, 40, -6, 40, 16, 1, 0, 36.2);
  addBracketRun(group, corniceCream, -40, -6, -40, 16, -1, 0, 36.2);

  addQuoins(group, limestone);

  addMansardSection(group, roofMat, roofTrimMat, 0, 0, 28.2, 81.2, 38.2, 12.6);
  addMansardSection(group, roofMat, roofTrimMat, 0, 5, 54.6, 63.2, 38.2, 9.4);
  addMansardSection(group, roofMat, roofTrimMat, 0, 5, 84.6, 28.6, 38.2, 8.2);

  // No central roof cupola / bell tower: the 1874-75 Franklin County Courthouse had none
  // (none is visible on the 1916 postcard or indicated on the 1925 Sanborn map). The roof
  // reads as the plain raised central mansard/hipped roof section above.

  // Two red-brick chimneys rising from the roof, as in the Sesquicentennial photos of the
  // 1874 courthouse (front view and horse-and-buggy three-quarter view).
  for (const [chx, chz] of [[17, -14], [-17, -14]] as const) {
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(2.8, 16, 2.8), brick);
    chimney.position.set(chx, 46.5, chz);
    chimney.castShadow = true;
    chimney.userData.buildingId = 'courthouse';
    group.add(chimney);
    const chimBand = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.55, 3.25), brick);
    chimBand.position.set(chx, 53.4, chz);
    group.add(chimBand);
    const chimCap = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.6, 3.6), brick);
    chimCap.position.set(chx, 53.95, chz);
    group.add(chimCap);
    for (const dx of [-0.6, 0.6]) {
      const pot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.1, 0.75), brick);
      pot.position.set(chx + dx, 54.75, chz);
      group.add(pot);
    }
  }

  const windows: THREE.Mesh[] = [];
  const dayArch = new THREE.MeshStandardMaterial({ map: bank.archDay, roughness: 0.3 });
  const dayWin = new THREE.MeshStandardMaterial({ map: bank.windowDay, roughness: 0.3 });

  // South facade
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, -3.7, 24.5, 38.0, 0, 4.1, 13.0, true));
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, 3.7, 24.5, 38.0, 0, 4.1, 13.0, true));
  for (const bx of [-21.2, -15.8, 15.8, 21.2]) {
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, bx, 23.8, 34.0, 0, 3.4, 11.8, true));
    windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, bx, 9.8, 34.0, 0, 3.4, 7.6, false));
  }
  for (const bx of [-32.5, 32.5]) {
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, bx, 23.5, 17.0, 0, 3.8, 11.5, true));
    windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, bx, 9.8, 17.0, 0, 3.6, 7.6, false));
  }

  // North facade
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, -3.7, 24.5, -38.0, Math.PI, 4.1, 13.0, true));
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, 3.7, 24.5, -38.0, Math.PI, 4.1, 13.0, true));
  for (const bx of [-20.8, -15.4, 15.4, 20.8]) {
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, bx, 23.8, -24.0, Math.PI, 3.4, 11.8, true));
    windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, bx, 9.8, -24.0, Math.PI, 3.4, 7.6, false));
  }
  for (const bx of [-32.5, 32.5]) {
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, bx, 23.5, -7.0, Math.PI, 3.8, 11.5, true));
    windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, bx, 9.8, -7.0, Math.PI, 3.6, 7.6, false));
  }

  // East & West wings
  for (const [xPos, rot] of [[40.0, Math.PI / 2], [-40.0, -Math.PI / 2]] as const) {
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, xPos, 24.2, 1.2, rot, 4.1, 12.6, true));
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, xPos, 24.2, 8.8, rot, 4.1, 12.6, true));
    windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, xPos, 9.8, -2.5, rot, 3.4, 7.6, false));
    windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, xPos, 9.8, 12.5, rot, 3.4, 7.6, false));
  }
  for (const [xPos, rot] of [[25.0, Math.PI / 2], [-25.0, -Math.PI / 2]] as const) {
    for (const wz of [-15.5, 25.5]) {
      windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, xPos, 23.5, wz, rot, 3.5, 11.2, true));
      windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, xPos, 9.8, wz, rot, 3.4, 7.4, false));
    }
  }

  addEntrance(group, limestone, doorMat, ironMat, dayWin, plaqueMat, 0, 38.0, 0, true);
  addEntrance(group, limestone, doorMat, ironMat, dayWin, plaqueMat, 0, -38.0, Math.PI, true);
  addEntrance(group, limestone, doorMat, ironMat, dayWin, null, 40.0, 5.0, Math.PI / 2, false);
  addEntrance(group, limestone, doorMat, ironMat, dayWin, null, -40.0, 5.0, -Math.PI / 2, false);

  return { group, windows, wallMats: [brick] };
}

export function setCourthouseNight(
  windows: THREE.Mesh[],
  night: boolean,
  bank: TextureBank,
): void {
  const seen = new Set<THREE.MeshStandardMaterial>();
  for (const w of windows) {
    const mat = w.material as THREE.MeshStandardMaterial;
    if (seen.has(mat)) continue;
    seen.add(mat);
    const isArch = mat.map === bank.archDay || mat.map === bank.archNight;
    mat.map = isArch
      ? (night ? bank.archNight : bank.archDay)
      : (night ? bank.windowNight : bank.windowDay);
    mat.emissive = new THREE.Color(night ? 0x775018 : 0x000000);
    mat.emissiveIntensity = night ? 0.55 : 0;
    mat.needsUpdate = true;
  }
}
