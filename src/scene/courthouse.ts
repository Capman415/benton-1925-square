import * as THREE from 'three';
import { COURTHOUSE_OUTLINE } from '../data/layout';
import { COURTHOUSE_STEPS } from '../data/courthouseStairs';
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

  const lowGeo = new THREE.CylinderGeometry(0.76, 1.0, lowerH, 4, 1);
  lowGeo.rotateY(Math.PI / 4);
  const low = new THREE.Mesh(lowGeo, roofMat);
  low.scale.set(widthX / Math.SQRT2, 1, depthZ / Math.SQRT2);
  low.position.set(cx, baseY + lowerH / 2, cz);
  low.castShadow = true;
  low.receiveShadow = true;
  low.userData.buildingId = 'courthouse';
  group.add(low);

  const upGeo = new THREE.CylinderGeometry(0.58, 0.76, upperH, 4, 1);
  upGeo.rotateY(Math.PI / 4);
  const up = new THREE.Mesh(upGeo, roofMat);
  up.scale.set(widthX / Math.SQRT2, 1, depthZ / Math.SQRT2);
  up.position.set(cx, baseY + lowerH + upperH / 2, cz);
  up.castShadow = true;
  up.receiveShadow = true;
  up.userData.buildingId = 'courthouse';
  group.add(up);

  const deckW = widthX * 0.58;
  const deckD = depthZ * 0.58;
  const deckCap = new THREE.Mesh(new THREE.BoxGeometry(deckW + 0.6, 0.5, deckD + 0.6), trimMat);
  deckCap.position.set(cx, baseY + height + 0.15, cz);
  group.add(deckCap);
}

/**
 * Adds alternating long-and-short pale limestone corner quoins on all 12 outer corners
 * of the 84 x 92 ft WPA stepped-cross footprint. Slim dressed-stone blocks stay well clear
 * of every window sill and lintel.
 */
function addQuoins(group: THREE.Group, limestone: THREE.Material): void {
  const corners: Array<[number, number, [number, number], [number, number]]> = [
    [-15, -46, [-1, 0], [0, -1]],
    [15, -46, [1, 0], [0, -1]],
    [42, -12, [1, 0], [0, -1]],
    [42, 12, [1, 0], [0, 1]],
    [14, 46, [1, 0], [0, 1]],
    [-14, 46, [-1, 0], [0, 1]],
    [-42, 12, [-1, 0], [0, 1]],
    [-42, -12, [-1, 0], [0, -1]],
    [28, -32, [1, 0], [0, -1]],
    [-28, -32, [-1, 0], [0, -1]],
    [28, 32, [1, 0], [0, 1]],
    [-28, 32, [-1, 0], [0, 1]],
  ];
  const PROUD = 0.16;
  const EMBED = 0.3;
  const depth = PROUD + EMBED;
  const LONG = 1.25;
  const SHORT = 0.72;
  const COURSE_H = 1.42;
  for (const [x, z, nA, nB] of corners) {
    let row = 0;
    for (let y = 4.5; y < 35.4; y += 1.68) {
      const aLong = row % 2 === 0;
      const faces: Array<[[number, number], [number, number], number]> = [
        [nA, nB, aLong ? LONG : SHORT],
        [nB, nA, aLong ? SHORT : LONG],
      ];
      for (const [n, along, len] of faces) {
        const ax = -along[0];
        const az = -along[1];
        const span = len + PROUD;
        const sizeX = n[0] !== 0 ? depth : span;
        const sizeZ = n[0] !== 0 ? span : depth;
        const q = new THREE.Mesh(new THREE.BoxGeometry(sizeX, COURSE_H, sizeZ), limestone);
        const mid = (len - PROUD) / 2;
        const off = (PROUD - EMBED) / 2;
        q.position.set(x + n[0] * off + ax * mid, y, z + n[1] * off + az * mid);
        q.userData.buildingId = 'courthouse';
        group.add(q);
      }
      row++;
    }
  }
}

function addBracketRun(
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  nx: number,
  nz: number,
  y: number,
): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const count = Math.max(2, Math.floor(len / 3.0));
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const x = x0 + (x1 - x0) * t;
    const z = z0 + (z1 - z0) * t;
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(nx !== 0 ? 1.1 : 0.45, 1.5, nz !== 0 ? 1.1 : 0.45),
      mat,
    );
    b.position.set(x + nx * 0.55, y, z + nz * 0.55);
    group.add(b);
  }
}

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
  arched: boolean,
): THREE.Mesh {
  const wg = new THREE.Group();
  wg.position.set(x, y, z);
  wg.rotation.y = rotY;

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
  pane.position.z = 0.26;
  pane.userData.buildingId = 'courthouse';
  wg.add(pane);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, h + 0.45, 0.18), frameMat);
  frame.position.z = 0.07;
  wg.add(frame);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.52, 0.72), stoneMat);
  sill.position.set(0, -h / 2 - 0.22, 0.26);
  wg.add(sill);

  if (arched) {
    const hood = new THREE.Mesh(
      new THREE.RingGeometry(w * 0.48, w * 0.64, 16, 1, 0, Math.PI),
      stoneMat,
    );
    hood.position.set(0, h * 0.24, 0.36);
    wg.add(hood);
    const key = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.95, 0.45), stoneMat);
    key.position.set(0, h * 0.24 + w * 0.56, 0.36);
    wg.add(key);
  } else {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.95, 0.8, 0.55), stoneMat);
    lintel.position.set(0, h / 2 + 0.38, 0.26);
    wg.add(lintel);
  }

  group.add(wg);
  return pane;
}

/** Adds a limestone-trimmed mansard dormer window for the South tower mezzanine Highway Commissioner's Office. */
function addDormerWindow(
  group: THREE.Group,
  glassMat: THREE.Material,
  stoneMat: THREE.Material,
  frameMat: THREE.Material,
  roofMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY: number,
): THREE.Mesh {
  const dg = new THREE.Group();
  dg.position.set(x, y, z);
  dg.rotation.y = rotY;

  const w = 3.2;
  const h = 4.6;
  // Dormer cheek box projecting cleanly out of the mansard slope
  const body = new THREE.Mesh(new THREE.BoxGeometry(w + 1.0, h + 0.8, 3.2), stoneMat);
  body.position.set(0, 0, -1.2);
  body.userData.buildingId = 'courthouse';
  dg.add(body);

  // Small pediment / cap roof
  const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 1.6, 0.55, 3.8), roofMat);
  cap.position.set(0, h / 2 + 0.55, -1.1);
  dg.add(cap);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, h + 0.35, 0.24), frameMat);
  frame.position.set(0, 0, 0.38);
  dg.add(frame);

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
  pane.position.set(0, 0, 0.58);
  pane.userData.buildingId = 'courthouse';
  dg.add(pane);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 1.1, 0.36, 0.65), stoneMat);
  sill.position.set(0, -h / 2 - 0.18, 0.52);
  dg.add(sill);

  group.add(dg);
  return pane;
}

/**
 * Points along a segmental (shallow circular) arch spanning x = -halfW..halfW whose crown
 * rises "rise" above the spring line y = 0.
 */
function segmentalArc(halfW: number, rise: number, segments = 20): THREE.Vector2[] {
  const R = (halfW * halfW + rise * rise) / (2 * rise);
  const cy = rise - R;
  const aL = Math.atan2(-cy, -halfW);
  const aR = Math.atan2(-cy, halfW);
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = aL + ((aR - aL) * i) / segments;
    pts.push(new THREE.Vector2(Math.cos(a) * R, cy + Math.sin(a) * R));
  }
  return pts;
}

/** Extruded segmental band (e.g. stone hood mold) between an inner and an outer arch. */
function segmentalBandGeometry(
  innerHalf: number,
  innerRise: number,
  outerHalf: number,
  outerRise: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const outer = segmentalArc(outerHalf, outerRise, 24);
  const shape = new THREE.Shape();
  shape.moveTo(-outerHalf, 0);
  shape.lineTo(-innerHalf, 0);
  for (const p of segmentalArc(innerHalf, innerRise, 24)) shape.lineTo(p.x, p.y);
  shape.lineTo(outerHalf, 0);
  for (let i = outer.length - 1; i >= 0; i--) shape.lineTo(outer[i].x, outer[i].y);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 });
}

/** Glazed segmental transom: rectangle from y = 0 up to the arch. */
function segmentalPaneGeometry(halfW: number, rise: number): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-halfW, 0);
  for (const p of segmentalArc(halfW, rise, 24)) shape.lineTo(p.x, p.y);
  shape.lineTo(halfW, 0);
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 12);
}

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
): void {
  const eg = new THREE.Group();
  eg.position.set(x, 0, z);
  eg.rotation.y = rotY;
  const side = z < 0 ? 'north' : 'south';
  // Every piece of the doorway carries the Courthouse door tags so a click/tap on any
  // molding, lite or pull still enters the Courthouse (and batching leaves them intact).
  const tagDoor = (m: THREE.Mesh) => {
    m.userData.courthouseDoor = true;
    m.userData.courthouseDoorSide = side;
    m.userData.doorAction = 'enter_courthouse';
    eg.add(m);
    return m;
  };
  const box = (
    mat: THREE.Material,
    w: number,
    h: number,
    d: number,
    px: number,
    py: number,
    pz: number,
  ) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(px, py, pz);
    return tagDoor(m);
  };

  // Rich dark-stained mahogany joinery, recessed panel shading, and brass hardware.
  // Untextured color materials: no added GPU texture memory on any tier.
  const mahogany = new THREE.MeshStandardMaterial({ color: 0x4a2417, roughness: 0.5, metalness: 0.04 });
  const mahoganyDark = new THREE.MeshStandardMaterial({ color: 0x2c140c, roughness: 0.62 });
  const revealMat = new THREE.MeshStandardMaterial({ color: 0x1d120c, roughness: 0.8 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd9b25a, roughness: 0.34, metalness: 0.55, emissive: 0x5a4212, emissiveIntensity: 0.45 });
  const kickBrass = new THREE.MeshBasicMaterial({ color: 0xc9a24e });
  const doorGlass = new THREE.MeshStandardMaterial({
    color: 0x2a3540,
    roughness: 0.12,
    metalness: 0.2,
  });
  void doorMat;

  // Vertical layout (feet). Top of the entrance landing is y = 3.3.
  const SILL = 3.3;
  const OPEN_HALF = 3.9; // clear masonry opening half-width
  const JAMB = 0.34; // dark reveal jamb thickness
  const SPRING = 10.95; // spring line of the segmental arch / top of the transom sides
  const RISE = 1.45; // segmental arch rise
  const BAR_TOP = 10.62; // top of the heavy transom bar
  const BAR_BOT = 10.22; // underside of the transom bar = top of the doors
  const PIER_OUT = 5.8;

  // Stone surround: two limestone jamb piers (the opening between them is the recessed portal)
  for (const sx of [-1, 1]) {
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(PIER_OUT - OPEN_HALF, 13.0 - SILL + 0.1, 1.0),
      stoneMat,
    );
    pier.position.set(sx * (PIER_OUT + OPEN_HALF) / 2, (13.0 + SILL - 0.1) / 2, 0.3);
    pier.userData.buildingId = 'courthouse';
    tagDoor(pier);
    // Stone plinth block at the foot of each pier
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(PIER_OUT - OPEN_HALF + 0.25, 0.9, 1.15), stoneMat);
    plinth.position.set(sx * (PIER_OUT + OPEN_HALF) / 2, SILL + 0.45, 0.34);
    tagDoor(plinth);
  }
  // Stone spandrel above the arch, up to the cap
  const head = new THREE.Mesh(new THREE.BoxGeometry(PIER_OUT * 2, 13.0 - (SPRING + RISE + 0.62), 1.0), stoneMat);
  head.position.set(0, (13.0 + SPRING + RISE + 0.62) / 2, 0.3);
  head.userData.buildingId = 'courthouse';
  tagDoor(head);

  // Limestone spandrel filling the shoulders between the segmental arch and the rectangular
  // head, so the dark portal back never shows beside the arch.
  {
    const topY = RISE + 0.62;
    const outerHalf = OPEN_HALF + 0.66;
    const sp = new THREE.Shape();
    sp.moveTo(-OPEN_HALF, 0);
    sp.lineTo(-OPEN_HALF, topY);
    sp.lineTo(OPEN_HALF, topY);
    sp.lineTo(OPEN_HALF, 0);
    const outerArc = segmentalArc(outerHalf, RISE + 0.62, 24);
    for (let i = outerArc.length - 1; i >= 0; i--) sp.lineTo(outerArc[i].x, Math.min(outerArc[i].y, topY));
    sp.closePath();
    const spandrel = new THREE.Mesh(new THREE.ExtrudeGeometry(sp, { depth: 0.9, bevelEnabled: false }), stoneMat);
    spandrel.position.set(0, SPRING, -0.08);
    spandrel.userData.buildingId = 'courthouse';
    tagDoor(spandrel);
  }
  // Segmental-arched stone hood mold crowning the entrance, projecting from the surround
  const hood = new THREE.Mesh(
    segmentalBandGeometry(OPEN_HALF + 0.02, RISE + 0.02, OPEN_HALF + 0.66, RISE + 0.62, 0.62),
    stoneMat,
  );
  hood.position.set(0, SPRING, 0.36);
  hood.castShadow = true;
  tagDoor(hood);
  // Hood impost blocks at the springing
  for (const sx of [-1, 1]) {
    box(stoneMat, 0.86, 0.42, 0.74, sx * (OPEN_HALF + 0.34), SPRING - 0.2, 0.62);
  }

  // Recessed portal: dark back wall deep inside, dark reveal jambs and arched reveal soffit
  const BACK_Z = 0.05;
  const back = new THREE.Mesh(new THREE.BoxGeometry(OPEN_HALF * 2, SPRING + RISE - SILL + 0.1, 0.08), revealMat);
  back.position.set(0, (SPRING + RISE + SILL) / 2, BACK_Z);
  tagDoor(back);
  for (const sx of [-1, 1]) {
    // reveal cheek running from the back of the portal out to the surround face
    box(revealMat, JAMB, SPRING - SILL, 0.95, sx * (OPEN_HALF - JAMB / 2), (SPRING + SILL) / 2, 0.36);
  }
  const soffit = new THREE.Mesh(
    segmentalBandGeometry(OPEN_HALF - JAMB, RISE - 0.12, OPEN_HALF + 0.02, RISE + 0.02, 0.95),
    revealMat,
  );
  soffit.position.set(0, SPRING, 0.02);
  tagDoor(soffit);

  // Dark-framed segmental-arched transom window above the heavy transom bar
  const T_HALF = OPEN_HALF - JAMB;
  const transomFrame = new THREE.Mesh(
    segmentalBandGeometry(T_HALF - 0.22, RISE - 0.3, T_HALF, RISE, 0.16),
    mahoganyDark,
  );
  transomFrame.position.set(0, SPRING, 0.2);
  tagDoor(transomFrame);
  const transomGlass = new THREE.Mesh(segmentalPaneGeometry(T_HALF - 0.2, RISE - 0.28), glassMat);
  transomGlass.position.set(0, SPRING, 0.22);
  tagDoor(transomGlass);
  // Transom muntins: three vertical bars following the arch
  for (const mx of [-T_HALF / 2, 0, T_HALF / 2]) {
    const archPts = segmentalArc(T_HALF - 0.2, RISE - 0.28, 48);
    let top = 0;
    for (const p of archPts) if (Math.abs(p.x - mx) < (T_HALF / 24) + 0.02) top = Math.max(top, p.y);
    box(mahoganyDark, 0.1, top - 0.02, 0.08, mx, SPRING + top / 2, 0.27);
  }
  // Heavy horizontal transom bar
  box(mahogany, T_HALF * 2 + 0.1, BAR_TOP - BAR_BOT, 0.34, 0, (BAR_TOP + BAR_BOT) / 2, 0.3);
  box(mahoganyDark, T_HALF * 2 + 0.1, 0.08, 0.4, 0, BAR_TOP - 0.02, 0.32);

  // Tall Second Empire double wood-and-glass doors, recessed inside the portal
  const LEAF_GAP = 0.04;
  const leafW = T_HALF - LEAF_GAP / 2;
  const doorBot = SILL + 0.12;
  const doorH = BAR_BOT - doorBot;
  const DOOR_Z = 0.2; // leaf center (recessed ~0.6 behind the surround face)
  for (const sx of [-1, 1]) {
    const cx = sx * (LEAF_GAP / 2 + leafW / 2);
    // Leaf slab
    box(mahogany, leafW, doorH, 0.18, cx, doorBot + doorH / 2, DOOR_Z);
    const front = DOOR_Z + 0.09;
    const STILE = 0.34;
    const MID = 0.2;
    const TOPRAIL = 0.36;
    const LOCKRAIL_TOP = doorBot + 2.75;
    const LOCKRAIL_BOT = doorBot + 2.3;
    const BOTRAIL = 0.62;
    // Twin tall vertical glass panels per leaf (4 tall lites across the pair)
    const glassTop = BAR_BOT - TOPRAIL;
    const glassBot = LOCKRAIL_TOP;
    const innerW = leafW - STILE * 2;
    const liteW = (innerW - MID) / 2;
    for (const lx of [-1, 1]) {
      const gx = cx + lx * (MID / 2 + liteW / 2);
      const g = new THREE.Mesh(new THREE.PlaneGeometry(liteW, glassTop - glassBot), doorGlass);
      g.position.set(gx, (glassTop + glassBot) / 2, front + 0.006);
      tagDoor(g);
      // Glazing beads framing each lite, slightly proud of the recessed glass
      box(mahoganyDark, liteW + 0.08, 0.06, 0.05, gx, glassTop + 0.02, front + 0.005);
      box(mahoganyDark, liteW + 0.08, 0.06, 0.05, gx, glassBot - 0.02, front + 0.005);
    }
    // Stiles and rails (molded, proud of the slab face)
    for (const lx of [-1, 1]) {
      box(mahogany, STILE, doorH, 0.06, cx + lx * (leafW / 2 - STILE / 2), doorBot + doorH / 2, front + 0.03);
    }
    box(mahogany, innerW, TOPRAIL, 0.06, cx, BAR_BOT - TOPRAIL / 2, front + 0.03);
    box(mahogany, MID, glassTop - glassBot, 0.06, cx, (glassTop + glassBot) / 2, front + 0.03);
    box(mahogany, innerW, LOCKRAIL_TOP - LOCKRAIL_BOT, 0.06, cx, (LOCKRAIL_TOP + LOCKRAIL_BOT) / 2, front + 0.03);
    box(mahogany, innerW, BOTRAIL, 0.06, cx, doorBot + BOTRAIL / 2, front + 0.03);
    // Paneled lower wood kick panel: recessed field with a raised molded border
    const pTop = LOCKRAIL_BOT;
    const pBot = doorBot + BOTRAIL;
    box(mahoganyDark, innerW, pTop - pBot, 0.02, cx, (pTop + pBot) / 2, front + 0.004);
    const inset = 0.16;
    box(mahogany, innerW - inset * 2, pTop - pBot - inset * 2, 0.04, cx, (pTop + pBot) / 2, front + 0.005);
    // Brass kickplate across the bottom rail
    box(kickBrass, leafW - 0.16, 0.95, 0.05, cx, doorBot + 0.5, front + 0.22);
    // Vertical brass door pull on the meeting stile
    const pullX = cx - sx * (leafW / 2 - STILE / 2);
    const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.35, 8), brass);
    pull.position.set(pullX, doorBot + 3.55, front + 0.2);
    tagDoor(pull);
    for (const py of [doorBot + 3.0, doorBot + 4.1]) {
      box(brass, 0.1, 0.1, 0.18, pullX, py, front + 0.1);
    }
  }

  // Invisible hit-box hugging the entrance doors + transom so a click or tap anywhere on the
  // doorway (including the gaps between panes and trim) enters the Courthouse.
  const doorHit = new THREE.Mesh(
    new THREE.PlaneGeometry(8.0, 11.4),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  doorHit.position.set(0, 7.1, 1.0);
  doorHit.userData.courthouseDoor = true;
  doorHit.userData.courthouseDoorSide = side;
  doorHit.userData.doorAction = 'enter_courthouse';
  doorHit.userData.noBatch = true;
  eg.add(doorHit);

  // Stone threshold / sill at the foot of the doors, running out to the landing edge
  const threshold = new THREE.Mesh(new THREE.BoxGeometry(OPEN_HALF * 2 + 0.3, 0.16, 1.05), stoneMat);
  threshold.position.set(0, SILL + 0.04, 0.36);
  threshold.receiveShadow = true;
  tagDoor(threshold);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(12.0, 1.1, 1.3), stoneMat);
  cap.position.set(0, 13.0, 0.55);
  eg.add(cap);

  if (plaqueMat) {
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 2.3), plaqueMat);
    plaque.position.set(0, 15.0, 0.45);
    eg.add(plaque);
  }

  for (const s of COURTHOUSE_STEPS) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(s.width, s.height, s.depth),
      stoneMat,
    );
    step.position.set(0, s.y, s.offset);
    step.receiveShadow = true;
    eg.add(step);
  }

  for (const sx of [-6.0, 6.0]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 5.2), ironMat);
    rail.position.set(sx, 4.3, 2.8);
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

/**
 * 1874-75 Franklin County Courthouse built to the official 1941 WPA measured plans
 * (Inventory of the County Archives of Illinois, No. 28: Franklin County, pp. 78-90):
 *  - Stepped-cross (cruciform) brick with limestone trim: 84 ft E-W x 92 ft N-S (285,000 cu ft)
 *  - Two 14-ft stories + open attic (90 x 80 x 11 ft) + South tower mezzanine Highway Commissioner's Office (10 x 12 x 24 ft, 4 windows)
 *  - No bell tower or cupola; hipped/mansard Second Empire roof with brick chimneys
 *  - Exact window counts & groupings on every projecting wing and corner recess
 */
export function buildCourthouse(bank: TextureBank): CourthouseBuild {
  const group = new THREE.Group();
  group.name = 'courthouse';
  group.userData.buildingId = 'courthouse';

  const chBrickMap = bank.brickFor(0x9c4d39).clone();
  chBrickMap.repeat.set(0.11, 0.11);
  chBrickMap.needsUpdate = true;
  const chBrickNormal = bank.brickNormal ? bank.brickNormal.clone() : null;
  if (chBrickNormal) {
    chBrickNormal.repeat.set(0.11, 0.11);
    chBrickNormal.needsUpdate = true;
  }
  const chBrickRough = bank.brickRoughness ? bank.brickRoughness.clone() : null;
  if (chBrickRough) {
    chBrickRough.repeat.set(0.11, 0.11);
    chBrickRough.needsUpdate = true;
  }

  const brick = new THREE.MeshStandardMaterial({
    map: chBrickMap,
    normalMap: chBrickNormal,
    normalScale: new THREE.Vector2(0.78, 0.78),
    roughnessMap: chBrickRough,
    roughness: 0.98,
    metalness: 0.02,
  });
  const limestone = new THREE.MeshStandardMaterial({
    map: bank.limestone,
    normalMap: bank.limestoneNormal,
    normalScale: new THREE.Vector2(0.56, 0.56),
    roughnessMap: bank.limestoneRoughness,
    roughness: 0.9,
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

  // Main brick body: y = 3.6..38.0 (two 14-ft stories + floor assemblies)
  const walls = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 34.4, bevelEnabled: false }),
    brick,
  );
  walls.rotation.x = -Math.PI / 2;
  walls.position.y = 3.6;
  walls.castShadow = true;
  walls.receiveShadow = true;
  walls.userData.buildingId = 'courthouse';
  group.add(walls);

  // Raised limestone basement plinth (matches WPA Basement plan p. 87)
  const base = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 3.6, bevelEnabled: false }),
    limestone,
  );
  base.rotation.x = -Math.PI / 2;
  base.scale.set(1.01, 1.01, 1);
  base.castShadow = true;
  base.receiveShadow = true;
  base.userData.buildingId = 'courthouse';
  group.add(base);

  const waterTableCap = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 0.55, bevelEnabled: false }),
    limestone,
  );
  waterTableCap.rotation.x = -Math.PI / 2;
  waterTableCap.position.y = 3.55;
  waterTableCap.scale.set(1.018, 1.018, 1);
  group.add(waterTableCap);

  // Subtle belt course between 1st and 2nd stories (y = 18.2)
  const belt = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 0.5, bevelEnabled: false }),
    limestone,
  );
  belt.rotation.x = -Math.PI / 2;
  belt.position.y = 18.1;
  belt.scale.set(1.008, 1.008, 1);
  group.add(belt);

  // Bracketed Italianate frieze & eaves
  const frieze = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 2.0, bevelEnabled: false }),
    corniceCream,
  );
  frieze.rotation.x = -Math.PI / 2;
  frieze.position.y = 35.6;
  frieze.scale.set(1.014, 1.014, 1);
  group.add(frieze);

  const eaves = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outlineShape(), { depth: 1.05, bevelEnabled: false }),
    corniceCream,
  );
  eaves.rotation.x = -Math.PI / 2;
  eaves.position.y = 37.35;
  eaves.scale.set(1.045, 1.045, 1);
  eaves.castShadow = true;
  group.add(eaves);

  // Cornice brackets along all 20 perimeter segments
  addBracketRun(group, corniceCream, -13, 46, 13, 46, 0, 1, 36.2);
  addBracketRun(group, corniceCream, -27, 32, -15, 32, 0, 1, 36.2);
  addBracketRun(group, corniceCream, 15, 32, 27, 32, 0, 1, 36.2);
  addBracketRun(group, corniceCream, -41, 12, -29, 12, 0, 1, 36.2);
  addBracketRun(group, corniceCream, 29, 12, 41, 12, 0, 1, 36.2);

  addBracketRun(group, corniceCream, -14, -46, 14, -46, 0, -1, 36.2);
  addBracketRun(group, corniceCream, -27, -32, -16, -32, 0, -1, 36.2);
  addBracketRun(group, corniceCream, 16, -32, 27, -32, 0, -1, 36.2);
  addBracketRun(group, corniceCream, -41, -12, -29, -12, 0, -1, 36.2);
  addBracketRun(group, corniceCream, 29, -12, 41, -12, 0, -1, 36.2);

  addBracketRun(group, corniceCream, 42, -11, 42, 11, 1, 0, 36.2);
  addBracketRun(group, corniceCream, -42, -11, -42, 11, -1, 0, 36.2);
  addBracketRun(group, corniceCream, 28, -31, 28, -13, 1, 0, 36.2);
  addBracketRun(group, corniceCream, 28, 13, 28, 31, 1, 0, 36.2);
  addBracketRun(group, corniceCream, -28, -31, -28, -13, -1, 0, 36.2);
  addBracketRun(group, corniceCream, -28, 13, -28, 31, -1, 0, 36.2);
  addBracketRun(group, corniceCream, 14, 33, 14, 45, 1, 0, 36.2);
  addBracketRun(group, corniceCream, -14, 33, -14, 45, -1, 0, 36.2);
  addBracketRun(group, corniceCream, 15, -45, 15, -33, 1, 0, 36.2);
  addBracketRun(group, corniceCream, -15, -45, -15, -33, -1, 0, 36.2);

  addQuoins(group, limestone);

  // Three intersecting Second Empire mansard roof sections covering the 84 x 92 ft stepped cross
  // (housing the 90 x 80 x 11 ft open attic + South tower mezzanine; NO bell tower or cupola)
  addMansardSection(group, roofMat, roofTrimMat, 0, 0, 32.0, 95.6, 38.2, 12.6);
  addMansardSection(group, roofMat, roofTrimMat, 0, 0, 59.6, 67.6, 38.2, 9.8);
  addMansardSection(group, roofMat, roofTrimMat, 0, 0, 87.6, 27.6, 38.2, 8.4);

  // Three red-brick chimneys rising from the roof (matching 1912 Prospects pp. 32 & 36)
  for (const [chx, chz, chH] of [[0, -18, 17.0], [-19, 12, 14.5], [19, 12, 14.5]] as const) {
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(2.8, chH, 2.8), brick);
    chimney.position.set(chx, 38.2 + chH / 2, chz);
    chimney.castShadow = true;
    chimney.userData.buildingId = 'courthouse';
    group.add(chimney);
    const topY = 38.2 + chH;
    const chimBand = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.55, 3.25), brick);
    chimBand.position.set(chx, topY - 0.8, chz);
    group.add(chimBand);
    const chimCap = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.6, 3.6), brick);
    chimCap.position.set(chx, topY - 0.25, chz);
    group.add(chimCap);
    for (const dx of [-0.6, 0.6]) {
      const pot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.1, 0.75), brick);
      pot.position.set(chx + dx, topY + 0.55, chz);
      group.add(pot);
    }
  }

  const windows: THREE.Mesh[] = [];
  const dayArch = new THREE.MeshStandardMaterial({ map: bank.archDay, roughness: 0.16, metalness: 0.16, envMapIntensity: 0.9 });
  const dayWin = new THREE.MeshStandardMaterial({ map: bank.windowDay, roughness: 0.16, metalness: 0.16, envMapIntensity: 0.9 });

  // ---- SOUTH FACADE (+Z) ----
  // South Entrance Tower (z = 46): 2nd-floor paired arched windows
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, -3.9, 25.4, 46.0, 0, 4.0, 12.0, true));
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, 3.9, 25.4, 46.0, 0, 4.0, 12.0, true));
  // South Tower side faces (x = ±14, z = 39): 2nd-floor spiral stair windows (WPA floorplan p. 89)
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, -14.0, 25.0, 39.0, -Math.PI / 2, 3.4, 11.2, true));
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, 14.0, 25.0, 39.0, Math.PI / 2, 3.4, 11.2, true));
  // South Tower Mezzanine: Highway Commissioner's Office (10 x 12 x 24 ft, 4 windows: 2 S, 1 W, 1 E — WPA p. 90)
  windows.push(addDormerWindow(group, dayWin, limestone, darkFrame, roofMat, -3.9, 42.4, 44.5, 0));
  windows.push(addDormerWindow(group, dayWin, limestone, darkFrame, roofMat, 3.9, 42.4, 44.5, 0));
  windows.push(addDormerWindow(group, dayWin, limestone, darkFrame, roofMat, -13.2, 42.4, 39.0, -Math.PI / 2));
  windows.push(addDormerWindow(group, dayWin, limestone, darkFrame, roofMat, 13.2, 42.4, 39.0, Math.PI / 2));

  // SW & SE Corner Recesses (z = 32): 2 windows each on 1st (Tax Comm. / Sheriff's S. Rm) & 2nd (Court Room)
  for (const bx of [-23.8, -18.0, 18.0, 23.8]) {
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, bx, 25.0, 32.0, 0, 3.4, 11.6, true));
    windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, bx, 10.6, 32.0, 0, 3.4, 8.0, false));
  }
  // West & East Wing South faces (z = 12): 1 window each on 1st (Vaults) & 2nd (West Jurors' / Judges' Rm)
  for (const bx of [-35.0, 35.0]) {
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, bx, 25.0, 12.0, 0, 3.6, 11.4, true));
    windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, bx, 10.6, 12.0, 0, 3.4, 7.8, false));
  }

  // ---- NORTH FACADE (-Z) ----
  // North Wing (z = -46): 2nd-floor paired arched windows (North Jurors' Room)
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, -3.9, 25.4, -46.0, Math.PI, 4.0, 12.0, true));
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, 3.9, 25.4, -46.0, Math.PI, 4.0, 12.0, true));
  // North Wing side faces (x = ±15, z = -39): 1st (West & East Wash Rooms) & 2nd (Wash rm / N. Jurors' Rm)
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, -15.0, 25.0, -39.0, -Math.PI / 2, 3.4, 11.2, true));
  windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, -15.0, 10.6, -39.0, -Math.PI / 2, 3.4, 7.8, false));
  windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, 15.0, 25.0, -39.0, Math.PI / 2, 3.4, 11.2, true));
  windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, 15.0, 10.6, -39.0, Math.PI / 2, 3.4, 7.8, false));

  // NW & NE Corner Recesses (z = -32): 2 windows each on 1st (Co. Clk. / Cir. Clk.) & 2nd (Court Room)
  for (const bx of [-24.0, -18.4, 18.4, 24.0]) {
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, bx, 25.0, -32.0, Math.PI, 3.4, 11.6, true));
    windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, bx, 10.6, -32.0, Math.PI, 3.4, 8.0, false));
  }
  // West & East Wing North faces (z = -12): 1 window each on 1st (Vaults) & 2nd (West Jurors' / Judges' Rm)
  for (const bx of [-35.0, 35.0]) {
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, bx, 25.0, -12.0, Math.PI, 3.6, 11.4, true));
    windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, bx, 10.6, -12.0, Math.PI, 3.4, 7.8, false));
  }

  // ---- EAST & WEST FACADES (+X / -X) ----
  // Projecting East & West Wing outer ends (x = ±42): 2nd-floor paired arched windows (Judges' Rm & West Jurors' Rm);
  // 1st-floor outer vault ends are solid masonry walls per 1941 WPA First Floor plan (p. 88).
  for (const [xPos, rot] of [[42.0, Math.PI / 2], [-42.0, -Math.PI / 2]] as const) {
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, xPos, 25.2, -4.2, rot, 4.0, 12.0, true));
    windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, xPos, 25.2, 4.2, rot, 4.0, 12.0, true));
  }
  // Main Core East & West side walls (x = ±28): 2 windows in north bay & 2 in south bay on both floors
  for (const [xPos, rot] of [[28.0, Math.PI / 2], [-28.0, -Math.PI / 2]] as const) {
    for (const wz of [-25.0, -18.4, 18.4, 25.0]) {
      windows.push(addCourthouseWindow(group, dayArch, limestone, darkFrame, xPos, 25.0, wz, rot, 3.4, 11.6, true));
      windows.push(addCourthouseWindow(group, dayWin, limestone, darkFrame, xPos, 10.6, wz, rot, 3.4, 8.0, false));
    }
  }

  // Main South & North Entrances (1941 WPA First Floor plan: central N-S hall connects South & North doors)
  addEntrance(group, limestone, doorMat, ironMat, dayWin, plaqueMat, 0, 46.0, 0);
  addEntrance(group, limestone, doorMat, ironMat, dayWin, plaqueMat, 0, -46.0, Math.PI);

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
