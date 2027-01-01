import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hitsCourthouseStairs } from '../data/courthouseStairs';
import type { AgentPos, BuiltNpc, SkeletalRig } from './people';

type Point = readonly [number, number];
type Route = readonly [Point, Point];

/** Square store-owner who sweeps the sidewalk with the wooden broom. */
export const SWEEPER_ID = 'campbell';

/**
 * Disjoint local routes for outdoor dialogue NPCs. Enabled only by the outdoor World,
 * so interior characters (including the daytime Sheriff) remain at their posts.
 */
export const OUTDOOR_ROUTES: Readonly<Record<string, Route>> = {
  sheriff: [[-33, 83.8], [-27, 83.8]],
  mayor: [[-2.5, -56.5], [2.5, -56.5]],
  // Storefront proprietors keep to the inner (building-side) lane of each 12 ft sidewalk,
  // ~2.4-2.8 ft out from the storefront line, leaving the outer/curb half to strollers.
  saddler: [[-84.5, 165.6], [-79.5, 165.6]],
  roy_c_martin: [[-2, 56], [2, 56]],
  usher: [[192, 165.6], [197, 165.6]],
  miner: [[-159.2, -67], [-159.2, -63.5]],
  newsboy: [[30.5, 165.6], [34.5, 165.6]],
  sodajerk: [[170, -169.6], [176, -169.6]],
  librarian: [[63.5, 165.6], [68.5, 165.6]],
  doctor: [[31.5, -151.6], [36.5, -151.6]],
  rea: [[-38.7, -151.6], [-33.7, -151.6]],
  jsmithmoore: [[158.8, -72.5], [158.8, -67.5]],
  ward: [[50, 165.6], [55, 165.6]],
  hart: [[-159.2, 59.5], [-159.2, 64.5]],
  walker: [[40, 165.6], [45, 165.6]],
  // Campbell sweeps ~2.4 ft out from the e1101 front (x = 161.2); his nail barrels sit at
  // x = 159.8, z = 134.2/136.4, north of his z = 139-144 sweep, so he stays clear of them.
  campbell: [[158.8, 139], [158.8, 144]],
  webster: [[-159.2, -131], [-159.2, -126]],
  birger: [[-46, 165.6], [-41, 165.6]],
  vise: [[43.5, -151.6], [48.5, -151.6]],
  seeber: [[59.5, -151.6], [64.5, -151.6]],
  browning: [[-159.2, -58], [-159.2, -54.5]],
  woolworth_shopper: [[-159.2, -92.5], [-159.2, -87.5]],
  capitol_moviegoer: [[176, 165.8], [180, 165.8]],
  lawn_farmer: [[47.5, 83.8], [52.5, 83.8]],
  benton_mother: [[-159.2, -106.5], [-159.2, -101.5]],
};

/** Direction away from the nearest storefront, used by passing pedestrians. */
export function npcStreetDirection(npc: BuiltNpc): Point {
  const id = npc.spec.id;
  if (id === 'lawn_farmer' || id === 'sheriff') return [0, 1];
  const sx = Math.sin(npc.spec.yaw);
  const sz = Math.cos(npc.spec.yaw);
  return Math.abs(sx) > Math.abs(sz) ? [Math.sign(sx), 0] : [0, Math.sign(sz)];
}

/** Deterministic string hash -> unsigned 32-bit integer. */
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic pseudo-random float in [0, 1) from seed and salt. */
export function hash01(seed: number, salt: number): number {
  let x = (Math.imul((seed * 100000) | 0, 374761393) + Math.imul(salt | 0, 668265263)) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function angleDiff(a: number, b: number): number {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Smooth, rate-limited angular interpolation so characters execute curved turns
 * over ~0.6–1.2 s instead of snapping 180° in a single frame.
 */
export function turnYaw(
  current: number,
  target: number,
  dt: number,
  rate = 3.8,
  maxSpeed = 2.45,
): number {
  const d = angleDiff(current, target);
  const step = d * (1 - Math.exp(-rate * dt));
  const limit = maxSpeed * dt;
  return current + Math.max(-limit, Math.min(limit, step));
}

export interface ConversationPartner {
  id: string;
  x: number;
  z: number;
  dist: number;
  /** +1 or -1 deterministic turn-taking polarity within this pair. */
  polarity: number;
  pairSeed: number;
}

/**
 * Find the nearest idle character within conversational range (3.5–14 ft) on the
 * same sidewalk/lawn elevation so nearby pairs naturally angle toward each other.
 */
export function findConversationPartner(
  selfId: string,
  x: number,
  y: number,
  z: number,
  agents: readonly AgentPos[],
): ConversationPartner | null {
  let best: AgentPos | null = null;
  let bestDist = 14.0;
  for (let i = 0; i < agents.length; i++) {
    const a = agents[i];
    if (!a.idle || a.id === selfId) continue;
    if (a.y !== undefined && Math.abs(a.y - y) > 0.35) continue;
    const d = Math.hypot(a.x - x, a.z - z);
    if (d >= 3.5 && d <= bestDist) {
      bestDist = d;
      best = a;
    }
  }
  if (!best) return null;
  const first = selfId < best.id ? selfId : best.id;
  const second = selfId < best.id ? best.id : selfId;
  const pairSeed = (hashString(first + '|' + second) % 6283) / 1000;
  return {
    id: best.id,
    x: best.x,
    z: best.z,
    dist: bestDist,
    polarity: selfId < best.id ? 1 : -1,
    pairSeed,
  };
}

/**
 * Zero-allocation organic idle pose state shared by outdoor named NPCs,
 * paused crowd pedestrians, and stationary dusk characters.
 */
export interface IdlePoseState {
  seed: number;
  postureStyle: 0 | 1 | 2 | 3;
  handSign: 1 | -1;
  breathRate: number;
  swayRate: number;
  time: number;
  /** 0 = fully idle, 1 = full walking speed (fades idle offsets out smoothly). */
  walkBlend: number;
  /** 0..1 smooth conversational engagement weight. */
  converseWeight: number;
  conversePolarity: number;
  conversePairSeed: number;
  /** True when actively chatting with the player. */
  playerTalking: boolean;
  // Natural head/neck glance state machine (long intervals 4–12 s, varied holds 1.5–4.5 s)
  glanceTimer: number;
  glanceHolding: boolean;
  glanceCount: number;
  glanceTargetYaw: number;
  glanceTargetPitch: number;
  glanceYaw: number;
  glancePitch: number;
  // Cached Rocketbox bones + pre-allocated quaternion restore slots (zero per-frame allocs)
  bones: Map<string, THREE.Object3D>;
  savedSlots: Map<THREE.Object3D, THREE.Quaternion>;
  savedList: THREE.Object3D[];
  initializedBones: boolean;
}

export function createIdlePoseState(idKey: string): IdlePoseState {
  const h = hashString(idKey);
  const seed = (h % 628318) / 100000;
  const postureStyle = (h % 4) as 0 | 1 | 2 | 3;
  const handSign: 1 | -1 = ((h >>> 3) & 1) === 0 ? 1 : -1;
  return {
    seed,
    postureStyle,
    handSign,
    breathRate: 1.32 + hash01(seed, 11) * 0.68,
    swayRate: 0.40 + hash01(seed, 17) * 0.34,
    time: hash01(seed, 23) * 40,
    walkBlend: 0,
    converseWeight: 0,
    conversePolarity: 1,
    conversePairSeed: 0,
    playerTalking: false,
    glanceTimer: 1.8 + hash01(seed, 31) * 7.5,
    glanceHolding: false,
    glanceCount: 0,
    glanceTargetYaw: 0,
    glanceTargetPitch: 0,
    glanceYaw: 0,
    glancePitch: 0,
    bones: new Map(),
    savedSlots: new Map(),
    savedList: [],
    initializedBones: false,
  };
}

/** Advance head/neck glance timers and conversational blend weights (zero allocations). */
export function stepIdlePose(
  pose: IdlePoseState,
  dt: number,
  walkBlend: number,
  playerTalking: boolean,
  partner: ConversationPartner | null,
): void {
  if (dt <= 0) return;
  pose.time += dt;
  pose.walkBlend += (walkBlend - pose.walkBlend) * (1 - Math.exp(-5.5 * dt));
  pose.playerTalking = playerTalking;

  const wantConverse = !playerTalking && walkBlend < 0.15 && partner !== null ? 1 : 0;
  pose.converseWeight += (wantConverse - pose.converseWeight) * (1 - Math.exp(-2.8 * dt));
  if (partner) {
    pose.conversePolarity = partner.polarity;
    pose.conversePairSeed = partner.pairSeed;
  }

  if (playerTalking || walkBlend > 0.35) {
    pose.glanceTargetYaw = 0;
    pose.glanceTargetPitch = 0;
  } else if (pose.converseWeight > 0.45) {
    // Conversational micro-glances: subtle attentive eye contact with small natural shifts
    pose.glanceTimer -= dt;
    if (pose.glanceTimer <= 0) {
      pose.glanceCount++;
      pose.glanceHolding = !pose.glanceHolding;
      if (pose.glanceHolding) {
        pose.glanceTimer = 1.6 + hash01(pose.seed, 100 + pose.glanceCount * 7) * 2.4;
        pose.glanceTargetYaw = (hash01(pose.seed, 101 + pose.glanceCount * 7) - 0.5) * 0.24;
        pose.glanceTargetPitch = (hash01(pose.seed, 102 + pose.glanceCount * 7) - 0.45) * 0.09;
      } else {
        pose.glanceTimer = 2.4 + hash01(pose.seed, 103 + pose.glanceCount * 7) * 3.6;
        pose.glanceTargetYaw = 0;
        pose.glanceTargetPitch = 0;
      }
    }
  } else {
    // Solo idle: occasional natural glances left/right, down the block, or toward a shop window
    pose.glanceTimer -= dt;
    if (pose.glanceTimer <= 0) {
      pose.glanceCount++;
      pose.glanceHolding = !pose.glanceHolding;
      if (pose.glanceHolding) {
        // Hold glance for 1.5–4.5 s
        pose.glanceTimer = 1.5 + hash01(pose.seed, 200 + pose.glanceCount * 11) * 3.0;
        const dir = hash01(pose.seed, 201 + pose.glanceCount * 11) > 0.5 ? 1 : -1;
        const mag = 0.22 + hash01(pose.seed, 202 + pose.glanceCount * 11) * 0.30;
        pose.glanceTargetYaw = dir * mag;
        pose.glanceTargetPitch = (hash01(pose.seed, 203 + pose.glanceCount * 11) - 0.48) * 0.12;
      } else {
        // Rest neutral for 4.0–12.0 s before next glance
        pose.glanceTimer = 4.0 + hash01(pose.seed, 204 + pose.glanceCount * 11) * 8.0;
        pose.glanceTargetYaw = 0;
        pose.glanceTargetPitch = 0;
      }
    }
  }

  const ease = 1 - Math.exp(-3.4 * dt);
  pose.glanceYaw += (pose.glanceTargetYaw - pose.glanceYaw) * ease;
  pose.glancePitch += (pose.glanceTargetPitch - pose.glancePitch) * ease;
}

/** Attach zero-allocation organic idle pose hooks to any standalone SkeletalRig (e.g. Pedestrian). */
export function attachIdlePose(rig: SkeletalRig, pose: IdlePoseState): void {
  rig.beforePose = () => restoreIdlePose(pose);
  rig.afterPose = () => {
    if (!rig.ready) return;
    ensureIdleBones(rig.group, pose, false);
    applyIdleMicroPose(rig.group, pose);
  };
}

export interface LifeState {
  route: Route;
  /** Current parametric target along route[0]..route[1] (0..1) for small irregular steps. */
  targetT: number;
  speed: number;
  maxSpeed: number;
  pause: number;
  pauseDuration: number;
  /** Deterministic per-character resting yaw offset (±16° to ±50°) breaking rigid curb alignment. */
  restYawOffset: number;
  /** Active dwell heading offset (street-angled vs occasional window/down-block glance). */
  dwellYawOffset: number;
  cycle: number;
  seed: number;
  talking: boolean;
  conversing: boolean;
  time: number;
  sweepPhase: number;
  sweepWeight: number;
  sweepCycle: number;
  broom: BroomRig | null;
  pose: IdlePoseState;
  blockedFor?: number;
}

interface BroomRig {
  group: THREE.Group;
  /** Representative vertices used to keep the lowest bristle exactly on the sidewalk. */
  contacts: THREE.Vector3[];
}

function findBone(root: THREE.Object3D, suffix: string): THREE.Object3D | undefined {
  return root.getObjectByName('Bip01_' + suffix) ?? root.getObjectByName('Bip01 ' + suffix) ?? undefined;
}

function makeBroom(): BroomRig {
  const group = new THREE.Group();
  group.name = 'storefront-wooden-broom';

  const wood = new THREE.MeshStandardMaterial({ color: 0x9a6335, roughness: 0.62 });
  const woodDark = new THREE.MeshStandardMaterial({ color: 0x704522, roughness: 0.7 });
  const straw = new THREE.MeshStandardMaterial({ color: 0xc9a65d, roughness: 0.96, side: THREE.DoubleSide });
  const strawLight = new THREE.MeshStandardMaterial({ color: 0xe0c383, roughness: 0.96 });
  const strawDark = new THREE.MeshStandardMaterial({ color: 0xa98442, roughness: 1 });
  const twine = new THREE.MeshStandardMaterial({ color: 0x6d3025, roughness: 0.95 });

  const contacts: THREE.Vector3[] = [];
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    return m;
  };

  // Flattened corn-husk fan, wider and thinner toward the sweeping edge.
  const profile: Array<[number, number, number]> = [
    [0.00, 0.57, 0.105],
    [0.18, 0.55, 0.115],
    [0.48, 0.43, 0.125],
    [0.78, 0.27, 0.125],
    [1.02, 0.13, 0.105],
    [1.22, 0.085, 0.085],
    [1.34, 0.065, 0.065],
  ];
  const positions: number[] = [];
  const indices: number[] = [];
  const radial = 20;
  for (const [y, w, d] of profile) {
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const p = new THREE.Vector3(Math.cos(a) * w, y, Math.sin(a) * d);
      positions.push(p.x, p.y, p.z);
      contacts.push(p);
    }
  }
  for (let i = 0; i < profile.length - 1; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * radial + j;
      const b = i * radial + ((j + 1) % radial);
      const c = a + radial;
      const d = b + radial;
      indices.push(a, c, b, b, c, d);
    }
  }
  const bottomCenter = positions.length / 3;
  positions.push(0, 0, 0);
  for (let j = 0; j < radial; j++) indices.push(bottomCenter, j, (j + 1) % radial);
  const fan = new THREE.BufferGeometry();
  fan.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  fan.setIndex(indices);
  fan.computeVertexNormals();
  add(fan, straw);

  const widthAt = (y: number): [number, number] => {
    for (let i = 0; i < profile.length - 1; i++) {
      const a = profile[i];
      const b = profile[i + 1];
      if (y <= b[0]) {
        const t = (y - a[0]) / (b[0] - a[0]);
        return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      }
    }
    return [0.065, 0.065];
  };

  // Individual husk fibers following the fan on both faces.
  for (const face of [-1, 1]) {
    for (let j = 0; j < 17; j++) {
      const u = -0.94 + (1.88 * j) / 16;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < profile.length - 1; i++) {
        const [y, w, d] = profile[i];
        pts.push(new THREE.Vector3(u * w, Math.max(0.012, y), face * d * Math.sqrt(1 - u * u) * 1.02));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      add(new THREE.TubeGeometry(curve, 10, 0.012, 4, false), j % 3 === 0 ? strawDark : j % 3 === 1 ? strawLight : straw);
    }
  }

  // Bound neck and two stitched twine bands across the bristles.
  for (const y of [0.43, 0.72, 1.04, 1.11, 1.18, 1.25]) {
    const [w, d] = widthAt(y);
    const pts: THREE.Vector3[] = [];
    for (let j = 0; j < 32; j++) {
      const a = (j / 32) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * (w + 0.012), y, Math.sin(a) * (d + 0.012)));
    }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 32, 0.022, 5, true), twine);
  }

  // Turned wooden handle with decorative collars and a rounded end knob.
  const handleProfile: Array<[number, number]> = [
    [0.00, 1.12],
    [0.075, 1.12],
    [0.085, 1.32],
    [0.105, 1.36],
    [0.105, 1.42],
    [0.065, 1.47],
    [0.060, 1.55],
    [0.052, 2.60],
    [0.048, 3.88],
    [0.060, 3.93],
    [0.060, 3.98],
    [0.043, 4.02],
    [0.043, 4.07],
    [0.070, 4.11],
    [0.074, 4.17],
    [0.052, 4.23],
    [0.00, 4.25],
  ];
  add(new THREE.LatheGeometry(handleProfile.map(([r, y]) => new THREE.Vector2(r, y)), 12), wood);
  add(new THREE.CylinderGeometry(0.087, 0.09, 0.10, 12), woodDark, 0, 1.34, 0);

  // One draw call per material keeps the detailed broom inexpensive to render.
  const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const child of [...group.children]) {
    const mesh = child as THREE.Mesh;
    mesh.updateMatrix();
    const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    geo.applyMatrix4(mesh.matrix);
    for (const key of Object.keys(geo.attributes)) {
      if (key !== 'position' && key !== 'normal') geo.deleteAttribute(key);
    }
    geo.clearGroups();
    const mat = mesh.material as THREE.Material;
    const list = byMaterial.get(mat) ?? [];
    list.push(geo);
    byMaterial.set(mat, list);
    group.remove(mesh);
    mesh.geometry.dispose();
  }
  for (const [mat, geos] of byMaterial) {
    const merged = mergeGeometries(geos, false);
    if (!merged) throw new Error('Unable to merge broom geometry');
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.noBatch = true;
    group.add(mesh);
    for (const geo of geos) geo.dispose();
  }
  return { group, contacts };
}


// ---------------------------------------------------------------------------
// August & Netta Cavalli: a married couple strolling the Square sidewalks together.
// They share one arc-length clock along a storefront-sidewalk route, so they stay
// side-by-side (~2.6 ft apart), turn together, and pause together.
// Route: South Side -> SE corner -> East Side -> NE corner -> North Side (east of
// N. Main), then back the same way, around the NW/SW corners and up the West Side,
// then back. The North Main roadway opening has no raised sidewalk, so the couple
// turns back at its edges instead of stepping down into the street.
// ---------------------------------------------------------------------------
const COUPLE_PATH: ReadonlyArray<Point> = [
  // Outer/curb-half lanes: South z 161.35, East x 154.55, North z -147.25, West x -154.65.
  // Each partner walks 1.22 ft off the centerline, so the curb-side partner stays
  // building-side of the curb lamps/poles and the building-side partner stays >= 3 ft
  // from the inner-lane storefront proprietors.
  [-143, 161.35],
  [143, 161.35],
  [150.3, 159.7],
  [154.55, 153.5],
  [154.55, -137],
  [152.6, -144.0],
  [146.5, -147.25],
  [30.4, -147.25],
  [146.5, -147.25],
  [152.6, -144.0],
  [154.55, -137],
  [154.55, 153.5],
  [150.3, 159.7],
  [143, 161.35],
  [-143, 161.35],
  [-150.3, 159.7],
  [-154.65, 153.5],
  [-154.65, -137],
  [-152.6, -144.0],
  [-146.5, -147.25],
  [-30.4, -147.25],
];
const COUPLE_HALF_GAP = 1.25; // ft across the sidewalk
const COUPLE_STAGGER = 0.65; // ft fore/aft; the pair walks ~2.82 ft apart in a staggered formation
const COUPLE_SPEED = 2.55;

interface CoupleState {
  s: number;
  dir: 1 | -1;
  speed: number;
  pause: number;
  pauseLook: number;
  nextPauseS: number;
  travelled: number;
  pauseCount: number;
  blockedFor: number;
  hardBlocked: boolean;
  augustTalking: boolean;
  nettaTalking: boolean;
  /** Lateral offset of the pair (ft) along the path's left normal, for steering around others. */
  lat: number;
  cum: number[];
  total: number;
}

const coupleCum: number[] = [0];
for (let i = 1; i < COUPLE_PATH.length; i++) {
  const [ax, az] = COUPLE_PATH[i - 1];
  const [bx, bz] = COUPLE_PATH[i];
  coupleCum.push(coupleCum[i - 1] + Math.hypot(bx - ax, bz - az));
}

const couple: CoupleState = {
  // Start on the South Side sidewalk, strolling east.
  s: 200,
  dir: 1,
  speed: 0,
  pause: 2.5,
  pauseLook: 0,
  nextPauseS: 34,
  travelled: 0,
  pauseCount: 0,
  blockedFor: 0,
  hardBlocked: false,
  augustTalking: false,
  nettaTalking: false,
  lat: 0,
  cum: coupleCum,
  total: coupleCum[coupleCum.length - 1],
};

function coupleSample(s: number): { x: number; z: number; tx: number; tz: number } {
  const c = couple.cum;
  const clamped = THREE.MathUtils.clamp(s, 0, couple.total);
  let i = 1;
  while (i < c.length - 1 && c[i] < clamped) i++;
  const [ax, az] = COUPLE_PATH[i - 1];
  const [bx, bz] = COUPLE_PATH[i];
  const len = Math.max(1e-6, c[i] - c[i - 1]);
  const t = (clamped - c[i - 1]) / len;
  return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, tx: (bx - ax) / len, tz: (bz - az) / len };
}

/** Smoothed tangent so the pair swings around corners together instead of snapping. */
function coupleTangent(s: number): Point {
  const a = coupleSample(s - 2.2);
  const b = coupleSample(s + 2.2);
  const tx = a.tx + b.tx;
  const tz = a.tz + b.tz;
  const l = Math.hypot(tx, tz);
  if (l < 1e-4) {
    const m = coupleSample(s);
    return [m.tx, m.tz];
  }
  return [tx / l, tz / l];
}

/**
 * Formation orientation stays continuous through turn-back points, where the path itself
 * reverses. August and Netta therefore keep their respective sides of the sidewalk.
 */
let formationTangent: [number, number] = [1, 0];

function coupleOrientation(s: number): Point {
  // Use separate adjacent samples and align each with the previously established orientation.
  const a = coupleSample(s - 2.2);
  const b = coupleSample(s + 2.2);
  const m = coupleSample(s);
  let tx = 0;
  let tz = 0;
  for (const [x, z, w] of [[a.tx, a.tz, 1], [b.tx, b.tz, 1], [m.tx, m.tz, 0.05]]) {
    const dot = x * formationTangent[0] + z * formationTangent[1];
    const sign = dot < -1e-6 ? -1 : 1;
    tx += x * w * sign;
    tz += z * w * sign;
  }
  const l = Math.hypot(tx, tz);
  if (l < 1e-4) return formationTangent;
  return [tx / l, tz / l];
}

function coupleMemberPosition(s: number, lat: number, side: number): Point {
  const p = coupleSample(s);
  const [tx, tz] = coupleOrientation(s);
  const off = COUPLE_HALF_GAP * side + lat;
  const stagger = COUPLE_STAGGER * side;
  return [p.x - tz * off + tx * stagger, p.z + tx * off + tz * stagger];
}

function coupleWindowYaw(x: number, z: number, seed: number): number {
  const jitter = (hash01(seed, 700 + couple.pauseCount * 5) - 0.5) * 0.4;
  if (hash01(seed, 701 + couple.pauseCount * 5) < 0.3) return Math.atan2(-x, -z) + jitter;
  if (z > 125) return jitter;
  if (z < -115) return Math.PI + jitter;
  if (x < -120) return -Math.PI / 2 + jitter;
  if (x > 120) return Math.PI / 2 + jitter;
  return Math.atan2(-x, -z) + jitter;
}


/**
 * Safe lateral band (world coordinate across the sidewalk) for the Cavalli couple.
 * axis 0 = x (East/West sides), 1 = z (North/South sides). The curb-side partner must
 * stay building-side of the curb lamps/poles; the building-side partner must stay
 * clear of the inner-lane storefront proprietors.
 */
function coupleBand(x: number, z: number): { axis: 0 | 1; lo: number; hi: number } | null {
  if (z > 150 && Math.abs(x) < 146) return { axis: 1, lo: 160.0, hi: 162.9 };      // South Side
  if (z < -140 && x > 28 && x < 150) return { axis: 1, lo: -148.8, hi: -145.8 };   // North Side
  if (x > 150 && z > -140 && z < 156) return { axis: 0, lo: 153.1, hi: 156.1 };     // East Side
  if (x < -150 && z > -140 && z < 156) return { axis: 0, lo: -156.1, hi: -153.1 };  // West Side
  return null; // corners: keep to a modest offset
}

/** True when both partners are at least clear ft from every non-paired agent and the player. */
function coupleSpotClear(s: number, lat: number, agents: readonly AgentPos[], px: number, pz: number, clear: number): boolean {
  for (let m = -1; m <= 1; m += 2) {
    const mx = coupleMemberPosition(s, lat, m)[0];
    const mz = coupleMemberPosition(s, lat, m)[1];
    if (Math.hypot(px - mx, pz - mz) < clear) return false;
    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      if (a.id === 'npc:august_cavalli' || a.id === 'npc:netta_cavalli') continue;
      if (Math.hypot(a.x - mx, a.z - mz) < clear) return false;
    }
  }
  return true;
}

const COUPLE_PERSONAL = 3.8; // ft personal-space radius around each partner

/** Sign (along left normal) pointing toward the street/curb at this point. */
function coupleStreetLatSign(nx: number, nz: number, x: number, z: number): number {
  let sx = 0;
  let sz = 0;
  if (z > 150 && Math.abs(x) < 150) sz = -1;
  else if (z < -140 && Math.abs(x) < 150) sz = 1;
  else if (x > 145) sx = -1;
  else if (x < -145) sx = 1;
  else sz = z > 0 ? -1 : 1;
  const d = sx * nx + sz * nz;
  return d >= 0 ? 1 : -1;
}

/** Desired lateral offset (along left normal) so the pair steers around nearby people as one unit. */
function coupleDesiredLat(agents: readonly AgentPos[], px: number, pz: number): number {
  const p = coupleSample(couple.s);
  const [tx, tz] = coupleOrientation(couple.s);
  const nx = -tz;
  const nz = tx;
  let push = 0;
  const consider = (ax: number, az: number): void => {
    const dx = ax - p.x;
    const dz = az - p.z;
    const along = dx * tx + dz * tz;
    if (Math.abs(along) > 7.5) return;
    const rel = dx * nx + dz * nz - couple.lat; // agent's lateral offset from the pair center
    let dMin = 999;
    for (let m = -1; m <= 1; m += 2) {
      const off = COUPLE_HALF_GAP * m + couple.lat;
      dMin = Math.min(dMin, Math.hypot(ax - (p.x + nx * off), az - (p.z + nz * off)));
    }
    if (dMin >= COUPLE_PERSONAL + 0.6) return;
    const strength = THREE.MathUtils.clamp((COUPLE_PERSONAL + 0.6 - dMin) / (COUPLE_PERSONAL + 0.6), 0, 1);
    const aheadWeight = Math.abs(along) < 5 ? 1 : (7.5 - Math.abs(along)) / 2.5;
    // Steer away from the agent's side; if the agent is nearly centered on the pair, head streetward.
    let dir: number;
    if (Math.abs(rel) < 0.35) dir = coupleStreetLatSign(nx, nz, p.x, p.z);
    else dir = rel > 0 ? -1 : 1;
    push += dir * strength * aheadWeight * 2.2;
  };
  for (let i = 0; i < agents.length; i++) {
    const a = agents[i];
    if (a.id === 'npc:august_cavalli' || a.id === 'npc:netta_cavalli') continue;
    consider(a.x, a.z);
  }
  consider(px, pz);
  let desired = THREE.MathUtils.clamp(push, -2.2, 2.2);
  const band = coupleBand(p.x, p.z);
  if (band) {
    const n = band.axis === 0 ? nx : nz;
    const c = band.axis === 0 ? p.x : p.z;
    if (Math.abs(n) > 0.3) {
      const l1 = (band.lo + COUPLE_HALF_GAP - c) / n;
      const l2 = (band.hi - COUPLE_HALF_GAP - c) / n;
      desired = THREE.MathUtils.clamp(desired, Math.min(l1, l2), Math.max(l1, l2));
    }
  } else {
    desired = THREE.MathUtils.clamp(desired, -1.0, 1.0);
  }
  return desired;
}

function isCouple(id: string): boolean {
  return id === 'august_cavalli' || id === 'netta_cavalli';
}

function placeCoupleMember(npc: BuiltNpc, side: 1 | -1): void {
  const [x, z] = coupleMemberPosition(couple.s, couple.lat, side);
  npc.x = x;
  npc.z = z;
  npc.group.position.x = x;
  npc.group.position.z = z;
}

function enableCouple(npc: BuiltNpc): void {
  const pose = createIdlePoseState('npc:' + npc.spec.id);
  const life: LifeState = {
    route: [COUPLE_PATH[0], COUPLE_PATH[1]],
    targetT: 0,
    speed: 0,
    maxSpeed: COUPLE_SPEED,
    pause: couple.pause,
    pauseDuration: couple.pause,
    restYawOffset: 0,
    dwellYawOffset: 0,
    cycle: 0,
    seed: pose.seed,
    talking: false,
    conversing: false,
    time: pose.time,
    sweepPhase: 0,
    sweepWeight: 0,
    sweepCycle: 0,
    broom: null,
    pose,
  };
  npc.life = life;
  const side: 1 | -1 = npc.spec.id === 'august_cavalli' ? 1 : -1;
  placeCoupleMember(npc, side);
  const [tx, tz] = coupleTangent(couple.s);
  npc.yaw = Math.atan2(tx, tz);
  npc.group.rotation.y = npc.yaw;
  npc.rig.beforePose = () => restoreIdlePose(life.pose);
  npc.rig.afterPose = () => applyNpcPose(npc, life);
}

function updateCouple(
  npc: BuiltNpc,
  dt: number,
  px: number,
  pz: number,
  isTalking: boolean,
  agents: readonly AgentPos[],
  tick: TickRig,
): void {
  const life = npc.life!;
  life.time += dt;
  const isAugust = npc.spec.id === 'august_cavalli';
  if (isAugust) couple.augustTalking = isTalking;
  else couple.nettaTalking = isTalking;
  const held = couple.augustTalking || couple.nettaTalking;

  // Only August advances the shared clock; Netta follows the same sample.
  if (isAugust) {
    if (held) {
      couple.speed = Math.max(0, couple.speed - 9 * dt);
    } else if (couple.pause > 0) {
      couple.pause -= dt;
      couple.speed = Math.max(0, couple.speed - 6 * dt);
    } else {
      couple.speed = Math.min(COUPLE_SPEED, couple.speed + 2.2 * dt);
    }
    let step = couple.speed * dt * couple.dir;
    // Slow through the turn-back points at either end.
    const endDist = couple.dir > 0 ? couple.total - couple.s : couple.s;
    if (endDist < 5) step *= Math.max(0.35, endDist / 5);
    // Personal-space steering: the pair shifts laterally as one unit around nearby people,
    // clamped to the safe outer-lane band of the sidewalk.
    const desiredLat = coupleDesiredLat(agents, px, pz);
    couple.lat += (desiredLat - couple.lat) * Math.min(1, dt * 2.6);

    let blocked = false;
    couple.hardBlocked = false;
    const ns = couple.s + step;
    const probe = coupleSample(ns);
    let crowdedAhead = false;
    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      if (a.id === 'npc:august_cavalli' || a.id === 'npc:netta_cavalli') continue;
      const dA = Math.hypot(a.x - probe.x, a.z - probe.z);
      if (dA < 5.0) {
        const ahead = (a.x - probe.x) * probe.tx * couple.dir + (a.z - probe.z) * probe.tz * couple.dir;
        if (ahead > -0.6) crowdedAhead = true;
      }
    }
    // Ease off briefly near other people, then continue while the spacing pass separates
    // everyone. Stopping indefinitely here used to deadlock against oncoming walkers.
    if (crowdedAhead && !held) {
      couple.blockedFor += dt;
    } else {
      couple.blockedFor = Math.max(0, couple.blockedFor - dt * 2);
    }
    if (crowdedAhead && !held) {
      const factor = couple.blockedFor < 0.7 ? 0.65 : 0.9;
      step *= factor;
    }
    const playerAhead = (px - probe.x) * probe.tx * couple.dir + (pz - probe.z) * probe.tz * couple.dir;
    if (Math.hypot(px - probe.x, pz - probe.z) < 2.2 && playerAhead > 0) {
      blocked = true;
      couple.hardBlocked = true;
    }
    if (blocked && !held) {
      couple.speed = 0;
      step = 0;
    }
    if (!held && couple.pause <= 0) {
      couple.s = THREE.MathUtils.clamp(couple.s + step, 0, couple.total);
      couple.travelled += Math.abs(step);
      if (couple.s >= couple.total - 0.05 && couple.dir > 0) {
        couple.dir = -1;
        couple.pause = 3.5;
        couple.pauseCount++;
        const p = coupleSample(couple.s);
        couple.pauseLook = coupleWindowYaw(p.x, p.z, life.seed);
      } else if (couple.s <= 0.05 && couple.dir < 0) {
        couple.dir = 1;
        couple.pause = 3.5;
        couple.pauseCount++;
        const p = coupleSample(couple.s);
        couple.pauseLook = coupleWindowYaw(p.x, p.z, life.seed);
      } else if (couple.travelled >= couple.nextPauseS - 200 + 0 && couple.travelled > 30) {
        // handled below
      }
    }
    // Never pause within ~4.8 ft of another person: keep strolling to a clear spot first.
    if (!held && couple.pause <= 0 && couple.travelled >= couple.nextPauseS &&
        coupleSpotClear(couple.s, couple.lat, agents, px, pz, 4.8)) {
      couple.pauseCount++;
      couple.pause = 4.0 + hash01(life.seed, 720 + couple.pauseCount * 3) * 4.0;
      couple.nextPauseS = couple.travelled + 30 + hash01(life.seed, 730 + couple.pauseCount * 3) * 22;
      couple.speed = 0;
      const p = coupleSample(couple.s);
      couple.pauseLook = coupleWindowYaw(p.x, p.z, life.seed);
    }
  }

  if (isAugust) {
    const [ox, oz] = coupleOrientation(couple.s);
    formationTangent = [ox, oz];
  }
  const side: 1 | -1 = isAugust ? 1 : -1;
  const prevX = npc.x;
  const prevZ = npc.z;
  placeCoupleMember(npc, side);
  const moved = Math.hypot(npc.x - prevX, npc.z - prevZ);
  npc.vx = dt > 0 ? (npc.x - prevX) / dt : 0;
  npc.vz = dt > 0 ? (npc.z - prevZ) / dt : 0;
  life.speed = moved / Math.max(dt, 1e-4);
  life.pause = couple.pause;

  const currentPath = coupleSample(couple.s);
  const [tx, tz] = coupleTangent(couple.s);
  const travelYaw = Math.hypot(tx, tz) > 0 && (tx * currentPath.tx + tz * currentPath.tz) > 0.5
    ? Math.atan2(tx * couple.dir, tz * couple.dir)
    : Math.atan2(currentPath.tx * couple.dir, currentPath.tz * couple.dir);
  let desiredYaw = travelYaw;
  if (isTalking) {
    if (Math.hypot(px - npc.x, pz - npc.z) > 0.01) desiredYaw = Math.atan2(px - npc.x, pz - npc.z);
  } else if (held) {
    // Partner is talking with the visitor: turn gently toward the visitor too.
    if (Math.hypot(px - npc.x, pz - npc.z) > 0.01 && Math.hypot(px - npc.x, pz - npc.z) < 16) {
      desiredYaw = Math.atan2(px - npc.x, pz - npc.z);
    }
  } else if (couple.pause > 0 || couple.speed < 0.15) {
    // Pause together: look toward the shop windows, with a slight lean toward each other.
    desiredYaw = couple.pauseLook + side * 0.08;
  }
  npc.yaw = turnYaw(npc.yaw, desiredYaw, dt, isTalking ? 5.5 : 3.0, isTalking ? 4.5 : 2.2);
  npc.group.rotation.y = npc.yaw;

  const walking = life.speed > 0.16;
  const walkBlend = THREE.MathUtils.clamp(life.speed / COUPLE_SPEED, 0, 1);
  stepIdlePose(life.pose, dt, walkBlend, isTalking, null);
  tick(npc.rig, dt, walking, npc.x, npc.group.position.y, npc.z, Math.max(0.55, life.speed / 2.8), isTalking, isTalking);
}

export function enableOutdoorLife(npc: BuiltNpc, index: number): void {
  if (isCouple(npc.spec.id)) {
    enableCouple(npc);
    return;
  }
  const route = OUTDOOR_ROUTES[npc.spec.id];
  if (!route) return;
  const pose = createIdlePoseState('npc:' + npc.spec.id);
  const seed = pose.seed;
  const sweeping = npc.spec.id === SWEEPER_ID;

  // Distinct per-character resting angle (±16° to ±50°), alternating direction by hash
  const restSign = hash01(seed, 5) > 0.5 ? 1 : -1;
  const restMag = 0.28 + hash01(seed, 7) * 0.58;
  const restYawOffset = sweeping ? 0 : restSign * restMag;

  // Stagger initial position along the safe storefront segment
  const startT = 0.15 + hash01(seed, 13) * 0.70;
  const startTargetT = startT > 0.5 ? 0.12 + hash01(seed, 19) * 0.28 : 0.60 + hash01(seed, 19) * 0.28;

  // Most storefront proprietors start casually dwelling (3.5–18 s remaining); ~15% start mid-step
  const startMoving = !sweeping && hash01(seed, 29) < 0.15;
  const pause = sweeping
    ? 7 + (index % 3)
    : startMoving
      ? 0
      : 3.5 + hash01(seed, 37) * 14.5;

  const life: LifeState = {
    route,
    targetT: startTargetT,
    speed: 0,
    maxSpeed: sweeping
      ? 0.65
      : npc.spec.id === 'mayor'
        ? 2.05
          : 1.55 + hash01(seed, 41) * 0.52,
    pause,
    pauseDuration: Math.max(pause, 0.1),
    restYawOffset,
    dwellYawOffset: restYawOffset,
    cycle: 0,
    seed,
    talking: false,
    conversing: false,
    time: pose.time,
    sweepPhase: 0.6,
    sweepWeight: 1,
    sweepCycle: 0,
    broom: null,
    pose,
  };
  npc.life = life;
  npc.x = route[0][0] + (route[1][0] - route[0][0]) * startT;
  npc.z = route[0][1] + (route[1][1] - route[0][1]) * startT;
  if (sweeping) {
    npc.yaw = npc.spec.yaw;
    npc.group.rotation.y = npc.yaw;
    life.broom = makeBroom();
    npc.group.add(life.broom.group);
  } else {
    npc.yaw = npc.spec.yaw + restYawOffset;
    npc.group.rotation.y = npc.yaw;
  }
  npc.group.position.x = npc.x;
  npc.group.position.z = npc.z;
  npc.rig.beforePose = () => restoreIdlePose(life.pose);
  npc.rig.afterPose = () => applyNpcPose(npc, life);
}

// Module-level scratch objects so per-frame pose updates do ZERO heap allocations.
const UP = new THREE.Vector3(0, 1, 0);
const _qGroup = new THREE.Quaternion();
const _qWorld = new THREE.Quaternion();
const _qParent = new THREE.Quaternion();
const _qRot = new THREE.Quaternion();
const _vRight = new THREE.Vector3();
const _vForward = new THREE.Vector3();
const _vAxis = new THREE.Vector3();

function restoreIdlePose(pose: IdlePoseState): void {
  const list = pose.savedList;
  for (let i = 0; i < list.length; i++) {
    const bone = list[i];
    const slot = pose.savedSlots.get(bone);
    if (slot) bone.quaternion.copy(slot);
  }
  list.length = 0;
}

function saveBone(pose: IdlePoseState, bone: THREE.Object3D): void {
  const slot = pose.savedSlots.get(bone);
  if (!slot) return;
  if (pose.savedList.indexOf(bone) === -1) {
    slot.copy(bone.quaternion);
    pose.savedList.push(bone);
  }
}

function rotateWorldZeroAlloc(
  pose: IdlePoseState,
  bone: THREE.Object3D,
  axis: THREE.Vector3,
  angle: number,
): void {
  if (Math.abs(angle) < 1e-5) return;
  saveBone(pose, bone);
  bone.updateMatrixWorld(true);
  bone.getWorldQuaternion(_qWorld);
  if (bone.parent) bone.parent.getWorldQuaternion(_qParent);
  else _qParent.identity();
  _vAxis.copy(axis).normalize();
  _qRot.setFromAxisAngle(_vAxis, angle);
  _qWorld.premultiply(_qRot);
  bone.quaternion.copy(_qParent.invert().multiply(_qWorld));
  bone.updateMatrixWorld(true);
}

function ensureIdleBones(root: THREE.Object3D, pose: IdlePoseState, includeBroomBones: boolean): void {
  if (pose.initializedBones) return;
  const baseNames = [
    'Spine1', 'Spine2', 'Neck', 'Head',
    'L_UpperArm', 'L_Forearm',
    'R_UpperArm', 'R_Forearm',
  ];
  for (const name of baseNames) {
    const b = findBone(root, name);
    if (b) {
      pose.bones.set(name, b);
      pose.savedSlots.set(b, new THREE.Quaternion());
    }
  }
  if (includeBroomBones) {
    for (const name of ['L_Hand', 'L_Finger2', 'R_Hand', 'R_Finger2', 'L_Thigh', 'R_Thigh', 'L_Calf', 'R_Calf']) {
      const b = findBone(root, name);
      if (b) {
        pose.bones.set(name, b);
        pose.savedSlots.set(b, new THREE.Quaternion());
      }
    }
    for (const side of ['L', 'R']) {
      for (let f = 1; f <= 4; f++) {
        for (const joint of ['', '1', '2']) {
          const name = side + '_Finger' + f + joint;
          const b = findBone(root, name);
          if (b) {
            pose.bones.set(name, b);
            pose.savedSlots.set(b, new THREE.Quaternion());
          }
        }
      }
    }
  }
  pose.initializedBones = true;
}

/**
 * Apply natural breathing, weight-shift sway, head/neck glances, relaxed arm/posture
 * variation, and conversational micro-gestures without allocating any objects.
 */
function applyIdleMicroPose(group: THREE.Object3D, pose: IdlePoseState): void {
  const idleAmt = Math.max(0, 1 - pose.walkBlend);
  if (idleAmt < 0.01 && Math.abs(pose.glanceYaw) < 1e-4) return;

  group.updateMatrixWorld(true);
  group.getWorldQuaternion(_qGroup);
  _vRight.set(1, 0, 0).applyQuaternion(_qGroup);
  _vForward.set(0, 0, 1).applyQuaternion(_qGroup);

  const spine1 = pose.bones.get('Spine1');
  const spine2 = pose.bones.get('Spine2');
  const neck = pose.bones.get('Neck');
  const head = pose.bones.get('Head');
  const lUpper = pose.bones.get('L_UpperArm');
  const lFore = pose.bones.get('L_Forearm');
  const rUpper = pose.bones.get('R_UpperArm');
  const rFore = pose.bones.get('R_Forearm');

  const t = pose.time;
  const breath = Math.sin(t * pose.breathRate + pose.seed);
  const sway = Math.sin(t * pose.swayRate + pose.seed * 1.7);
  const slowShift = Math.sin(t * 0.21 + pose.seed * 2.3);
  const hs = pose.handSign;

  // 1. Subtle breathing & weight-shift sway on torso
  if (spine1 && idleAmt > 0.01) {
    const leanBias = pose.postureStyle === 3 ? 0.026 * hs : 0;
    const twistBias = pose.postureStyle === 2 ? -0.055 * hs : pose.postureStyle === 1 ? 0.032 * hs : 0;
    rotateWorldZeroAlloc(pose, spine1, _vForward, (sway * 0.022 + leanBias) * idleAmt);
    rotateWorldZeroAlloc(pose, spine1, UP, (twistBias + slowShift * 0.025) * idleAmt);
  }
  if (spine2 && idleAmt > 0.01) {
    rotateWorldZeroAlloc(pose, spine2, _vRight, breath * 0.014 * idleAmt);
  }

  // 2. Conversational turn-taking (gentle speaker emphasis vs listener nod/tilt)
  let convNod = 0;
  let convTilt = 0;
  let convGesture = 0;
  if (pose.converseWeight > 0.02 && idleAmt > 0.05) {
    const turnWave = Math.sin(t * 0.52 + pose.conversePairSeed) * pose.conversePolarity;
    const cw = pose.converseWeight * idleAmt;
    if (turnWave > 0.1) {
      // Speaking phase: occasional small relaxed forearm gesture + slight head emphasis
      const pulse = Math.max(0, Math.sin(t * 1.85 + pose.seed)) * Math.min(1, turnWave * 1.4);
      convGesture = pulse * cw;
      convNod = Math.sin(t * 2.2 + pose.seed) * 0.028 * cw;
    } else {
      // Listening phase: gentle attentive head tilt + occasional subtle nod
      convTilt = 0.042 * hs * cw;
      const nodPulse = Math.max(0, Math.sin(t * 1.15 + pose.seed * 1.3) - 0.55) * 2.2;
      convNod = nodPulse * 0.055 * cw;
    }
  }

  // 3. Natural head & neck glances (split ~35% Neck / ~65% Head when Neck exists)
  const totalYaw = pose.glanceYaw * Math.max(0.25, idleAmt);
  const totalPitch = (pose.glancePitch + convNod) * idleAmt;
  if (neck && head) {
    rotateWorldZeroAlloc(pose, neck, UP, totalYaw * 0.35);
    rotateWorldZeroAlloc(pose, neck, _vRight, totalPitch * 0.35);
    rotateWorldZeroAlloc(pose, head, UP, totalYaw * 0.65);
    rotateWorldZeroAlloc(pose, head, _vRight, totalPitch * 0.65);
    if (Math.abs(convTilt) > 1e-4) rotateWorldZeroAlloc(pose, head, _vForward, convTilt);
  } else if (head) {
    rotateWorldZeroAlloc(pose, head, UP, totalYaw);
    rotateWorldZeroAlloc(pose, head, _vRight, totalPitch);
    if (Math.abs(convTilt) > 1e-4) rotateWorldZeroAlloc(pose, head, _vForward, convTilt);
  }

  // 4. Relaxed arm & posture variation (small outward/forward angles so coats & skirts never clip)
  if (idleAmt > 0.02 && !pose.playerTalking) {
    // Outward clearance around _vForward: +angle lifts L arm outward? Keep tiny symmetric/asymmetric relaxation
    const shift = 0.5 + 0.5 * slowShift;
    let lPitch = 0.04;
    let rPitch = 0.04;
    let lElbow = 0.09;
    let rElbow = 0.09;

    if (pose.postureStyle === 0) {
      // Relaxed asymmetric elbow bend
      lPitch = 0.03 + 0.03 * shift;
      rPitch = 0.06 - 0.02 * shift;
      lElbow = 0.07 + 0.05 * shift;
      rElbow = 0.14 + 0.04 * (1 - shift);
    } else if (pose.postureStyle === 1) {
      // Slightly wider waistcoat/pocket-ready casual stance
      lPitch = 0.05;
      rPitch = 0.08 + 0.03 * shift;
      lElbow = 0.12;
      rElbow = 0.18 + 0.05 * shift;
    } else if (pose.postureStyle === 2) {
      // Observant balanced stance
      lPitch = 0.07 * shift;
      rPitch = 0.04 * (1 - shift);
      lElbow = 0.13 + 0.04 * shift;
      rElbow = 0.08 + 0.03 * shift;
    } else {
      // Casual lean with subtle periodic arm shift
      lPitch = 0.08 * (1 - shift);
      rPitch = 0.05 + 0.04 * shift;
      lElbow = 0.15;
      rElbow = 0.10 + 0.06 * shift;
    }

    // Add gentle conversational hand/forearm lift when speaking to a nearby partner
    if (convGesture > 0.01) {
      if (hs > 0) {
        rPitch += convGesture * 0.14;
        rElbow += convGesture * 0.22;
      } else {
        lPitch += convGesture * 0.14;
        lElbow += convGesture * 0.22;
      }
    }

    // Forward swing around -_vRight lifts upper arm/forearm gently forward (clear of torso/coat)
    if (lUpper) rotateWorldZeroAlloc(pose, lUpper, _vRight, -lPitch * idleAmt);
    if (rUpper) rotateWorldZeroAlloc(pose, rUpper, _vRight, -rPitch * idleAmt);
    if (lFore) rotateWorldZeroAlloc(pose, lFore, _vRight, -lElbow * idleAmt);
    if (rFore) rotateWorldZeroAlloc(pose, rFore, _vRight, -rElbow * idleAmt);
  }
}

function aim(pose: IdlePoseState, bone: THREE.Object3D, child: THREE.Object3D, target: THREE.Vector3): void {
  saveBone(pose, bone);
  bone.updateMatrixWorld(true);
  const p = bone.getWorldPosition(new THREE.Vector3());
  const c = child.getWorldPosition(new THREE.Vector3());
  const from = c.sub(p).normalize();
  const to = target.clone().sub(p).normalize();
  if (from.lengthSq() < 1e-8 || to.lengthSq() < 1e-8) return;
  const delta = new THREE.Quaternion().setFromUnitVectors(from, to);
  const world = bone.getWorldQuaternion(new THREE.Quaternion());
  const parent = bone.parent!.getWorldQuaternion(new THREE.Quaternion());
  bone.quaternion.copy(parent.invert().multiply(delta.multiply(world)));
  bone.updateMatrixWorld(true);
}

/** Analytic two-bone IK; the palm, rather than the wrist, closes around the handle. */
function holdHandle(
  npc: BuiltNpc,
  pose: IdlePoseState,
  side: 'L' | 'R',
  gripLocal: THREE.Vector3,
): void {
  const upper = pose.bones.get(side + '_UpperArm');
  const fore = pose.bones.get(side + '_Forearm');
  const hand = pose.bones.get(side + '_Hand');
  const finger = pose.bones.get(side + '_Finger2');
  if (!upper || !fore || !hand) return;

  const group = npc.group;
  const grip = group.localToWorld(gripLocal.clone());
  const sign = side === 'L' ? 1 : -1;

  const wrist = grip.clone();
  for (let iteration = 0; iteration < 3; iteration++) {
    const s = upper.getWorldPosition(new THREE.Vector3());
    const e = fore.getWorldPosition(new THREE.Vector3());
    const h = hand.getWorldPosition(new THREE.Vector3());
    const l1 = s.distanceTo(e);
    const l2 = e.distanceTo(h);
    const dir = wrist.clone().sub(s);
    const dist = THREE.MathUtils.clamp(dir.length(), Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.005);
    dir.normalize();

    const pole = new THREE.Vector3(sign * 0.85, -0.65, -0.25)
      .applyQuaternion(group.getWorldQuaternion(new THREE.Quaternion()));
    pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    const along = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
    const height = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    const elbow = s.clone().addScaledVector(dir, along).addScaledVector(pole, height);
    aim(pose, upper, fore, elbow);
    aim(pose, fore, hand, s.clone().addScaledVector(dir, dist));

    if (!finger) break;
    const hp = hand.getWorldPosition(new THREE.Vector3());
    const fp = finger.getWorldPosition(new THREE.Vector3());
    const palm = hp.clone().lerp(fp, 0.55);
    const error = grip.clone().sub(palm);
    if (error.length() < 0.008) break;
    wrist.add(error);
  }
}

function applyNpcPose(npc: BuiltNpc, life: LifeState): void {
  if (!npc.rig.ready) return;
  const pose = life.pose;
  ensureIdleBones(npc.group, pose, life.broom !== null);

  if (!life.broom) {
    applyIdleMicroPose(npc.group, pose);
    return;
  }

  // Storefront broom-sweeping IK pose (transferred from Netta Cavalli to the hardware proprietor)
  const group = npc.group;
  group.updateMatrixWorld(true);
  group.getWorldQuaternion(_qGroup);
  _vRight.set(1, 0, 0).applyQuaternion(_qGroup);
  _vForward.set(0, 0, 1).applyQuaternion(_qGroup);
  const head = pose.bones.get('Head');
  const spine = pose.bones.get('Spine1');

  const w = life.sweepWeight;
  const wave = Math.sin(life.sweepPhase);
  const sweep = wave * w;

  if (spine) {
    rotateWorldZeroAlloc(pose, spine, _vRight, 0.10 + 0.16 * w);
    rotateWorldZeroAlloc(pose, spine, UP, sweep * 0.16);
  }
  if (head) rotateWorldZeroAlloc(pose, head, _vRight, 0.16 * w);

  if (life.speed > 0.05) {
    const amount = Math.min(1, life.speed / life.maxSpeed);
    const l = pose.bones.get('L_Thigh');
    const r = pose.bones.get('R_Thigh');
    const step = Math.sin(life.time * 7.5) * 0.16 * amount;
    if (l) rotateWorldZeroAlloc(pose, l, _vForward, step);
    if (r) rotateWorldZeroAlloc(pose, r, _vForward, -step);
  }

  const sweepBottom = new THREE.Vector3(sweep * 0.72, 0, 1.88 - Math.abs(wave) * 0.10 * w);
  const sweepTop = new THREE.Vector3(-0.10 + sweep * 0.16, 4.62, 0.66);
  const restBottom = new THREE.Vector3(-0.62, 0, 1.12);
  const restTop = new THREE.Vector3(-0.30, 4.62, 0.78);
  const bottom = restBottom.lerp(sweepBottom, w);
  const top = restTop.lerp(sweepTop, w);

  const broom = life.broom.group;
  const axis = top.clone().sub(bottom).normalize();

  const xAxis = new THREE.Vector3(1, 0, 0).addScaledVector(axis, -axis.x).normalize();
  const zAxis = new THREE.Vector3().crossVectors(xAxis, axis).normalize();
  const basis = new THREE.Matrix4().makeBasis(xAxis, axis, zAxis);
  broom.quaternion.setFromRotationMatrix(basis);
  broom.position.copy(bottom);

  let minY = Infinity;
  for (const p of life.broom.contacts) {
    const v = p.clone().applyQuaternion(broom.quaternion);
    minY = Math.min(minY, v.y);
  }
  broom.position.y -= minY;
  broom.updateMatrixWorld(true);

  const gripAtHeight = (height: number): THREE.Vector3 => {
    const t = (height - broom.position.y) / axis.y;
    return broom.position.clone().addScaledVector(axis, t);
  };
  const upperGrip = gripAtHeight(3.68);
  const lowerGrip = gripAtHeight(3.20);
  holdHandle(npc, pose, 'L', upperGrip);
  holdHandle(npc, pose, 'R', lowerGrip);

  const worldAxis = axis.clone().applyQuaternion(_qGroup).normalize();
  for (const side of ['L', 'R'] as const) {
    const hand = pose.bones.get(side + '_Hand');
    if (!hand) continue;
    const grip = group.localToWorld((side === 'L' ? upperGrip : lowerGrip).clone());
    for (let f = 1; f <= 4; f++) {
      for (const joint of ['', '1', '2']) {
        const bone = pose.bones.get(side + '_Finger' + f + joint);
        if (!bone) continue;
        const child = bone.children.find((c) => (c as THREE.Bone).isBone);
        if (!child) continue;
        const p = bone.getWorldPosition(new THREE.Vector3());
        const c = child.getWorldPosition(new THREE.Vector3());
        const dir = c.sub(p).normalize();
        const toGrip = grip.clone().sub(p);
        toGrip.addScaledVector(worldAxis, -toGrip.dot(worldAxis));
        const bendAxis = new THREE.Vector3().crossVectors(dir, toGrip);
        if (bendAxis.lengthSq() < 1e-8) continue;
        rotateWorldZeroAlloc(pose, bone, bendAxis.normalize(), joint === '' ? 0.55 : 0.7);
      }
    }
  }
}

export type TickRig = (
  rig: SkeletalRig,
  dt: number,
  walking: boolean,
  x: number,
  y: number,
  z: number,
  walkSpeedFactor?: number,
  forceFull?: boolean,
  talking?: boolean,
) => void;

export function updateOutdoorLife(
  npc: BuiltNpc,
  dt: number,
  px: number,
  pz: number,
  isTalking: boolean,
  agents: readonly AgentPos[],
  tick: TickRig,
): void {
  const life = npc.life!;
  if (dt <= 0) return;
  if (isCouple(npc.spec.id)) {
    updateCouple(npc, dt, px, pz, isTalking, agents, tick);
    return;
  }
  life.time += dt;
  const sweeping = life.broom !== null;

  if (life.talking && !isTalking) {
    // Settle naturally after dialogue ends before considering any movement.
    life.pause = Math.max(life.pause, sweeping ? 1.5 : 3.0 + hash01(life.seed, 500 + life.cycle) * 4.0);
    life.pauseDuration = life.pause;
  }
  life.talking = isTalking;

  const [ax, az] = life.route[0];
  const [bx, bz] = life.route[1];
  const targetX = ax + (bx - ax) * life.targetT;
  const targetZ = az + (bz - az) * life.targetT;
  const dx = targetX - npc.x;
  const dz = targetZ - npc.z;
  const d = Math.hypot(dx, dz);
  const dirX = d > 1e-6 ? dx / d : 0;
  const dirZ = d > 1e-6 ? dz / d : 0;

  let desired = 0;
  let desiredYaw = npc.yaw;
  let partner: ConversationPartner | null = null;

  if (isTalking) {
    if (Math.hypot(px - npc.x, pz - npc.z) > 0.01) desiredYaw = Math.atan2(px - npc.x, pz - npc.z);
  } else if (life.pause > 0) {
    life.pause -= dt;
    if (sweeping) {
      desiredYaw = npc.spec.yaw;
    } else {
      // Check for a nearby idle neighbor on the same sidewalk/lawn for conversational posture
      partner = findConversationPartner('npc:' + npc.spec.id, npc.x, npc.group.position.y, npc.z, agents);
      if (partner) {
        const toPartner = Math.atan2(partner.x - npc.x, partner.z - npc.z);
        // Slight relaxed angle (±6°) so conversational pairs feel natural, not nose-to-nose
        desiredYaw = toPartner + partner.polarity * 0.11;
      } else {
        // Distinct resting orientation angled toward street, doorway, or shop window
        desiredYaw = npc.spec.yaw + life.dwellYawOffset;
      }
    }
  } else {
    const heading = Math.atan2(dirX, dirZ);
    desiredYaw = sweeping ? npc.spec.yaw : heading;
    const facing = sweeping ? 1 : Math.abs(angleDiff(npc.yaw, heading));
    const align = sweeping ? 1 : THREE.MathUtils.clamp(1 - (facing - 0.25) / 0.90, 0, 1);
    desired = life.maxSpeed * align;
    // Ease gently into the repositioning stop
    desired = Math.min(desired, Math.max(0.24, Math.sqrt(2 * 2.8 * d)));

    let yieldFactor = 1;
    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      if (a.id === 'npc:' + npc.spec.id) continue;
      const ox = a.x - npc.x;
      const oz = a.z - npc.z;
      const dist = Math.hypot(ox, oz);
      if (dist > 4.2 || dist < 1e-5) continue;
      const ahead = ox * dirX + oz * dirZ;
      const lateral = Math.abs(ox * -dirZ + oz * dirX);
      if (ahead > 0 && lateral < 1.65) {
        yieldFactor = Math.min(yieldFactor, THREE.MathUtils.clamp((dist - 1.9) / 1.7, 0.55, 1));
      }
    }
    const pdx = px - npc.x;
    const pdz = pz - npc.z;
    const pd = Math.hypot(pdx, pdz);
    if (pd > 0.001 && pd < 3.2) {
      const ahead = pdx * dirX + pdz * dirZ;
      const lateral = Math.abs(pdx * -dirZ + pdz * dirX);
      if (ahead > 0 && lateral < 1.6) {
        yieldFactor = Math.min(yieldFactor, THREE.MathUtils.clamp((pd - 1.8) / 1.2, 0, 1));
      }
    }
    desired *= yieldFactor;
  }

  life.conversing = partner !== null;

  const rate = desired > life.speed ? 2.6 : isTalking ? 12 : 6.5;
  if (life.speed < desired) life.speed = Math.min(desired, life.speed + rate * dt);
  else life.speed = Math.max(desired, life.speed - rate * dt);

  let moved = 0;
  if (life.speed > 0 && d > 0) {
    const step = Math.min(d, life.speed * dt);
    let nx = npc.x + dirX * step;
    let nz = npc.z + dirZ * step;

    // Project onto the assigned safe storefront segment
    const rx = bx - ax;
    const rz = bz - az;
    const len2 = rx * rx + rz * rz;
    const t = len2 > 0 ? THREE.MathUtils.clamp(((nx - ax) * rx + (nz - az) * rz) / len2, 0, 1) : 0;
    nx = ax + rx * t;
    nz = az + rz * t;

    let allowed = !hitsCourthouseStairs(nx, nz, 1.25);
    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      if (a.id === 'npc:' + npc.spec.id) continue;
      // Displayed characters are separated by the shared spacing pass; underlying
      // proprietor routes remain free to move instead of waiting indefinitely.
    }
    const pb = Math.hypot(px - npc.x, pz - npc.z);
    const pa = Math.hypot(px - nx, pz - nz);
    if (pa < 1.4 && pa < pb) allowed = false;

    if (allowed) {
      moved = Math.hypot(nx - npc.x, nz - npc.z);
      npc.x = nx;
      npc.z = nz;
      npc.vx = (dirX * moved) / dt;
      npc.vz = (dirZ * moved) / dt;
    } else {
      life.speed = 0;
      npc.vx = 0;
      npc.vz = 0;
    }
  } else {
    npc.vx = 0;
    npc.vz = 0;
  }

  // If the visitor blocks a proprietor for too long, choose the other end of the route.
  if (!isTalking && life.pause <= 0 && desired < 0.08 && d >= 0.08) {
    life.blockedFor = (life.blockedFor ?? 0) + dt;
  } else {
    life.blockedFor = 0;
  }
  if (!isTalking && (life.blockedFor ?? 0) > 1.8) {
    life.blockedFor = 0;
    const rx = bx - ax;
    const rz = bz - az;
    const len2 = rx * rx + rz * rz;
    const t = len2 > 0 ? THREE.MathUtils.clamp(((npc.x - ax) * rx + (npc.z - az) * rz) / len2, 0, 1) : 0;
    life.targetT = t > 0.5 ? 0 : 1;
    life.speed = 0;
  }

  // Reached irregular repositioning point -> enter long organic dwell (8–20 s)
  if (!isTalking && life.pause <= 0 && Math.hypot(targetX - npc.x, targetZ - npc.z) < 0.08) {
    life.cycle++;
    life.speed = 0;
    npc.vx = 0;
    npc.vz = 0;

    // Pick next irregular target along [0, 1] at least 0.42 away in parametric space
    const curT = life.targetT;
    let nextT = hash01(life.seed, 300 + life.cycle * 13);
    if (Math.abs(nextT - curT) < 0.42) {
      nextT = curT > 0.5 ? 0.05 + hash01(life.seed, 301 + life.cycle * 13) * 0.35 : 0.60 + hash01(life.seed, 301 + life.cycle * 13) * 0.35;
    }
    life.targetT = nextT;

    if (sweeping) {
      life.pause = 8.0 + hash01(life.seed, 302 + life.cycle * 13) * 4.5;
    } else {
      // Long, randomized dwell (8–20 s) so proprietors feel naturally settled
      life.pause = 8.0 + hash01(life.seed, 302 + life.cycle * 13) * 12.0;
      // 70% street/landmark angled stance, 30% casual glance toward shop window or down block
      const modeRoll = hash01(life.seed, 303 + life.cycle * 13);
      if (modeRoll < 0.30) {
        const dir = hash01(life.seed, 304 + life.cycle * 13) > 0.5 ? 1 : -1;
        life.dwellYawOffset = dir * (0.85 + hash01(life.seed, 305 + life.cycle * 13) * 0.55);
      } else {
        const jitter = (hash01(life.seed, 306 + life.cycle * 13) - 0.5) * 0.24;
        life.dwellYawOffset = life.restYawOffset + jitter;
      }
    }
    life.pauseDuration = life.pause;
  }

  npc.yaw = turnYaw(npc.yaw, desiredYaw, dt, isTalking ? 5.5 : 3.2, isTalking ? 4.5 : 2.35);
  npc.group.position.x = npc.x;
  npc.group.position.z = npc.z;
  npc.group.rotation.y = npc.yaw;

  if (sweeping) {
    life.sweepCycle += dt;
    const rest = life.sweepCycle % 12 > 10.2;
    const wantSweep = isTalking || rest || life.speed > 0.12 ? (isTalking ? 0 : rest ? 0.15 : 0.65) : 1;
    life.sweepWeight += (wantSweep - life.sweepWeight) * (1 - Math.exp(-(isTalking ? 5 : 3) * dt));
    life.sweepPhase += dt * 2.65 * life.sweepWeight;
  }

  const walkBlend = sweeping ? 0 : THREE.MathUtils.clamp(life.speed / Math.max(0.2, life.maxSpeed), 0, 1);
  stepIdlePose(life.pose, dt, walkBlend, isTalking, partner);

  const walking = !sweeping && moved > 0 && life.speed > 0.16;
  tick(
    npc.rig,
    dt,
    walking,
    npc.x,
    npc.group.position.y,
    npc.z,
    Math.max(0.55, life.speed / 2.8),
    isTalking || sweeping,
    isTalking && !sweeping,
  );
}
