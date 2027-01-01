import * as THREE from 'three';
import type { BuildingSpec } from '../data/layout';
import { BUILDINGS } from '../data/buildings';
import { signTexture, type StoreTheme, type TextureBank } from './textures';
import {
  addGhostSigns,
  addHangingBladeSign,
  addTransomLettering,
  getStorefrontConfig,
  type NightGlowEntry,
} from './storefrontDressing';
import { buildFirstNationalBank } from './bank';
import { addFlatPhotographicWindow } from './windowDisplays';
import {
  buildRecessedStorefront,
  buildUpperFacade,
  getBuildingArchitecture,
} from './facades';

export interface BuiltBuilding {
  spec: BuildingSpec;
  group: THREE.Group;
  windows: THREE.Mesh[];
  storefronts: THREE.Mesh[];
  wallMats: THREE.MeshStandardMaterial[];
  nightGlows?: NightGlowEntry[];
}

interface FrontFace {
  axis: 'x' | 'z';
  coord: number;
  dir: 1 | -1;
  along0: number;
  along1: number;
}

function frontFor(spec: BuildingSpec): FrontFace {
  switch (spec.side) {
    case 'north':
      return { axis: 'z', coord: spec.z1, dir: 1, along0: spec.x0, along1: spec.x1 };
    case 'south':
    case 'capitol':
      return { axis: 'z', coord: spec.z0, dir: -1, along0: spec.x0, along1: spec.x1 };
    case 'west':
      return { axis: 'x', coord: spec.x1, dir: 1, along0: spec.z0, along1: spec.z1 };
    case 'east':
    default:
      return { axis: 'x', coord: spec.x0, dir: -1, along0: spec.z0, along1: spec.z1 };
  }
}

function placeOnFront(front: FrontFace, along: number, y: number, out: number): THREE.Vector3 {
  if (front.axis === 'z') {
    return new THREE.Vector3(along, y, front.coord + front.dir * out);
  }
  return new THREE.Vector3(front.coord + front.dir * out, y, along);
}

function frontRotY(front: FrontFace): number {
  if (front.axis === 'z') return front.dir === 1 ? 0 : Math.PI;
  return front.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
}

function idHash(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h);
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

function addSideWindow(
  parent: THREE.Group,
  winMat: THREE.Material,
  stoneMat: THREE.Material,
  frameMat: THREE.Material,
  x: number,
  y: number,
  w: number,
  h: number,
  arched: boolean,
  buildingId: string,
): THREE.Mesh {
  const wg = new THREE.Group();
  wg.position.set(x, y, 0);

  const reveal = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, h + 0.35, 0.24), frameMat);
  reveal.position.z = 0.06;
  wg.add(reveal);

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), winMat);
  pane.position.z = 0.28;
  pane.userData.buildingId = buildingId;
  wg.add(pane);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.45, 0.72), stoneMat);
  sill.position.set(0, -h / 2 - 0.2, 0.26);
  wg.add(sill);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.85, arched ? 0.65 : 0.62, 0.58), stoneMat);
  lintel.position.set(0, h / 2 + 0.28, 0.24);
  wg.add(lintel);

  parent.add(wg);
  return pane;
}

function addBayWindow(
  parent: THREE.Group,
  wallMat: THREE.Material,
  trimMat: THREE.Material,
  woodMat: THREE.Material,
  winMat: THREE.Material,
  x: number,
  y: number,
  bayW: number,
  bayH: number,
  proj: number,
  buildingId: string,
  windows: THREE.Mesh[],
): void {
  const bg = new THREE.Group();
  bg.position.set(x, y, 0);

  const base = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.5, 0.75, proj + 0.4), trimMat);
  base.position.set(0, -bayH / 2 - 0.35, proj / 2);
  base.castShadow = true;
  bg.add(base);
  const subBase = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.8, 0.65, proj * 0.68), woodMat);
  subBase.position.set(0, -bayH / 2 - 0.95, proj * 0.34);
  bg.add(subBase);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.9, 0.8, proj + 0.65), trimMat);
  cap.position.set(0, bayH / 2 + 0.42, proj / 2 + 0.12);
  cap.castShadow = true;
  bg.add(cap);

  const body = new THREE.Mesh(new THREE.BoxGeometry(bayW, bayH, proj), wallMat);
  body.position.set(0, 0, proj / 2);
  body.castShadow = true;
  body.userData.buildingId = buildingId;
  bg.add(body);

  for (const mx of [-bayW / 2, bayW / 2]) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.42, bayH + 0.1, 0.42), woodMat);
    mull.position.set(mx, 0, proj);
    bg.add(mull);
  }

  const frontPaneW = bayW * 0.38;
  for (const fx of [-bayW * 0.23, bayW * 0.23]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(frontPaneW + 0.26, bayH - 1.1, 0.18), woodMat);
    frame.position.set(fx, 0, proj - 0.04);
    bg.add(frame);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(frontPaneW, bayH - 1.4), winMat);
    pane.position.set(fx, 0, proj + 0.14);
    pane.userData.buildingId = buildingId;
    bg.add(pane);
    windows.push(pane);
  }

  for (const side of [-1, 1]) {
    const sPane = new THREE.Mesh(new THREE.PlaneGeometry(proj * 0.62, bayH - 1.5), winMat);
    sPane.rotation.y = side * (Math.PI / 2);
    sPane.position.set(side * (bayW / 2 + 0.10), 0, proj * 0.52);
    sPane.userData.buildingId = buildingId;
    bg.add(sPane);
    windows.push(sPane);
  }

  parent.add(bg);
}

/**
 * West Main corner buildings (w506, w601) carry projecting 2nd-floor bay windows that were
 * placed on top of the regular procedural upper-story windows. Remove every regular upper
 * window assembly (pane, frame, sill, arch hood, lintel) whose horizontal footprint comes
 * within `margin` of a bay window's outer trim (cap is bayW + 0.9 wide), and drop its panes
 * from the night-glow window list.
 */
function removeUpperWindowsBehindBays(
  facade: THREE.Group,
  windows: THREE.Mesh[],
  storeH: number,
  bays: Array<{ x: number; w: number }>,
  margin = 1.5,
): void {
  facade.updateMatrixWorld(true);
  const inv = facade.matrixWorld.clone().invert();
  const localBox = (obj: THREE.Object3D) => {
    const b = new THREE.Box3().setFromObject(obj);
    return b.applyMatrix4(inv);
  };
  const doomed: THREE.Object3D[] = [];
  for (const child of facade.children) {
    if (!(child instanceof THREE.Group)) continue;
    let isWindow = false;
    child.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && windows.includes(o as THREE.Mesh)) isWindow = true;
    });
    if (!isWindow) continue;
    const box = localBox(child);
    if (box.max.y < storeH) continue; // ground floor
    for (const bay of bays) {
      const half = (bay.w + 0.9) / 2 + margin;
      if (box.max.x > bay.x - half && box.min.x < bay.x + half) {
        doomed.push(child);
        break;
      }
    }
  }
  for (const g of doomed) {
    g.traverse((o) => {
      const i = windows.indexOf(o as THREE.Mesh);
      if (i >= 0) windows.splice(i, 1);
    });
    facade.remove(g);
  }

  // Chicago-style triple windows (e.g. w505 J. L. Browning's Book Store) are NOT wrapped in a
  // Group: the panes, white casing, stone sill and lintel are direct Mesh children of the facade.
  // Remove every such flat upper-window assembly whose full trim span overlaps a bay footprint.
  const paneMeshes: THREE.Mesh[] = [];
  for (const child of facade.children) {
    const m = child as THREE.Mesh;
    if (!m.isMesh || !windows.includes(m)) continue;
    const box = localBox(m);
    if (box.max.y < storeH) continue; // ground floor
    paneMeshes.push(m);
  }
  if (paneMeshes.length === 0) return;
  const paneBoxes = new Map<THREE.Mesh, THREE.Box3>();
  for (const m of paneMeshes) paneBoxes.set(m, localBox(m));

  // Cluster panes into assemblies: panes of one triple window sit within ~1.2 ft of each other
  // horizontally and share the same vertical span.
  const assemblies: THREE.Mesh[][] = [];
  const sorted = [...paneMeshes].sort((a, b) => paneBoxes.get(a)!.min.x - paneBoxes.get(b)!.min.x);
  for (const m of sorted) {
    const box = paneBoxes.get(m)!;
    const host = assemblies.find((asm) =>
      asm.some((o) => {
        const ob = paneBoxes.get(o)!;
        const vOverlap = Math.min(ob.max.y, box.max.y) - Math.max(ob.min.y, box.min.y);
        const gap = Math.max(ob.min.x - box.max.x, box.min.x - ob.max.x);
        return vOverlap > 0.5 && gap < 1.2;
      }),
    );
    if (host) host.push(m);
    else assemblies.push([m]);
  }

  const trimMeshes = facade.children.filter((c) => {
    const m = c as THREE.Mesh;
    return m.isMesh && !windows.includes(m);
  }) as THREE.Mesh[];

  for (const asm of assemblies) {
    const span = new THREE.Box3();
    for (const m of asm) span.union(paneBoxes.get(m)!);
    // Include casing / sill / lintel that belong to this assembly (centered on it, similar height).
    const parts: THREE.Mesh[] = [...asm];
    for (const t of trimMeshes) {
      const tb = localBox(t);
      const tw = tb.max.x - tb.min.x;
      if (tw > (span.max.x - span.min.x) + 3.0) continue; // belt courses, cornices, long bands
      const cx = (tb.min.x + tb.max.x) / 2;
      if (cx < span.min.x - 0.6 || cx > span.max.x + 0.6) continue;
      if (tb.min.y < span.min.y - 1.2 || tb.max.y > span.max.y + 1.2) continue;
      if (tb.min.y > span.max.y + 1.2 || tb.max.y < span.min.y - 1.2) continue;
      parts.push(t);
      span.union(tb);
    }
    let hit = false;
    for (const bay of bays) {
      const half = (bay.w + 0.9) / 2 + margin;
      if (span.max.x > bay.x - half && span.min.x < bay.x + half) {
        hit = true;
        break;
      }
    }
    if (!hit) continue;
    for (const part of parts) {
      const i = windows.indexOf(part);
      if (i >= 0) windows.splice(i, 1);
      facade.remove(part);
    }
  }
}


/**
 * Projecting 3-part bay window (white-painted frames) as seen on the north corner of
 * West Main (w506) in the winter postcard looking west from the Square.
 */
function addThreePartBayWindow(
  parent: THREE.Group,
  wallMat: THREE.Material,
  whiteMat: THREE.Material,
  winMat: THREE.Material,
  x: number,
  y: number,
  bayW: number,
  bayH: number,
  proj: number,
  buildingId: string,
  windows: THREE.Mesh[],
): void {
  const bg = new THREE.Group();
  bg.name = 'three-part-bay';
  bg.position.set(x, y, 0);

  const base = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.6, 0.7, proj + 0.45), whiteMat);
  base.position.set(0, -bayH / 2 - 0.32, proj / 2);
  base.castShadow = true;
  bg.add(base);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.9, 0.7, proj + 0.6), whiteMat);
  cap.position.set(0, bayH / 2 + 0.38, proj / 2 + 0.1);
  cap.castShadow = true;
  bg.add(cap);

  const body = new THREE.Mesh(new THREE.BoxGeometry(bayW, bayH, proj), wallMat);
  body.position.set(0, 0, proj / 2);
  body.castShadow = true;
  body.userData.buildingId = buildingId;
  bg.add(body);

  // White outer casing on the projecting face
  const casing = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.15, bayH - 0.15, 0.12), whiteMat);
  casing.position.set(0, 0, proj + 0.02);
  bg.add(casing);

  const paneH = bayH - 1.15;
  const innerW = bayW - 0.7;
  const centerW = innerW * 0.40;
  const sideW = innerW * 0.24;
  const gap = 0.22;
  const panes: Array<[number, number]> = [
    [0, centerW],
    [-(centerW / 2 + gap + sideW / 2), sideW],
    [centerW / 2 + gap + sideW / 2, sideW],
  ];
  for (const [px, pw] of panes) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(pw, paneH), winMat);
    pane.position.set(px, -0.05, proj + 0.12);
    pane.userData.buildingId = buildingId;
    bg.add(pane);
    windows.push(pane);
  }
  // White mullions between the three lights
  for (const mx of [-(centerW / 2 + gap / 2), centerW / 2 + gap / 2]) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.2, paneH + 0.15, 0.1), whiteMat);
    mull.position.set(mx, -0.05, proj + 0.16);
    bg.add(mull);
  }
  // Transom bar across the three lights
  const transom = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.16, 0.1), whiteMat);
  transom.position.set(0, paneH / 2 - paneH * 0.22, proj + 0.16);
  bg.add(transom);

  // Narrow side lights on the projecting cheeks
  for (const side of [-1, 1]) {
    const sFrame = new THREE.Mesh(new THREE.BoxGeometry(0.1, bayH - 0.9, proj * 0.62), whiteMat);
    sFrame.position.set(side * (bayW / 2 + 0.04), 0, proj * 0.5);
    bg.add(sFrame);
    const sPane = new THREE.Mesh(new THREE.PlaneGeometry(proj * 0.46, bayH - 1.5), winMat);
    sPane.rotation.y = side * (Math.PI / 2);
    sPane.position.set(side * (bayW / 2 + 0.11), -0.05, proj * 0.5);
    sPane.userData.buildingId = buildingId;
    bg.add(sPane);
    windows.push(sPane);
  }

  parent.add(bg);
}

export function buildCommercial(spec: BuildingSpec, bank: TextureBank): BuiltBuilding {
  if (spec.id === 'bank') {
    return buildFirstNationalBank(spec, bank);
  }

  const group = new THREE.Group();
  group.name = `building-${spec.id}`;
  group.userData.buildingId = spec.id;

  const w = spec.x1 - spec.x0;
  const d = spec.z1 - spec.z0;
  const h = spec.height;
  const cx = (spec.x0 + spec.x1) / 2;
  const cz = (spec.z0 + spec.z1) / 2;

  const hash = idHash(spec.id);
  const front = frontFor(spec);
  const rot = frontRotY(front);
  const width = Math.abs(front.along1 - front.along0);

  const arch = getBuildingArchitecture(spec);
  const isWestMainCorner = spec.id === 'w506' || spec.id === 'w601';
  const isNeCorner = spec.id === 'n101';
  const isWofford = arch.archetype === 'wofford-balcony';
  const brickColor = arch.brickOverride ?? (isWestMainCorner ? 0x6f3126 : spec.brick);

  const wallMat = new THREE.MeshStandardMaterial({
    map: bank.brickFor(brickColor),
    normalMap: bank.brickNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: bank.brickRoughness,
    roughness: spec.material === 'fireproof' ? 0.86 : 1.0,
    metalness: 0.02,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    map: bank.limestone,
    normalMap: bank.limestoneNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: bank.limestoneRoughness,
    roughness: 0.92,
    metalness: 0.02,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x24211e,
    roughness: 0.48,
    metalness: 0.52,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x3b281c,
    roughness: 0.65,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: bank.roof,
    roughness: 0.84,
  });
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

  const storeH = Math.min(12.2, h - 1.8);
  const useRecessedStorefront =
    spec.id !== 'capitol' &&
    spec.id !== 'cap-west' &&
    h >= 12 &&
    (width >= 14 || spec.id === 'e1207');
  const cavityDepth = 6.4;

  // Never carve an unenclosed shallow cavity (it created hollow garage-like voids on cap-shops/cap-west).
  const useShallowRecess = false;
  const effectiveCavity = cavityDepth;

  // 1) Main building mass: split ground-floor core back by effectiveCavity so 3D display rooms are truly open!
  if (useRecessedStorefront || useShallowRecess) {
    // Upper stories mass (full depth, flush with front plane)
    const upperH = h - storeH;
    if (upperH > 0.2) {
      const upperBody = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, d), wallMat);
      upperBody.position.set(cx, storeH + upperH / 2, cz);
      upperBody.castShadow = true;
      upperBody.receiveShadow = true;
      upperBody.userData.buildingId = spec.id;
      group.add(upperBody);
    }

    // Ground-floor recessed core mass behind the storefront vestibule cavity
    if (front.axis === 'z') {
      const coreD = Math.max(4, d - effectiveCavity);
      const coreZ = cz - front.dir * (effectiveCavity / 2);
      const coreBody = new THREE.Mesh(new THREE.BoxGeometry(w, storeH, coreD), wallMat);
      coreBody.position.set(cx, storeH / 2, coreZ);
      coreBody.castShadow = true;
      coreBody.receiveShadow = true;
      coreBody.userData.buildingId = spec.id;
      group.add(coreBody);
    } else {
      const coreW = Math.max(4, w - effectiveCavity);
      const coreX = cx - front.dir * (effectiveCavity / 2);
      const coreBody = new THREE.Mesh(new THREE.BoxGeometry(coreW, storeH, d), wallMat);
      coreBody.position.set(coreX, storeH / 2, cz);
      coreBody.castShadow = true;
      coreBody.receiveShadow = true;
      coreBody.userData.buildingId = spec.id;
      group.add(coreBody);
    }
  } else if (spec.id === 'capitol') {
    const backD = Math.max(4, d - 2.2);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, backD), wallMat);
    body.position.set(cx, h / 2, spec.z0 + 2.2 + backD / 2);
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData.buildingId = spec.id;
    group.add(body);
  } else {
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.set(cx, h / 2, cz);
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData.buildingId = spec.id;
    group.add(body);
  }

  // Dark flat tar/slate roof deck recessed inside perimeter coping walls
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w - 2.2, 0.5, d - 2.2), roofMat);
  roof.position.set(cx, h + 0.25, cz);
  group.add(roof);

  // Hollow 4-sided perimeter parapet coping
  const pt = 1.2;
  for (const pz of [spec.z0 + pt / 2, spec.z1 - pt / 2]) {
    const pw = new THREE.Mesh(new THREE.BoxGeometry(w, 1.35, pt), trimMat);
    pw.position.set(cx, h + 0.45, pz);
    group.add(pw);
  }
  for (const px of [spec.x0 + pt / 2, spec.x1 - pt / 2]) {
    const pw = new THREE.Mesh(new THREE.BoxGeometry(pt, 1.35, d), trimMat);
    pw.position.set(px, h + 0.45, cz);
    group.add(pw);
  }

  // Local facade group centered on the front face (+Z outward, -Z recessed into building)
  const facade = new THREE.Group();
  facade.position.copy(placeOnFront(front, (front.along0 + front.along1) / 2, 0, 0));
  facade.rotation.y = rot;
  group.add(facade);

  const windows: THREE.Mesh[] = [];
  const storefronts: THREE.Mesh[] = [];
  const nightGlows: NightGlowEntry[] = [];
  const dressing = getStorefrontConfig(spec);

  const rectWinMat = new THREE.MeshStandardMaterial({
    map: bank.windowDay,
    roughness: 0.16,
    metalness: 0.16,
    envMapIntensity: 0.9,
  });
  const archWinMat = new THREE.MeshStandardMaterial({
    map: bank.archDay,
    roughness: 0.16,
    metalness: 0.16,
    envMapIntensity: 0.9,
  });
  const storeMat = new THREE.MeshStandardMaterial({
    map: bank.storeFor(dressing.theme, false),
    roughness: 0.28,
  });

  // 2) Ground-Floor Storefront (True 3D Recessed Walk-In Vestibule OR Capitol/small-shop flat front)
  if (useRecessedStorefront) {
    buildRecessedStorefront({
      facade,
      spec,
      arch,
      width,
      storeH,
      cavityDepth,
      wallMat,
      trimMat,
      ironMat,
      storeMat,
      dressing,
      storefronts,
      nightGlows,
    });
  } else if (spec.id !== 'capitol') {
    const bayCount = Math.max(1, Math.min(4, Math.floor(width / 17)));
    const innerW = width - 3.6;
    const bayW = innerW / bayCount;
    const lintelBeam = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 1.15, 0.95), ironMat);
    lintelBeam.position.set(0, storeH + 0.35, 0.32);
    facade.add(lintelBeam);

    for (let b = 0; b < bayCount; b++) {
      const bx = -innerW / 2 + (b + 0.5) * bayW;
      const glassW = Math.max(4.5, bayW - 1.6);
      if (!useShallowRecess) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(glassW + 0.4, storeH - 0.8, 0.20), woodMat);
        frame.position.set(bx, storeH / 2 - 0.1, 0.06);
        facade.add(frame);
      } else {
        const fw = glassW + 0.4;
        const fh = storeH - 0.8;
        const fy = storeH / 2 - 0.1;
        const topF = new THREE.Mesh(new THREE.BoxGeometry(fw, 0.3, 0.4), woodMat);
        topF.position.set(bx, fy + fh / 2 - 0.15, 0.12);
        facade.add(topF);
        const botF = new THREE.Mesh(new THREE.BoxGeometry(fw, 0.3, 0.4), woodMat);
        botF.position.set(bx, fy - fh / 2 + 0.15, 0.12);
        facade.add(botF);
        for (const s of [-1, 1] as const) {
          const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.28, fh, 0.4), woodMat);
          jamb.position.set(bx + s * (fw / 2 - 0.14), fy, 0.12);
          facade.add(jamb);
        }
      }
      addFlatPhotographicWindow(facade, spec.id, bx, storeH / 2 - 0.1, 0.42, glassW, storeH - 1.2, nightGlows, {
        showLettering: spec.id !== 'capitol',
        parallaxDepth: useShallowRecess ? 4.35 : 0.14,
        uvRange: [b / bayCount, (b + 1) / bayCount],
        sideSlot: b % 2 === 0 ? 'left' : 'right',
        with3DRoom: useShallowRecess,
      });

      if (dressing.transomText) {
        addTransomLettering(facade, dressing.transomText, bx, storeH, glassW, nightGlows);
      }
    }
  }

  // 3) Photo-Matched 2nd-Floor Window Shapes, Hood Molds, Pilasters, Friezes & Cornices
  if (spec.id !== 'capitol') {
    buildUpperFacade({
      facade,
      spec,
      arch,
      width,
      h,
      storeH,
      wallMat,
      trimMat,
      ironMat,
      rectWinMat,
      archWinMat,
      windows,
    });
  } else {
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 1.3, 1.5), trimMat);
    cornice.position.set(0, h + 0.35, 0.55);
    facade.add(cornice);
  }

  // 4) Crisp 1925 Framed Painted Fascia Signboard (tucked cleanly on storefront entablature below 2nd-floor sills!)
  // Hudson Hotel: one centered fascia spanning the e1207 dining bay and e1206 lobby; Pope's remains separate.
  const hudsonDuplicateSign = spec.id === 'e1207';
  if (spec.sign && spec.id !== 'capitol' && spec.id !== 's902' && !isWofford && !hudsonDuplicateSign) {
    const hotelDining = spec.id === 'e1206' ? BUILDINGS.find((b) => b.id === 'e1207') : undefined;
    const hotelWidth = hotelDining ? spec.z1 - hotelDining.z0 : width;
    const signW = hotelDining ? hotelWidth - 2.0 : dressing.isWoolworth ? Math.min(width - 1.2, 32) : Math.min(width - 2.4, 28);
    // East-side facade local +X points south (+Z).
    const signX = hotelDining ? (hotelDining.z0 + spec.z1) / 2 - cz : 0;
    const signH = dressing.isWoolworth ? 2.15 : 1.75;
    const signY = storeH + (dressing.isWoolworth ? 1.85 : 1.65);

    const frameMat = dressing.isWoolworth
      ? new THREE.MeshStandardMaterial({ color: 0xc89a38, roughness: 0.38, metalness: 0.55 })
      : hotelDining
        ? new THREE.MeshStandardMaterial({ color: 0xcfc4ae, roughness: 0.58, metalness: 0.06 })
        : woodMat;
    const signFrame = new THREE.Mesh(new THREE.BoxGeometry(signW + 0.5, signH + 0.42, 0.34), frameMat);
    signFrame.userData.signboard = true;
    // Nolen: the projecting storefront lintel sits in front of the fascia and, from street level,
    // slices across the bottom of "NOLEN BLDG.". Raise the panel above the lintel and bring it forward.
    const nolenClear = spec.id === 'w501';
    const fasciaY = signY + (nolenClear ? 0.42 : 0);
    const forwardSign = nolenClear || Boolean(hotelDining);
    signFrame.position.set(signX, fasciaY, forwardSign ? 0.82 : 0.17);
    facade.add(signFrame);

    let signMat: THREE.MeshStandardMaterial;
    if (dressing.isWoolworth) {
      signMat = new THREE.MeshStandardMaterial({
        map: bank.woolworthSign,
        roughness: 0.38,
        metalness: 0.12,
      });
      nightGlows.push({
        mat: signMat,
        dayIntensity: 0,
        nightIntensity: 0.38,
        nightColor: 0x7c2018,
      });
    } else {
      const signPalettes: Array<[string, string]> = [
        ['#1f1a16', '#f2e0a8'],
        ['#1c2a22', '#f0e2ba'],
        ['#2c1b18', '#f5e6bf'],
        ['#1c2330', '#f0e2ba'],
      ];
      const [bg, fg] = dressing.fasciaPalette ?? signPalettes[hash % signPalettes.length];
      signMat = new THREE.MeshStandardMaterial({
        map: signTexture(dressing.fasciaText ?? spec.sign, bg, fg, hotelDining ? signW / signH : undefined),
        roughness: 0.48,
      });
    }

    const sign = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), signMat);
    sign.userData.signboard = true;
    sign.position.set(signX, fasciaY, forwardSign ? 1.06 : 0.46);
    facade.add(sign);
  }

  // 4b) Projecting Wrought-Iron Hanging Blade Sign
  if (dressing.bladeSign) {
    const alongX = (dressing.bladeSign.alongFrac ?? -0.34) * width;
    const bladeY = dressing.bladeSign.vertical ? Math.min(h - 6.5, storeH + 7.5) : storeH + 0.6;
    addHangingBladeSign(facade, dressing.bladeSign, ironMat, alongX, bladeY, nightGlows);
  }

  // 4c) Weathered 1920s Painted-Brick Ghost Signs on exposed upper side walls
  addGhostSigns(group, spec);

  // Helper: flat/low-pitched post-supported period metal sidewalk canopy (posts grounded at sidewalk y = 0.5)
  const addPostSupportedCanopy = (
    parent: THREE.Group,
    centerX: number,
    canW: number,
    depth: number,
    canY: number,
    sidewalkY = 0.5,
  ) => {
    const roofMetalMat = new THREE.MeshStandardMaterial({ color: 0x3b3d3e, roughness: 0.62, metalness: 0.35 });
    const soffitTinMat = new THREE.MeshStandardMaterial({ color: 0xc8c2b4, roughness: 0.72, metalness: 0.12 });
    const fasciaMat = new THREE.MeshStandardMaterial({ color: 0x262829, roughness: 0.52, metalness: 0.42 });

    // Low-pitched metal roof deck + pressed-tin underside soffit
    const deck = new THREE.Mesh(new THREE.BoxGeometry(canW, 0.24, depth), roofMetalMat);
    deck.position.set(centerX, canY, depth / 2);
    deck.rotation.x = 0.04;
    deck.castShadow = true;
    deck.receiveShadow = true;
    parent.add(deck);

    const soffit = new THREE.Mesh(new THREE.BoxGeometry(canW - 0.3, 0.08, depth - 0.3), soffitTinMat);
    soffit.position.set(centerX, canY - 0.16, depth / 2);
    soffit.rotation.x = 0.04;
    parent.add(soffit);

    // Molded dark metal front & side fascia trim
    const frontY = canY - Math.sin(0.04) * (depth / 2) - 0.18;
    const fasciaFront = new THREE.Mesh(new THREE.BoxGeometry(canW + 0.16, 0.78, 0.18), fasciaMat);
    fasciaFront.position.set(centerX, frontY, depth);
    parent.add(fasciaFront);
    for (const sx of [-canW / 2, canW / 2]) {
      const fasciaSide = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, depth), fasciaMat);
      fasciaSide.position.set(centerX + sx, canY - 0.16, depth / 2);
      parent.add(fasciaSide);
    }

    // Slender cast-iron support posts grounded cleanly on sidewalk (y = sidewalkY)
    const postCount = Math.max(2, Math.round(canW / 10.5) + 1);
    const postTopY = frontY - 0.22;
    const postH = Math.max(4, postTopY - sidewalkY);
    const postZ = depth - 0.55;
    for (let i = 0; i < postCount; i++) {
      const px = centerX - canW / 2 + 1.1 + ((canW - 2.2) * i) / Math.max(1, postCount - 1);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, postH, 10), ironMat);
      shaft.position.set(px, sidewalkY + postH / 2, postZ);
      shaft.castShadow = true;
      parent.add(shaft);
      // Grounded base plinth right on sidewalk
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.48, 0.68), ironMat);
      base.position.set(px, sidewalkY + 0.24, postZ);
      parent.add(base);
      // Capital collar + subtle iron knee-bracket under canopy beam
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.34, 10), ironMat);
      cap.position.set(px, postTopY - 0.12, postZ);
      parent.add(cap);
    }
  };

  // 5) 3D Post-Supported Metal Sidewalk Canopy OR Slanted Striped Canvas Awning
  if (spec.canopy) {
    const canW = spec.id === 's807' || spec.id === 'w506' ? width + 0.2 : width - 0.4;
    addPostSupportedCanopy(facade, 0, canW, 8.8, storeH - 0.15, 0.5);
  } else if (spec.awning) {
    const awnTextures = [
      bank.awningGreen,
      bank.awningRed,
      bank.awningNavy,
      bank.awningTan,
      bank.awningDark,
    ];
    const awnTex = spec.id === 'w601'
      ? bank.awningTan
      : dressing.theme === 'saddlery'
        ? bank.awningGreen
        : dressing.theme === 'candy'
          ? bank.awningRed
          : dressing.theme === 'drug' || dressing.theme === 'victrola'
            ? bank.awningNavy
            : awnTextures[hash % awnTextures.length];
    const awnMat = new THREE.MeshStandardMaterial({
      map: awnTex,
      bumpMap: bank.awningBump,
      bumpScale: 0.14,
      roughness: 0.88,
      side: THREE.DoubleSide,
    });
    const awnW = width - 1.4;
    const depth = 4.9 + (hash % 3) * 0.45;
    const slope = 0.3 + (hash % 4) * 0.04;

    const slopeMesh = new THREE.Mesh(new THREE.BoxGeometry(awnW, 0.22, depth), awnMat);
    slopeMesh.position.set(0, storeH - 0.25, depth / 2 + 0.15);
    slopeMesh.rotation.x = slope;
    slopeMesh.castShadow = true;
    facade.add(slopeMesh);

    const dropY = storeH - 0.25 - Math.sin(slope) * (depth / 2) - 0.55;
    const valence = new THREE.Mesh(new THREE.BoxGeometry(awnW, 1.05, 0.16), awnMat);
    valence.position.set(0, dropY, depth + 0.1);
    facade.add(valence);

    for (const rx of [-awnW * 0.42, awnW * 0.42]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, depth * 0.9, 5), ironMat);
      rod.position.set(rx, storeH + 1.8, depth * 0.45);
      rod.rotation.x = -0.9;
      facade.add(rod);
    }
  }

  // 6) West Main Corners — Matched to 1912 Prospects of Franklin County p. 42:
  //    - NW corner (w506 + w505, Warren & Burkett massing): 3 projecting 2nd-floor bay windows
  //      (1 on w506 + 2 on w505, all windows behind bays cleanly removed), stepped brick parapet,
  //      and wraparound post-supported metal sidewalk canopy on w506.
  //    - SW corner (w601, Hart Building / Hart & Williams): 3 wide Chicago-style upper bays
  //      with striped awnings (built in facades.ts + section 7b), NO projecting bays, clean W. Main return.
  if (spec.id === 'w505') {
    const bayY = storeH + (h - storeH) * 0.54;
    const bayH = Math.min(8.4, (h - storeH) * 0.6);
    const frontBays = [
      { x: -width * 0.24, w: 8.8 },
      { x: width * 0.24, w: 8.8 },
    ];
    removeUpperWindowsBehindBays(facade, windows, storeH, frontBays);
    for (const bay of frontBays) {
      addBayWindow(facade, wallMat, trimMat, woodMat, rectWinMat, bay.x, bayY, bay.w, bayH, 2.7, spec.id, windows);
    }
    // Continue the 1920 stepped parapet with small curved crests above the two w505 bays.
    const crestMat = new THREE.MeshStandardMaterial({ color: 0xd2c7b2, roughness: 0.72 });
    for (const bay of frontBays) {
      const cw = Math.min(7.2, bay.w * 0.78);
      const block = new THREE.Mesh(new THREE.BoxGeometry(cw, 1.35, 0.72), wallMat);
      block.position.set(bay.x, h + 1.15, 0.08);
      facade.add(block);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(cw * 0.5, cw * 0.5, 0.72, 20, 1, false, 0, Math.PI), wallMat);
      crown.rotation.z = Math.PI / 2;
      crown.rotation.y = Math.PI / 2;
      crown.position.set(bay.x, h + 1.82, 0.08);
      facade.add(crown);
      const cap = new THREE.Mesh(new THREE.TorusGeometry(cw * 0.5 + 0.06, 0.13, 8, 20, Math.PI), crestMat);
      cap.position.set(bay.x, h + 1.82, 0.16);
      facade.add(cap);
    }
  }

  if (isWestMainCorner) {
    const bayY = storeH + (h - storeH) * 0.54;
    const bayH = Math.min(8.4, (h - storeH) * 0.6);

    if (spec.id === 'w506') {
      // 1920 War History p. 320: one of the three Square-facing projecting bays is on this corner front.
      // Remove every procedural upper window on this front first so nothing remains behind the bays.
      removeUpperWindowsBehindBays(facade, windows, storeH, [{ x: 0, w: width + 8 }], 4);
      const whiteBayMat = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.55 });
      // 1920 War History p. 320: the Square-facing Burkett / Benton Hardware front carries
      // THREE projecting 2nd-floor bays across w506 + w505. w505 already has two, so this
      // corner front keeps ONE centered white-framed 3-part bay (April 1925 tenant unchanged).
      const bayW = Math.min(9.2, width * 0.46);
      addThreePartBayWindow(facade, wallMat, whiteBayMat, rectWinMat, 0, bayY, bayW, bayH, 2.5, spec.id, windows);

      // Curved / stepped parapet crest: stepped side shoulders rising to a rounded central crest.
      const stepMat = new THREE.MeshStandardMaterial({ color: 0xd2c7b2, roughness: 0.72 });
      for (const sx of [-1, 1]) {
        const shoulder = new THREE.Mesh(new THREE.BoxGeometry(width * 0.2, 1.15, 0.78), wallMat);
        shoulder.position.set(sx * (width / 2 - width * 0.12), h + 0.85, 0.05);
        facade.add(shoulder);
        const shoulderCap = new THREE.Mesh(new THREE.BoxGeometry(width * 0.2 + 0.4, 0.32, 1.0), stepMat);
        shoulderCap.position.set(sx * (width / 2 - width * 0.12), h + 1.5, 0.1);
        facade.add(shoulderCap);
        const mid = new THREE.Mesh(new THREE.BoxGeometry(width * 0.16, 1.85, 0.8), wallMat);
        mid.position.set(sx * width * 0.2, h + 1.2, 0.05);
        facade.add(mid);
        const midCap = new THREE.Mesh(new THREE.BoxGeometry(width * 0.16 + 0.35, 0.32, 1.02), stepMat);
        midCap.position.set(sx * width * 0.2, h + 2.2, 0.1);
        facade.add(midCap);
      }
      const crestW = width * 0.34;
      const crest = new THREE.Mesh(new THREE.BoxGeometry(crestW, 2.15, 0.82), wallMat);
      crest.position.set(0, h + 1.35, 0.05);
      facade.add(crest);
      // Rounded crown sitting on the central block
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(crestW * 0.5, crestW * 0.5, 0.82, 24, 1, false, 0, Math.PI), wallMat);
      crown.rotation.z = Math.PI / 2;
      crown.rotation.y = Math.PI / 2;
      crown.position.set(0, h + 2.4, 0.05);
      facade.add(crown);
      const crownCap = new THREE.Mesh(new THREE.TorusGeometry(crestW * 0.5 + 0.08, 0.16, 8, 24, Math.PI), stepMat);
      crownCap.position.set(0, h + 2.4, 0.12);
      facade.add(crownCap);
    }

    // West Main Street return facade (z = spec.z1 for w506 facing +Z; z = spec.z0 for w601 facing -Z)
    const sideDir = spec.id === 'w506' ? 1 : -1;
    const sideZ = sideDir === 1 ? spec.z1 : spec.z0;
    const sideFacade = new THREE.Group();
    sideFacade.position.set(cx, 0, sideZ);
    sideFacade.rotation.y = sideDir === 1 ? 0 : Math.PI;
    group.add(sideFacade);

    const sCorn = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 1.25, 1.4), trimMat);
    sCorn.position.set(0, h + 0.35, 0.5);
    sideFacade.add(sCorn);

    const cornerOffset = sideDir === 1 ? w / 2 - 18 : -w / 2 + 18;
    const sFrame = new THREE.Mesh(new THREE.BoxGeometry(20, storeH - 0.8, 0.20), woodMat);
    sFrame.position.set(cornerOffset, storeH / 2 - 0.1, 0.06);
    sideFacade.add(sFrame);
    addFlatPhotographicWindow(sideFacade, spec.id, cornerOffset, storeH / 2 - 0.1, 0.44, 19, storeH - 1.2, nightGlows, {
      showLettering: true,
      parallaxDepth: 0.14,
    });

    if (spec.id === 'w506') {
      // Wraparound post-supported metal canopy returning down West Main (p044 top)
      const wrapW = 28;
      const wrapCx = w / 2 - wrapW / 2 + 4.4;
      addPostSupportedCanopy(sideFacade, wrapCx, wrapW, 5.2, storeH - 0.15, 0.5);

      // 3 segmental-arched 2nd-floor windows along the West Main side wall (p044 top)
      for (const wx of [w / 2 - 10, w / 2 - 22, w / 2 - 34]) {
        const p = addSideWindow(sideFacade, archWinMat, trimMat, ironMat, wx, bayY, 3.8, 6.8, true, spec.id);
        windows.push(p);
      }
    } else {
      // Hart Building (w601) North Flank along W. Main St. (field notes: hart-building-north-and-rear.md):
      // 9 tall narrow segmental-arch 2nd-floor windows east-to-west (1 single, 1 tight pair, 6 evenly spaced singles),
      // 3 tall bricked-in 1st-floor segmental arches on west half, surviving rust-red side door at far west,
      // and 4 low bricked-in basement segmental-arch windows right above the sidewalk.
      const wrapW = 28;
      const wrapCx = -w / 2 + wrapW / 2 - 4.4;
      addPostSupportedCanopy(sideFacade, wrapCx, wrapW, 5.2, storeH - 0.15, 0.5);

      // Stepped/corbeled brick parapet cap steps along W. Main
      for (const [sx, sw, sh] of [[-w * 0.28, w * 0.44, 1.3], [w * 0.18, w * 0.56, 0.7]] as const) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, 1.25), wallMat);
        step.position.set(sx, h + sh / 2, 0.15);
        sideFacade.add(step);
      }

      // 9 segmental-arch 2nd-floor windows (local -x = East/Square corner, local +x = West/rear)
      const hartNorthFrac = [0.09, 0.19, 0.25, 0.37, 0.48, 0.59, 0.70, 0.81, 0.92];
      for (const frac of hartNorthFrac) {
        const wx = -w / 2 + frac * w;
        const p = addSideWindow(sideFacade, archWinMat, trimMat, ironMat, wx, bayY, 3.1, 6.9, true, spec.id);
        windows.push(p);
      }

      // Helper for an authentic 1925 arched wood-and-glass exterior doorway
      const brassDoorMat = new THREE.MeshStandardMaterial({
        color: 0xc8a048,
        roughness: 0.26,
        metalness: 0.82,
        envMapIntensity: 1.1,
      });
      const addArchedWoodGlassDoor = (
        parent: THREE.Group,
        dx: number,
        dw: number,
        dh: number,
        leafColor = 0x5c261e,
      ) => {
        const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.62 });
        const casing = new THREE.Mesh(new THREE.BoxGeometry(dw + 0.45, dh + 0.25, 0.28), woodMat);
        casing.position.set(dx, dh / 2 + 0.2, 0.06);
        parent.add(casing);
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(dw, dh - 0.15, 0.22), leafMat);
        leaf.position.set(dx, dh / 2 + 0.12, 0.12);
        parent.add(leaf);
        const upperGlass = new THREE.Mesh(new THREE.PlaneGeometry(dw - 0.9, dh * 0.44), archWinMat);
        upperGlass.position.set(dx, dh * 0.66, 0.25);
        upperGlass.userData.buildingId = spec.id;
        windows.push(upperGlass);
        parent.add(upperGlass);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.68, 0.16), brassDoorMat);
        handle.position.set(dx + dw * 0.34, 3.6, 0.26);
        parent.add(handle);
        const step = new THREE.Mesh(new THREE.BoxGeometry(dw + 0.9, 0.42, 0.9), trimMat);
        step.position.set(dx, 0.21, 0.35);
        parent.add(step);
        const arch = new THREE.Mesh(
          new THREE.CylinderGeometry(dw / 2 + 0.22, dw / 2 + 0.22, 0.3, 10, 1, false, 0, Math.PI),
          wallMat,
        );
        arch.rotation.z = Math.PI / 2;
        arch.rotation.y = Math.PI / 2;
        arch.scale.set(1, 0.36, 1);
        arch.position.set(dx, dh + 0.3, 0.14);
        parent.add(arch);
      };

      // 3 tall 1925 1st-floor segmental-arch openings along west half (2 glazed windows + 1 center arched wood/glass door)
      const firstFloorFrac = [0.46, 0.62, 0.77];
      firstFloorFrac.forEach((frac, idx) => {
        const bx = -w / 2 + frac * w;
        if (idx === 1) {
          addArchedWoodGlassDoor(sideFacade, bx, 3.6, 8.8, 0x4c2d1d);
        } else {
          const wp = addSideWindow(sideFacade, archWinMat, trimMat, ironMat, bx, 6.4, 3.7, 7.6, true, spec.id);
          windows.push(wp);
        }
      });

      // Far-west working rust-red wood-and-glass side doorway under two-course segmental brick arch
      addArchedWoodGlassDoor(sideFacade, -w / 2 + 0.91 * w, 3.4, 8.0, 0x6b2820);

      // 4 low 1925 glazed basement hopper windows under segmental brick arches right above the sidewalk
      for (const frac of [0.36, 0.52, 0.68, 0.83]) {
        const bx = -w / 2 + frac * w;
        const bFrame = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.65, 0.22), ironMat);
        bFrame.position.set(bx, 1.05, 0.06);
        sideFacade.add(bFrame);
        const bGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3), rectWinMat);
        bGlass.position.set(bx, 1.05, 0.19);
        bGlass.userData.buildingId = spec.id;
        windows.push(bGlass);
        sideFacade.add(bGlass);
        const bSill = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.26, 0.42), trimMat);
        bSill.position.set(bx, 0.16, 0.16);
        sideFacade.add(bSill);
      }

      // West / rear alley elevation (x = spec.x0, facing -X):
      // 2 segmental-arch 2nd-floor windows + 1 glazed 1st-floor arched window + 1 working arched rear doorway + recessed service door
      const rearWall = new THREE.Group();
      rearWall.position.set(spec.x0, 0, cz);
      rearWall.rotation.y = -Math.PI / 2; // local -x = North (W. Main), local +x = South (rear)
      group.add(rearWall);
      for (const rz of [-d * 0.22, d * 0.18]) {
        const rp = addSideWindow(rearWall, archWinMat, trimMat, ironMat, rz, bayY, 3.2, 6.8, true, spec.id);
        windows.push(rp);
      }
      // North ground-floor arch: real 1925 glazed segmental-arch window
      windows.push(addSideWindow(rearWall, archWinMat, trimMat, ironMat, -d * 0.22, 5.6, 3.8, 7.6, true, spec.id));
      // South ground-floor arch: working arched rear wood-and-glass doorway
      addArchedWoodGlassDoor(rearWall, d * 0.18, 3.6, 8.2, 0x4b2a1c);
      // Recessed rear service door further south under the covered bridge
      addArchedWoodGlassDoor(rearWall, d * 0.39, 3.2, 7.6, 0x3e2418);

      // Hart Block Rear Covered-Bridge Alley (off W. Main St., x = -250.0 .. spec.x0 = -235.6):
      // Overhead 2nd-story red-brick connector resting on a dark riveted steel I-beam,
      // dark covered underside ceiling forming a pass-through alley (daylight visible through south end),
      // tall glazed 1925 rectangular window with limestone sill on the bridge's north face,
      // and smooth light tan/cream stucco west alley wall on the adjacent W. Main building.
      const alleyWestX = -250.0;
      const alleyEastX = spec.x0;
      const alleyW = alleyEastX - alleyWestX; // 14.4 ft
      const alleyCx = (alleyWestX + alleyEastX) / 2;
      // TR-95: set back ~28 ft from the W. Main sidewalk, behind the Hart rear arched windows,
      // so the front stretch of the alley is completely open to the sky (matches walk-around photos).
      const bridgeZ0 = spec.z0 + 28;
      const bridgeZ1 = spec.z0 + 54; // covered bridge depth, open daylight through south end
      const bridgeD = bridgeZ1 - bridgeZ0;
      const bridgeCz = (bridgeZ0 + bridgeZ1) / 2;
      const bridgeBottomY = 13.6;
      const bridgeTopY = h - 0.4;
      const bridgeH = bridgeTopY - bridgeBottomY;

      const alleyGroup = new THREE.Group();
      alleyGroup.name = 'hart-block-covered-alley';

      // 1) Overhead 2nd-story red-brick connector/bridge
      const bridgeBody = new THREE.Mesh(new THREE.BoxGeometry(alleyW + 0.4, bridgeH, bridgeD), wallMat);
      bridgeBody.position.set(alleyCx, bridgeBottomY + bridgeH / 2, bridgeCz);
      bridgeBody.castShadow = true;
      bridgeBody.receiveShadow = true;
      alleyGroup.add(bridgeBody);

      // Stone coping along north & south parapet edges of the bridge
      for (const pz of [bridgeZ0 + 0.5, bridgeZ1 - 0.5]) {
        const bCoping = new THREE.Mesh(new THREE.BoxGeometry(alleyW + 0.4, 0.85, 1.0), trimMat);
        bCoping.position.set(alleyCx, bridgeTopY + 0.4, pz);
        alleyGroup.add(bCoping);
      }

      // 2) Heavy dark riveted steel I-beam supporting the bridge's north face
      const steelMat = new THREE.MeshStandardMaterial({
        color: 0x222528,
        roughness: 0.44,
        metalness: 0.72,
        envMapIntensity: 0.95,
      });
      const beamY = bridgeBottomY - 0.55;
      const topFlange = new THREE.Mesh(new THREE.BoxGeometry(alleyW + 0.6, 0.22, 1.05), steelMat);
      topFlange.position.set(alleyCx, beamY + 0.45, bridgeZ0 + 0.3);
      alleyGroup.add(topFlange);
      const botFlange = new THREE.Mesh(new THREE.BoxGeometry(alleyW + 0.6, 0.22, 1.05), steelMat);
      botFlange.position.set(alleyCx, beamY - 0.45, bridgeZ0 + 0.3);
      alleyGroup.add(botFlange);
      const web = new THREE.Mesh(new THREE.BoxGeometry(alleyW + 0.5, 0.78, 0.26), steelMat);
      web.position.set(alleyCx, beamY, bridgeZ0 + 0.3);
      alleyGroup.add(web);
      // Visible rivet / splice plates along the I-beam web
      for (const rx of [-4.8, -1.6, 1.6, 4.8]) {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.68, 0.34), steelMat);
        plate.position.set(alleyCx + rx, beamY, bridgeZ0 + 0.26);
        alleyGroup.add(plate);
      }

      // 3) Dark covered underside ceiling under the bridge (pass-through alley; open daylight at south end!)
      const undersideMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.94 });
      const underside = new THREE.Mesh(new THREE.BoxGeometry(alleyW + 0.2, 0.28, bridgeD - 0.2), undersideMat);
      underside.position.set(alleyCx, bridgeBottomY - 0.14, bridgeCz);
      alleyGroup.add(underside);
      // Subtle dark transverse joists under the bridge ceiling
      for (let jz = bridgeZ0 + 4; jz < bridgeZ1 - 2; jz += 6.5) {
        const joist = new THREE.Mesh(new THREE.BoxGeometry(alleyW, 0.42, 0.32), undersideMat);
        joist.position.set(alleyCx, bridgeBottomY - 0.42, jz);
        alleyGroup.add(joist);
      }

      // 4) Bridge north face (2nd floor): centered tall rectangular 1925 glazed window with light limestone sill
      const bridgeFace = new THREE.Group();
      bridgeFace.position.set(alleyCx, 0, bridgeZ0);
      bridgeFace.rotation.y = Math.PI; // facing -Z toward W. Main Street
      alleyGroup.add(bridgeFace);
      const bridgeWin = addSideWindow(bridgeFace, rectWinMat, trimMat, ironMat, 0, bridgeBottomY + bridgeH * 0.48, 4.4, 7.2, false, spec.id);
      windows.push(bridgeWin);

      // 5) West alley wall (adjacent W. Main building east face): smooth light tan/cream stucco
      const stuccoMat = new THREE.MeshStandardMaterial({
        color: 0xdfd3be,
        normalMap: bank.sidewalkNormal,
        normalScale: new THREE.Vector2(0.18, 0.18),
        roughness: 0.86,
        metalness: 0.01,
      });
      // Front stretch: 1-story cream/tan stucco east wall of 104 W. Main, open sky above.
      const oneStoryH = 14.2;
      const westAlleyWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, oneStoryH, bridgeZ0 - spec.z0), stuccoMat);
      westAlleyWall.position.set(alleyWestX + 0.18, oneStoryH / 2, (spec.z0 + bridgeZ0) / 2);
      westAlleyWall.receiveShadow = true;
      westAlleyWall.name = 'hart-alley-west-stucco-front';
      alleyGroup.add(westAlleyWall);
      const stuccoCap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, bridgeZ0 - spec.z0), trimMat);
      stuccoCap.position.set(alleyWestX + 0.18, oneStoryH + 0.17, (spec.z0 + bridgeZ0) / 2);
      alleyGroup.add(stuccoCap);
      // Behind the bridge front: the 2-story brick rear volume of 104 W. Main forms the west alley wall.
      const rearAlleyBrick = new THREE.Mesh(new THREE.BoxGeometry(0.45, h, spec.z1 - bridgeZ0 + 0.2), wallMat);
      rearAlleyBrick.position.set(alleyWestX + 0.18, h / 2, (bridgeZ0 + spec.z1 + 0.2) / 2);
      rearAlleyBrick.receiveShadow = true;
      alleyGroup.add(rearAlleyBrick);

      // 6) Paved alley floor running cleanly through to open daylight at south end
      const alleyFloorMat = new THREE.MeshStandardMaterial({
        map: bank.paving,
        normalMap: bank.pavingNormal,
        normalScale: new THREE.Vector2(0.7, 0.7),
        roughnessMap: bank.pavingRoughness,
        color: 0x9c8e82,
        roughness: 1.0,
      });
      const alleyFloor = new THREE.Mesh(new THREE.PlaneGeometry(alleyW, d + 14), alleyFloorMat);
      alleyFloor.rotation.x = -Math.PI / 2;
      alleyFloor.position.set(alleyCx, 0.03, cz + 4);
      alleyFloor.receiveShadow = true;
      alleyGroup.add(alleyFloor);

      group.add(alleyGroup);
    }
  }

  // 6b) South Main Street Approach Corners (1912 Prospects p. 36 "South Main Street, Benton (Paving)"):
  //     - SW corner (s807): flat post-supported corner canopy returning onto South Main west sidewalk
  //     - SE corner (s901): South Main west-facing return facade with upper windows & sloped sidewalk awnings
  if (spec.id === 's807') {
    const smReturn = new THREE.Group();
    smReturn.position.set(spec.x1, 0, cz);
    smReturn.rotation.y = Math.PI / 2; // facing +X onto South Main Street
    group.add(smReturn);
    // Canopy return wrapping cleanly from north front corner (local x = +d/2) southward 24 ft along South Main
    const retW = 24;
    const retCx = d / 2 - retW / 2 + 4.4;
    addPostSupportedCanopy(smReturn, retCx, retW, 5.0, storeH - 0.15, 0.5);
  }

  if (spec.id === 's901') {
    const smReturn = new THREE.Group();
    smReturn.position.set(spec.x0, 0, cz);
    smReturn.rotation.y = -Math.PI / 2; // facing -X onto South Main Street
    group.add(smReturn);

    const sCorn = new THREE.Mesh(new THREE.BoxGeometry(d + 0.6, 1.25, 1.35), trimMat);
    sCorn.position.set(0, h + 0.35, 0.48);
    smReturn.add(sCorn);

    // 2 ground-floor storefront bays along South Main with sloped canvas awnings (p038 top right!)
    const sAwnMat = new THREE.MeshStandardMaterial({ map: bank.awningTan, bumpMap: bank.awningBump, bumpScale: 0.14, roughness: 0.88, side: THREE.DoubleSide });
    for (const bx of [-d / 2 + 16, -d / 2 + 42]) {
      const sfFrame = new THREE.Mesh(new THREE.BoxGeometry(20, storeH - 0.8, 0.20), woodMat);
      sfFrame.position.set(bx, storeH / 2 - 0.1, 0.06);
      smReturn.add(sfFrame);
      addFlatPhotographicWindow(smReturn, spec.id, bx, storeH / 2 - 0.1, 0.42, 18.8, storeH - 1.2, nightGlows, {
        showLettering: false,
        parallaxDepth: 0.14,
      });
      // Sloped sidewalk awning projecting over the 5-ft South Main east sidewalk
      const aw = 21;
      const ad = 4.6;
      const sl = new THREE.Mesh(new THREE.BoxGeometry(aw, 0.2, ad), sAwnMat);
      sl.position.set(bx, storeH - 0.25, ad / 2 + 0.12);
      sl.rotation.x = 0.34;
      sl.castShadow = true;
      smReturn.add(sl);
      const vl = new THREE.Mesh(new THREE.BoxGeometry(aw, 0.9, 0.14), sAwnMat);
      vl.position.set(bx, storeH - 1.5, ad + 0.08);
      smReturn.add(vl);
    }

    // Tall vertical 2nd- and 3rd-floor windows along South Main east side wall
    const upperYs = [storeH + (h - storeH) * 0.34, storeH + (h - storeH) * 0.74];
    for (const wy of upperYs) {
      for (let i = 0; i < 6; i++) {
        const wx = -d / 2 + 9 + i * 11.5;
        const p = addSideWindow(smReturn, rectWinMat, trimMat, ironMat, wx, wy, 3.2, 6.2, false, spec.id);
        windows.push(p);
      }
    }
  }

  // 7) NE Corner Building Massing Polish (n101 — Abney Drug Co.): west return facade
  if (isNeCorner) {
    const westWrap = new THREE.Group();
    westWrap.position.set(spec.x0, 0, cz);
    westWrap.rotation.y = -Math.PI / 2;
    group.add(westWrap);

    const wCorn = new THREE.Mesh(new THREE.BoxGeometry(d + 0.6, 1.3, 1.45), trimMat);
    wCorn.position.set(0, h + 0.35, 0.5);
    westWrap.add(wCorn);

    const cOff = d / 2 - 18;
    const wLintel = new THREE.Mesh(new THREE.BoxGeometry(24, 1.1, 0.9), ironMat);
    wLintel.position.set(cOff, storeH + 0.35, 0.32);
    westWrap.add(wLintel);
    addFlatPhotographicWindow(westWrap, spec.id, cOff, storeH / 2 - 0.1, 0.44, 21, storeH - 1.2, nightGlows, {
      showLettering: true,
      parallaxDepth: 0.16,
    });

    const wCols = 5;
    for (let i = 0; i < wCols; i++) {
      const wx = -d / 2 + 10 + (i * (d - 18)) / (wCols - 1);
      const wp = addSideWindow(westWrap, rectWinMat, trimMat, ironMat, wx, storeH + 7.6, 3.8, 7.6, false, spec.id);
      windows.push(wp);
    }
  }


  // 7b) Hart Building (w601, 602 Public Square) — 1912 Prospects p. 42 ("Hart and Williams"):
  // striped canvas awnings mounted cleanly above all three wide Chicago-style 2nd-floor window bays.
  if (spec.id === 'w601') {
    const stripeMat = new THREE.MeshStandardMaterial({ map: bank.awningTan, roughness: 0.78, side: THREE.DoubleSide });
    const bayCenters = (facade.userData.hartBayCenters as number[] | undefined) ?? [-width / 3, 0, width / 3];
    const winTopY = (facade.userData.hartWinTopY as number | undefined) ?? storeH + (h - storeH) * 0.74;
    const baySpan = (facade.userData.hartBaySpan as number | undefined) ?? 13.6;
    for (const bcx of bayCenters) {
      const aw = Math.min(baySpan, 14.0);
      const ay = winTopY + 0.35;
      const slope = new THREE.Mesh(new THREE.BoxGeometry(aw, 0.16, 2.8), stripeMat);
      slope.position.set(bcx, ay, 1.45);
      slope.rotation.x = 0.28;
      slope.castShadow = true;
      facade.add(slope);
      const val = new THREE.Mesh(new THREE.BoxGeometry(aw, 0.72, 0.12), stripeMat);
      val.position.set(bcx, ay - 0.72, 2.8);
      facade.add(val);
    }
  }

  // 8) East Main Street Corner Building (e1201) South Side Elevation (facing +Z onto East Main Street)
  // Photo-matched to Google Street View: 6 tall narrow segmental-arched white-trimmed 2nd-floor windows
  // (single, paired twin, single, single, single) + 4 distinctive diamond-shaped 1st-floor windows!
  if (spec.id === 'e1201') {
    const eastMainWall = new THREE.Group();
    eastMainWall.position.set(cx, 0, spec.z1);
    group.add(eastMainWall);

    const whiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xeae5da, roughness: 0.52 });
    const darkGlassMat = new THREE.MeshStandardMaterial({
      color: 0x1e2830,
      roughness: 0.24,
      metalness: 0.16,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    nightGlows.push({
      mat: darkGlassMat,
      dayIntensity: 0,
      nightIntensity: 0.55,
      nightColor: 0xe8a244,
    });

    // Stepped brick parapet cap & white-painted corner trim strip where storefront meets East Main
    const sCornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 1.05, 1.15), trimMat);
    sCornice.position.set(0, h + 0.25, 0.42);
    eastMainWall.add(sCornice);

    const cornerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.9, storeH + 0.4, 0.45), whiteTrimMat);
    cornerTrim.position.set(-w / 2 + 0.45, storeH / 2, 0.14);
    eastMainWall.add(cornerTrim);

    // 6 tall narrow segmental-arched white-trimmed 2nd-floor windows:
    // From west (square corner, -w/2) to east (+w/2): single, paired twin, single, single, single
    const winY2 = storeH + (h - storeH) * 0.46;
    const winOffsetsFromWest = [6.5, 22.0, 27.6, 37.8, 52.5, 66.5];
    for (const offW of winOffsetsFromWest) {
      const wx = -w / 2 + offW;
      const ww = 3.1;
      const wh = 7.4;
      const wg = new THREE.Group();
      wg.position.set(wx, winY2, 0);

      // White-painted arched/rectangular outer surround frame
      const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.65, wh + 0.65, 0.22), whiteTrimMat);
      outerFrame.position.z = 0.06;
      wg.add(outerFrame);

      // Segmental arch crown cap
      const archCrown = new THREE.Mesh(
        new THREE.CylinderGeometry((ww + 0.65) / 2, (ww + 0.65) / 2, 0.34, 14, 1, false, 0, Math.PI),
        whiteTrimMat,
      );
      archCrown.rotation.z = Math.PI / 2;
      archCrown.rotation.y = Math.PI / 2;
      archCrown.scale.set(1, 0.42, 1);
      archCrown.position.set(0, wh / 2 + 0.25, 0.08);
      wg.add(archCrown);

      // Dark glazed sash pane
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww - 0.15, wh - 0.15), archWinMat);
      pane.position.set(0, 0, 0.29);
      pane.userData.buildingId = spec.id;
      wg.add(pane);
      windows.push(pane);

      // White center sash meeting rail (cleanly proud of pane at z=0.29)
      const rail = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.22, 0.06), whiteTrimMat);
      rail.position.set(0, 0.15, 0.35);
      wg.add(rail);

      // Projecting stone sill
      const sill = new THREE.Mesh(new THREE.BoxGeometry(ww + 1.0, 0.45, 0.68), whiteTrimMat);
      sill.position.set(0, -wh / 2 - 0.28, 0.24);
      wg.add(sill);

      eastMainWall.add(wg);
    }

    // 4 distinctive diamond-shaped 1st-floor windows along the lower brick wall
    const diamondOffsetsFromWest = [13.5, 29.0, 44.5, 60.0];
    const diamondY = 9.4;
    for (const offW of diamondOffsetsFromWest) {
      const dx = -w / 2 + offW;
      const dg = new THREE.Group();
      dg.position.set(dx, diamondY, 0.12);
      dg.rotation.z = Math.PI / 4;

      const dSize = 2.65;
      const dFrame = new THREE.Mesh(new THREE.BoxGeometry(dSize + 0.48, dSize + 0.48, 0.22), whiteTrimMat);
      dg.add(dFrame);

      const dGlass = new THREE.Mesh(new THREE.PlaneGeometry(dSize - 0.12, dSize - 0.12), darkGlassMat);
      dGlass.position.z = 0.22;
      dGlass.userData.buildingId = spec.id;
      dg.add(dGlass);

      // Crisp inner muntin cross (staggered z so bars never z-fight at crossing)
      const m1 = new THREE.Mesh(new THREE.BoxGeometry(dSize, 0.14, 0.05), whiteTrimMat);
      m1.position.z = 0.27;
      dg.add(m1);
      const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, dSize, 0.05), whiteTrimMat);
      m2.position.z = 0.30;
      dg.add(m2);

      eastMainWall.add(dg);
    }
  }

  // 8b) Verified Dec 28, 2026 Walkaround Side Flank Details (e1101, s801, n301, n307, n203)
  const addStarTiePlate = (parent: THREE.Group, x: number, y: number, z = 0.14) => {
    const star = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 5), ironMat);
    star.rotation.x = Math.PI / 2;
    star.position.set(x, y, z);
    parent.add(star);
  };

  // e1101 (I.O.O.F. 1886 Building) — South Flank Facing Capitol Park (east-square-south-flank-from-capitol-park.md)
  if (spec.id === 'e1101') {
    const sFlank = new THREE.Group();
    sFlank.position.set(cx, 0, spec.z1); // facing +Z toward Capitol Park
    group.add(sFlank);

    // 5 evenly spaced tall narrow segmental-arch 2nd-floor windows on main block + 6th bay rear addition
    const bayFracs = [0.12, 0.27, 0.42, 0.57, 0.72, 0.89];
    for (const frac of bayFracs) {
      const wx = -w / 2 + frac * w;
      const wp = addSideWindow(sFlank, archWinMat, trimMat, ironMat, wx, storeH + 7.2, 2.9, 6.8, true, spec.id);
      windows.push(wp);
    }
    // Two horizontal rows of iron star tie-rod anchor plates (near roofline & below 2nd-floor sill line)
    for (const frac of [0.20, 0.35, 0.50, 0.65, 0.80]) {
      const tx = -w / 2 + frac * w;
      addStarTiePlate(sFlank, tx, h - 1.8);
      addStarTiePlate(sFlank, tx, storeH + 2.6);
    }
    // Blind solid red brick on front 4 bays of 1st floor; small high-set rectangular windows under 5th & 6th bays
    for (const frac of [0.72, 0.89]) {
      const wx = -w / 2 + frac * w;
      const wp = addSideWindow(sFlank, rectWinMat, trimMat, ironMat, wx, 9.6, 2.6, 3.2, false, spec.id);
      windows.push(wp);
    }
    // Distinct vertical brick seam between 5th bay and 6th-bay rear addition
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.28, h, 0.14), ironMat);
    seam.position.set(-w / 2 + 0.805 * w, h / 2, 0.08);
    sFlank.add(seam);
  }

  // s801 (South Square West Corner) — West Elevation (south-square-west-elevation-s-main.md)
  if (spec.id === 's801') {
    const wFlank = new THREE.Group();
    wFlank.position.set(spec.x0, 0, cz);
    wFlank.rotation.y = -Math.PI / 2; // facing -X; local +x = South (+Z), local -x = North (-Z/Square corner)
    group.add(wFlank);

    // Stepped brick parapet descending south
    const stepFront = new THREE.Mesh(new THREE.BoxGeometry(d * 0.45, 1.4, 1.1), wallMat);
    stepFront.position.set(-d * 0.275, h + 0.7, 0.1);
    wFlank.add(stepFront);

    // Front 3 bays: 3 tall narrow rectangular 2nd-floor windows + 3 high-set segmental-arch 1st-floor windows + star tie plates
    for (const frac of [0.11, 0.22, 0.33]) {
      const wx = -d / 2 + frac * d;
      windows.push(addSideWindow(wFlank, rectWinMat, trimMat, ironMat, wx, storeH + 7.2, 2.9, 6.8, false, spec.id));
      windows.push(addSideWindow(wFlank, archWinMat, trimMat, ironMat, wx, 9.6, 2.6, 3.4, true, spec.id));
      addStarTiePlate(wFlank, wx + 2.8, storeH + 1.8);
    }
    // Middle section (next 5 bays south): 5 wide double-width rectangular 2nd-floor windows
    for (const frac of [0.46, 0.58, 0.70, 0.82, 0.93]) {
      const wx = -d / 2 + frac * d;
      windows.push(addSideWindow(wFlank, rectWinMat, trimMat, ironMat, wx, storeH + 7.0, 5.2, 6.4, false, spec.id));
    }
  }

  // n301 (North Square NW Corner) — East Flank Along N. Main St. (north-main-west-side-flank.md)
  if (spec.id === 'n301') {
    const eFlank = new THREE.Group();
    eFlank.position.set(spec.x1, 0, cz);
    eFlank.rotation.y = Math.PI / 2; // facing +X; local +x = North (-Z), local -x = South (+Z/Square corner)
    group.add(eFlank);

    // 4 tall segmental-arch 2nd-floor window bays running south to north + star tie-rod anchor plates
    const n301Fracs = [0.16, 0.38, 0.60, 0.82];
    for (let i = 0; i < n301Fracs.length; i++) {
      const wx = -d / 2 + n301Fracs[i] * d;
      windows.push(addSideWindow(eFlank, archWinMat, trimMat, ironMat, wx, storeH + 7.2, 3.3, 7.0, true, spec.id));
      if (i < n301Fracs.length - 1) {
        addStarTiePlate(eFlank, wx + d * 0.11, storeH + 7.0);
      }
    }
    // Recessed wood-framed side doorway with concrete step on north half
    addRecessedSideDoor(eFlank, -d / 2 + 0.68 * d, 3.3, 7.7, { wood: woodMat, dark: ironMat, glass: sideDoorGlassMat, stone: trimMat, brass: brassSideDoorMat }, spec.id);
  }

  // n307 (North Square Westmost Building) — West Alley Flank (north-square-west-half-front.md §4)
  if (spec.id === 'n307') {
    const wFlank = new THREE.Group();
    wFlank.position.set(spec.x0, 0, cz);
    wFlank.rotation.y = -Math.PI / 2; // facing -X; local -x = North (-Z/rear), local +x = South (+Z/Square front)
    group.add(wFlank);

    // Two-step stepped parapet descending from south (Square front) to north (rear)
    const stepS = new THREE.Mesh(new THREE.BoxGeometry(d * 0.52, 1.8, 1.0), wallMat);
    stepS.position.set(d * 0.24, h + 0.9, 0.1);
    wFlank.add(stepS);
    const stepM = new THREE.Mesh(new THREE.BoxGeometry(d * 0.28, 0.9, 1.0), wallMat);
    stepM.position.set(-d * 0.16, h + 0.45, 0.1);
    wFlank.add(stepM);

    // 7 tall segmental-arch 2nd-floor windows running south to north
    for (let i = 0; i < 7; i++) {
      const wx = d / 2 - (0.09 + i * 0.136) * d;
      windows.push(addSideWindow(wFlank, archWinMat, trimMat, ironMat, wx, storeH + 6.6, 2.8, 6.4, true, spec.id));
    }

    // 4 mid-wall diamond (lozenge) glazed 1925 mezzanine windows along the rear half
    const diaGlassMat = new THREE.MeshStandardMaterial({
      color: 0x243444,
      roughness: 0.14,
      metalness: 0.18,
      envMapIntensity: 0.9,
    });
    const diaFracs = [0.48, 0.62, 0.76, 0.90];
    for (const frac of diaFracs) {
      const dx = d / 2 - frac * d;
      const dg = new THREE.Group();
      dg.position.set(dx, storeH + 0.6, 0.12);
      dg.rotation.z = Math.PI / 4;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.35, 0.18), trimMat);
      dg.add(frame);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.9, 0.22), diaGlassMat);
      dg.add(inner);
      const bar1 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.26), trimMat);
      const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.9, 0.26), trimMat);
      dg.add(bar1, bar2);
      wFlank.add(dg);
    }

    // North/rear corner side entrance doorway
    addRecessedSideDoor(wFlank, d / 2 - 0.90 * d, 3.3, 7.5, { wood: woodMat, dark: ironMat, glass: sideDoorGlassMat, stone: trimMat, brass: brassSideDoorMat }, spec.id);
  }

  // w501 (Nolen Building, NW corner of West Side) — North Flank facing NW corner opening
  if (spec.id === 'w501') {
    const nFlank = new THREE.Group();
    nFlank.position.set(cx, 0, spec.z0);
    nFlank.rotation.y = Math.PI; // facing -Z (North)
    group.add(nFlank);

    for (const frac of [0.14, 0.30, 0.46, 0.62, 0.78]) {
      const wx = -w / 2 + frac * w;
      windows.push(addSideWindow(nFlank, archWinMat, trimMat, ironMat, wx, storeH + 6.2, 3.0, 6.4, true, spec.id));
    }
    for (const frac of [0.30, 0.62]) {
      const wx = -w / 2 + frac * w;
      windows.push(addSideWindow(nFlank, rectWinMat, trimMat, ironMat, wx, 8.6, 2.8, 3.8, false, spec.id));
    }
    addRecessedSideDoor(nFlank, -w / 2 + 0.78 * w, 3.1, 7.5, { wood: woodMat, dark: ironMat, glass: sideDoorGlassMat, stone: trimMat, brass: brassSideDoorMat }, spec.id);
  }

  // n203 (202 Public Square) — East Flank (north-square-national-bank-east-flank.md §2)
  if (spec.id === 'n203') {
    const eFlank = new THREE.Group();
    eFlank.position.set(spec.x1, 0, cz);
    eFlank.rotation.y = Math.PI / 2;
    group.add(eFlank);

    // 3 rectangular 2nd-floor windows: tall left, small high-set center, tall right
    windows.push(addSideWindow(eFlank, rectWinMat, trimMat, ironMat, -d * 0.26, storeH + 7.2, 3.2, 6.8, false, spec.id));
    windows.push(addSideWindow(eFlank, rectWinMat, trimMat, ironMat, 0, storeH + 9.2, 2.4, 3.4, false, spec.id));
    windows.push(addSideWindow(eFlank, rectWinMat, trimMat, ironMat, d * 0.26, storeH + 7.2, 3.2, 6.8, false, spec.id));
  }

  // 9) Signboard clearance: keep 2nd-story window sills, belt/string courses and bay bases
  //    from cutting across the storefront signboard. Any upper-facade piece of the lowest
  //    upper floor that dips into the sign band is raised (together with its whole floor
  //    group) until it clears the top of the sign frame.
  // Keep the three Hudson Hotel bays on identical upper-floor heights (no per-bay sign-clearance lift).
  const hudsonBay = spec.id === 'e1205' || spec.id === 'e1206' || spec.id === 'e1207';
  if (spec.sign && spec.id !== 'capitol' && spec.id !== 's902' && !isWofford && !hudsonBay) {
    const signTop = storeH + (dressing.isWoolworth ? 1.85 + (2.15 + 0.42) / 2 : 1.65 + (1.75 + 0.42) / 2);
    raiseUpperTrimAboveSign(facade, storeH, h, signTop + 0.2);
  }

  return { spec, group, windows, storefronts, wallMats: [wallMat], nightGlows };
}

const _signBox = new THREE.Box3();
const _signCorner = new THREE.Vector3();

/** Bounding box of `obj` expressed in the facade's local coordinates. */
function boxInFacadeSpace(facade: THREE.Object3D, obj: THREE.Object3D): THREE.Box3 {
  facade.updateWorldMatrix(true, true);
  obj.updateWorldMatrix(true, true);
  const toLocal = new THREE.Matrix4().copy(facade.matrixWorld).invert();
  _signBox.setFromObject(obj);
  const out = new THREE.Box3();
  if (_signBox.isEmpty()) return out;
  for (let i = 0; i < 8; i++) {
    _signCorner.set(
      i & 1 ? _signBox.max.x : _signBox.min.x,
      i & 2 ? _signBox.max.y : _signBox.min.y,
      i & 4 ? _signBox.max.z : _signBox.min.z,
    );
    out.expandByPoint(_signCorner.applyMatrix4(toLocal));
  }
  return out;
}

function raiseUpperTrimAboveSign(facade: THREE.Group, storeH: number, h: number, clearY: number): void {
  facade.updateWorldMatrix(true, true);
  // Lowest upper-floor band: above the storefront header, below the upper cornice/frieze zone,
  // and below any 3rd-floor windows.
  const bandTop = Math.min(h - 3.2, storeH + (h - storeH) * 0.62 + 2.0);
  const members: Array<{ obj: THREE.Object3D; box: THREE.Box3 }> = [];
  for (const child of facade.children) {
    if (child.userData.signboard) continue;
    const box = boxInFacadeSpace(facade, child);
    if (box.isEmpty()) continue;
    const sizeY = box.max.y - box.min.y;
    if (sizeY > h * 0.55) continue; // full-height pilasters
    if (box.max.z < 0.02) continue; // recessed inside the wall
    const cy = (box.min.y + box.max.y) / 2;
    if (cy <= storeH + 0.6 || cy >= bandTop) continue;
    if (box.min.y < storeH - 1.0) continue; // ground-floor pieces
    members.push({ obj: child, box });
  }
  if (!members.length) return;
  const lowest = Math.min(...members.map((m) => m.box.min.y));
  const highest = Math.max(...members.map((m) => m.box.max.y));
  const maxAllowedTop = h - 2.65;
  const maxSafeLift = Math.max(0, maxAllowedTop - highest);
  const lift = Math.min(clearY - lowest, maxSafeLift);
  if (lift <= 0.02) return;
  for (const m of members) m.obj.position.y += lift;
}


export function setBuildingNight(built: BuiltBuilding, night: boolean, bank: TextureBank): void {
  const seenWin = new Set<THREE.MeshStandardMaterial>();
  for (const w of built.windows) {
    const mat = w.material as THREE.MeshStandardMaterial;
    if (seenWin.has(mat)) continue;
    seenWin.add(mat);
    const isArch = mat.map === bank.archDay || mat.map === bank.archNight;
    mat.map = isArch
      ? (night ? bank.archNight : bank.archDay)
      : (night ? bank.windowNight : bank.windowDay);
    mat.emissive = new THREE.Color(night ? 0x664411 : 0x000000);
    mat.emissiveIntensity = night ? 0.48 : 0;
    mat.needsUpdate = true;
  }
  const seenStore = new Set<THREE.MeshStandardMaterial>();
  for (const s of built.storefronts) {
    const mat = s.material as THREE.MeshStandardMaterial;
    if (seenStore.has(mat)) continue;
    seenStore.add(mat);
    const theme = (s.userData.storeTheme as StoreTheme | undefined) ?? 'generic';
    mat.map = bank.storeFor(theme, night);
    mat.emissive = new THREE.Color(night ? 0x774a14 : 0x000000);
    mat.emissiveIntensity = night ? 0.56 : 0;
    mat.needsUpdate = true;
  }
  if (built.nightGlows) {
    for (const g of built.nightGlows) {
      g.mat.emissive = new THREE.Color(night ? g.nightColor : g.dayIntensity > 0 ? g.nightColor : 0x000000);
      g.mat.emissiveIntensity = night ? g.nightIntensity : g.dayIntensity;
      g.mat.needsUpdate = true;
    }
  }
}

export function tintBuilding(built: BuiltBuilding, color: number | null): void {
  for (const mat of built.wallMats) {
    mat.emissive = new THREE.Color(color ?? 0x000000);
    mat.emissiveIntensity = color ? 0.28 : 0;
  }
}
