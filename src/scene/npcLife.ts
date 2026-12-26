import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hitsCourthouseStairs } from '../data/courthouseStairs';
import type { AgentPos, BuiltNpc, SkeletalRig } from './people';

type Point = readonly [number, number];
type Route = readonly [Point, Point];

/**
 * Disjoint local routes for outdoor dialogue NPCs. Enabled only by the outdoor World,
 * so interior characters (including the daytime Sheriff) remain at their posts.
 */
export const OUTDOOR_ROUTES: Readonly<Record<string, Route>> = {
  sheriff: [[-33, 84.8], [-27, 84.8]],
  mayor: [[-2.5, -56.5], [2.5, -56.5]],
  saddler: [[-84.5, 164.2], [-79.5, 164.2]],
  roy_c_martin: [[-2, 56], [2, 56]],
  usher: [[192, 165.3], [197, 165.3]],
  miner: [[-158, -66], [-158, -62]],
  newsboy: [[31.5, 164.3], [36, 164.3]],
  sodajerk: [[170, -169.6], [176, -169.6]],
  librarian: [[63.5, 164.3], [68.5, 164.3]],
  doctor: [[31.5, -149.8], [36.5, -149.8]],
  rea: [[-38.7, -150], [-33.7, -150]],
  jsmithmoore: [[158.2, -72.5], [158.2, -67.5]],
  ward: [[50, 164.3], [55, 164.3]],
  hart: [[-158.4, 59.5], [-158.4, 64.5]],
  walker: [[40, 164.3], [45, 164.3]],
  campbell: [[157.5, 139], [157.5, 144]],
  webster: [[-158.6, -131], [-158.6, -126]],
  birger: [[-46, 163.5], [-41, 163.5]],
  august_cavalli: [[27.5, 302.5], [27.5, 306.8]],
  netta_cavalli: [[27.8, 311.5], [27.8, 312.7]],
  vise: [[43.5, -149.8], [48.5, -149.8]],
  seeber: [[59.5, -149.8], [64.5, -149.8]],
  browning: [[-158, -58], [-158, -54.5]],
  woolworth_shopper: [[-158, -92.5], [-158, -87.5]],
  capitol_moviegoer: [[176, 165.8], [180, 165.8]],
  lawn_farmer: [[47.5, 84.8], [52.5, 84.8]],
  benton_mother: [[-158, -106.5], [-158, -101.5]],
};

/** Direction away from the nearest storefront, used by passing pedestrians. */
export function npcStreetDirection(npc: BuiltNpc): Point {
  const id = npc.spec.id;
  if (id === 'lawn_farmer' || id === 'sheriff') return [0, 1];
  const sx = Math.sin(npc.spec.yaw);
  const sz = Math.cos(npc.spec.yaw);
  return Math.abs(sx) > Math.abs(sz) ? [Math.sign(sx), 0] : [0, Math.sign(sz)];
}

export interface LifeState {
  route: Route;
  target: 0 | 1;
  speed: number;
  maxSpeed: number;
  pause: number;
  pauseDuration: number;
  cycle: number;
  seed: number;
  talking: boolean;
  time: number;
  look: number;
  sweepPhase: number;
  sweepWeight: number;
  sweepCycle: number;
  broom: BroomRig | null;
  bones: Map<string, THREE.Object3D>;
  saved: Map<THREE.Object3D, THREE.Quaternion>;
  initializedBones: boolean;
}

interface BroomRig {
  group: THREE.Group;
  /** Representative vertices used to keep the lowest bristle exactly on the sidewalk. */
  contacts: THREE.Vector3[];
}

function angleDiff(a: number, b: number): number {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function turn(current: number, target: number, dt: number, rate: number): number {
  const d = angleDiff(current, target);
  const step = d * (1 - Math.exp(-rate * dt));
  const limit = 3.6 * dt;
  return current + Math.max(-limit, Math.min(limit, step));
}

function findBone(root: THREE.Object3D, suffix: string): THREE.Object3D | undefined {
  return root.getObjectByName('Bip01_' + suffix) ?? root.getObjectByName('Bip01 ' + suffix) ?? undefined;
}

function makeBroom(): BroomRig {
  const group = new THREE.Group();
  group.name = 'netta-cavalli-wooden-broom';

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

export function enableOutdoorLife(npc: BuiltNpc, index: number): void {
  const route = OUTDOOR_ROUTES[npc.spec.id];
  if (!route) return;
  const seed = (index * 2.399963) % (Math.PI * 2);
  const sweeping = npc.spec.id === 'netta_cavalli';
  const pause = sweeping ? 7 + (index % 3) : 0.35 + (index % 5) * 0.28;
  const life: LifeState = {
    route,
    target: index % 2 === 0 ? 1 : 0,
    speed: 0,
    maxSpeed: sweeping ? 0.65 : npc.spec.id === 'mayor' ? 2.15 : npc.spec.id === 'august_cavalli' ? 1.55 : 1.65 + (index % 4) * 0.13,
    pause,
    pauseDuration: pause,
    cycle: 0,
    seed,
    talking: false,
    time: 0,
    look: 0,
    sweepPhase: 0.6,
    sweepWeight: 1,
    sweepCycle: 0,
    broom: null,
    bones: new Map(),
    saved: new Map(),
    initializedBones: false,
  };
  npc.life = life;
  npc.x = (route[0][0] + route[1][0]) / 2;
  npc.z = (route[0][1] + route[1][1]) / 2;
  if (sweeping) {
    npc.yaw = -Math.PI / 2;
    npc.group.rotation.y = npc.yaw;
    life.broom = makeBroom();
    npc.group.add(life.broom.group);
  }
  npc.group.position.x = npc.x;
  npc.group.position.z = npc.z;
  npc.rig.beforePose = () => restorePose(life);
  npc.rig.afterPose = () => applyPose(npc, life);
}

function restorePose(life: LifeState): void {
  for (const [bone, q] of life.saved) bone.quaternion.copy(q);
  life.saved.clear();
}

function save(life: LifeState, bone: THREE.Object3D): void {
  if (!life.saved.has(bone)) life.saved.set(bone, bone.quaternion.clone());
}

const UP = new THREE.Vector3(0, 1, 0);

function rotateWorld(life: LifeState, bone: THREE.Object3D, axis: THREE.Vector3, angle: number): void {
  if (Math.abs(angle) < 1e-6) return;
  save(life, bone);
  bone.updateMatrixWorld(true);
  const world = bone.getWorldQuaternion(new THREE.Quaternion());
  const parent = bone.parent ? bone.parent.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion();
  world.premultiply(new THREE.Quaternion().setFromAxisAngle(axis.clone().normalize(), angle));
  bone.quaternion.copy(parent.invert().multiply(world));
  bone.updateMatrixWorld(true);
}

function aim(life: LifeState, bone: THREE.Object3D, child: THREE.Object3D, target: THREE.Vector3): void {
  save(life, bone);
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
  life: LifeState,
  side: 'L' | 'R',
  gripLocal: THREE.Vector3,
): void {
  const upper = life.bones.get(side + '_UpperArm');
  const fore = life.bones.get(side + '_Forearm');
  const hand = life.bones.get(side + '_Hand');
  const finger = life.bones.get(side + '_Finger2');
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
    aim(life, upper, fore, elbow);
    aim(life, fore, hand, s.clone().addScaledVector(dir, dist));

    if (!finger) break;
    const hp = hand.getWorldPosition(new THREE.Vector3());
    const fp = finger.getWorldPosition(new THREE.Vector3());
    const palm = hp.clone().lerp(fp, 0.55);
    const error = grip.clone().sub(palm);
    if (error.length() < 0.008) break;
    wrist.add(error);
  }
}

function applyPose(npc: BuiltNpc, life: LifeState): void {
  if (!npc.rig.ready) return;
  if (!life.initializedBones) {
    for (const name of [
      'Spine1', 'Spine2', 'Head',
      'L_UpperArm', 'L_Forearm', 'L_Hand', 'L_Finger2',
      'R_UpperArm', 'R_Forearm', 'R_Hand', 'R_Finger2',
      'L_Thigh', 'R_Thigh', 'L_Calf', 'R_Calf',
    ]) {
      const b = findBone(npc.group, name);
      if (b) life.bones.set(name, b);
    }
    for (const side of ['L', 'R']) {
      for (let f = 1; f <= 4; f++) {
        for (const joint of ['', '1', '2']) {
          const name = side + '_Finger' + f + joint;
          const b = findBone(npc.group, name);
          if (b) life.bones.set(name, b);
        }
      }
    }
    life.initializedBones = true;
  }

  const group = npc.group;
  group.updateMatrixWorld(true);
  const q = group.getWorldQuaternion(new THREE.Quaternion());
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
  const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
  const head = life.bones.get('Head');
  const spine = life.bones.get('Spine1');

  if (!life.broom) {
    if (head) rotateWorld(life, head, UP, life.look);
    if (spine) {
      const walking = Math.min(1, life.speed / Math.max(0.1, life.maxSpeed));
      rotateWorld(life, spine, forward, Math.sin(life.time * 1.35 + life.seed) * 0.012 * (1 - walking));
    }
    return;
  }

  const w = life.sweepWeight;
  const wave = Math.sin(life.sweepPhase);
  const sweep = wave * w;

  if (spine) {
    // Lean gently into the work, twisting with each stroke.
    rotateWorld(life, spine, right, 0.10 + 0.16 * w);
    rotateWorld(life, spine, UP, sweep * 0.16);
  }
  if (head) rotateWorld(life, head, right, 0.16 * w);

  // Sidestepping: small alternating leg motion while retaining the broom in both hands.
  if (life.speed > 0.05) {
    const amount = Math.min(1, life.speed / life.maxSpeed);
    const l = life.bones.get('L_Thigh');
    const r = life.bones.get('R_Thigh');
    const step = Math.sin(life.time * 7.5) * 0.16 * amount;
    if (l) rotateWorld(life, l, forward, step);
    if (r) rotateWorld(life, r, forward, -step);
  }

  // Sweeping pose: handle slopes forward from the upper hand to bristles well clear of the skirt.
  // Conversation pose: upright broom resting in front, slightly to her right.
  const sweepBottom = new THREE.Vector3(sweep * 0.72, 0, 1.88 - Math.abs(wave) * 0.10 * w);
  const sweepTop = new THREE.Vector3(-0.10 + sweep * 0.16, 4.62, 0.66);
  const restBottom = new THREE.Vector3(-0.62, 0, 1.12);
  const restTop = new THREE.Vector3(-0.30, 4.62, 0.78);
  const bottom = restBottom.lerp(sweepBottom, w);
  const top = restTop.lerp(sweepTop, w);

  const broom = life.broom.group;
  const axis = top.clone().sub(bottom).normalize();

  // Keep the wide face of the bristles across the direction of travel.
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

  // Grips are placed along the handle at reachable heights.
  const gripAtHeight = (height: number): THREE.Vector3 => {
    const t = (height - broom.position.y) / axis.y;
    return broom.position.clone().addScaledVector(axis, t);
  };
  const upperGrip = gripAtHeight(3.68);
  const lowerGrip = gripAtHeight(3.20);
  holdHandle(npc, life, 'L', upperGrip);
  holdHandle(npc, life, 'R', lowerGrip);

  // Close the fingers around the wooden handle.
  const worldAxis = axis.clone().applyQuaternion(q).normalize();
  for (const side of ['L', 'R'] as const) {
    const hand = life.bones.get(side + '_Hand');
    if (!hand) continue;
    const grip = group.localToWorld((side === 'L' ? upperGrip : lowerGrip).clone());
    for (let f = 1; f <= 4; f++) {
      for (const joint of ['', '1', '2']) {
        const bone = life.bones.get(side + '_Finger' + f + joint);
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
        rotateWorld(life, bone, bendAxis.normalize(), joint === '' ? 0.55 : 0.7);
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
  life.time += dt;
  const sweeping = life.broom !== null;

  if (life.talking && !isTalking) {
    // A brief settled moment before turning back and resuming the same route.
    life.pause = Math.max(life.pause, sweeping ? 0.8 : 0.55);
    life.pauseDuration = life.pause;
  }
  life.talking = isTalking;

  const [ax, az] = life.route[0];
  const [bx, bz] = life.route[1];
  const target = life.route[life.target];
  const dx = target[0] - npc.x;
  const dz = target[1] - npc.z;
  const d = Math.hypot(dx, dz);
  const dirX = d > 1e-6 ? dx / d : 0;
  const dirZ = d > 1e-6 ? dz / d : 0;

  let desired = 0;
  let desiredYaw = npc.yaw;
  let desiredLook = 0;

  if (isTalking) {
    if (Math.hypot(px - npc.x, pz - npc.z) > 0.01) desiredYaw = Math.atan2(px - npc.x, pz - npc.z);
  } else if (life.pause > 0) {
    life.pause -= dt;
    if (sweeping) {
      desiredYaw = -Math.PI / 2;
    } else {
      // Rest facing outward toward the square, glancing gently to either side.
      desiredYaw = npc.spec.yaw;
      const elapsed = life.pauseDuration - life.pause;
      const u = THREE.MathUtils.clamp(elapsed / Math.max(0.1, life.pauseDuration), 0, 1);
      const direction = life.cycle % 2 === 0 ? 1 : -1;
      desiredLook = Math.sin(u * Math.PI * 2) * Math.sin(u * Math.PI) * 0.48 * direction;
    }
  } else {
    const heading = Math.atan2(dirX, dirZ);
    desiredYaw = sweeping ? -Math.PI / 2 : heading;
    const facing = sweeping ? 1 : Math.abs(angleDiff(npc.yaw, heading));
    const align = sweeping ? 1 : THREE.MathUtils.clamp(1 - (facing - 0.25) / 0.85, 0, 1);
    desired = life.maxSpeed * align;
    // Ease into the endpoint.
    desired = Math.min(desired, Math.max(0.28, Math.sqrt(2 * 3.2 * d)));

    let yieldFactor = 1;
    for (const a of agents) {
      if (a.id === 'npc:' + npc.spec.id) continue;
      const ox = a.x - npc.x;
      const oz = a.z - npc.z;
      const dist = Math.hypot(ox, oz);
      if (dist > 4.2 || dist < 1e-5) continue;
      const ahead = ox * dirX + oz * dirZ;
      const lateral = Math.abs(ox * -dirZ + oz * dirX);
      if (ahead > 0 && lateral < 1.65) {
        yieldFactor = Math.min(yieldFactor, THREE.MathUtils.clamp((dist - 1.9) / 1.7, 0, 1));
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

  const rate = desired > life.speed ? 3.0 : isTalking ? 12 : 7.0;
  if (life.speed < desired) life.speed = Math.min(desired, life.speed + rate * dt);
  else life.speed = Math.max(desired, life.speed - rate * dt);

  let moved = 0;
  if (life.speed > 0 && d > 0) {
    const step = Math.min(d, life.speed * dt);
    let nx = npc.x + dirX * step;
    let nz = npc.z + dirZ * step;

    // Project onto the assigned segment; no avoidance maneuver can leave this safe route.
    const rx = bx - ax;
    const rz = bz - az;
    const len2 = rx * rx + rz * rz;
    const t = len2 > 0 ? THREE.MathUtils.clamp(((nx - ax) * rx + (nz - az) * rz) / len2, 0, 1) : 0;
    nx = ax + rx * t;
    nz = az + rz * t;

    let allowed = !hitsCourthouseStairs(nx, nz, 1.25);
    for (const a of agents) {
      if (!allowed) break;
      if (a.id === 'npc:' + npc.spec.id) continue;
      const before = Math.hypot(a.x - npc.x, a.z - npc.z);
      const after = Math.hypot(a.x - nx, a.z - nz);
      if (after < 1.55 && after < before) allowed = false;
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

  if (!isTalking && life.pause <= 0 && Math.hypot(target[0] - npc.x, target[1] - npc.z) < 0.06) {
    life.target = life.target === 0 ? 1 : 0;
    life.cycle++;
    life.speed = 0;
    npc.vx = 0;
    npc.vz = 0;
    life.pause = sweeping
      ? 7.5 + 1.5 * Math.sin(life.cycle * 1.7 + life.seed)
      : 1.8 + 1.5 * (0.5 + 0.5 * Math.sin(life.cycle * 2.1 + life.seed));
    life.pauseDuration = life.pause;
  }

  npc.yaw = turn(npc.yaw, desiredYaw, dt, isTalking ? 5.5 : 4.2);
  npc.group.position.x = npc.x;
  npc.group.position.z = npc.z;
  npc.group.rotation.y = npc.yaw;
  life.look += (desiredLook - life.look) * (1 - Math.exp(-4 * dt));

  if (sweeping) {
    life.sweepCycle += dt;
    // Mostly sweeping, with a short rest every cycle.
    const rest = life.sweepCycle % 12 > 10.2;
    const wantSweep = isTalking || rest || life.speed > 0.12 ? (isTalking ? 0 : rest ? 0.15 : 0.65) : 1;
    life.sweepWeight += (wantSweep - life.sweepWeight) * (1 - Math.exp(-(isTalking ? 5 : 3) * dt));
    life.sweepPhase += dt * 2.65 * life.sweepWeight;
  }

  const walking = !sweeping && moved > 0 && life.speed > 0.18;
  tick(
    npc.rig,
    dt,
    walking,
    npc.x,
    npc.group.position.y,
    npc.z,
    Math.max(0.55, life.speed / 2.7),
    isTalking || sweeping,
    isTalking && !sweeping,
  );
}
