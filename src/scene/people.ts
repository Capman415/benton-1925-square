import * as THREE from 'three';
import type { HatStyle, NpcSpec } from '../data/npcs';
import type { TimeOfDay } from './atmosphere';

export interface ArticulatedRig {
  group: THREE.Group;
  bodyRoot: THREE.Group;
  hipL: THREE.Group;
  hipR: THREE.Group;
  shoulderL: THREE.Group;
  shoulderR: THREE.Group;
  head: THREE.Group;
}

export interface BuiltNpc {
  spec: NpcSpec;
  rig: ArticulatedRig;
  group: THREE.Group;
  label: THREE.Sprite;
  x: number;
  z: number;
  yaw: number;
  patrolIdx: number;
  pauseTimer: number;
  walkPhase: number;
}

export type CrowdSchedule = 'both' | 'day' | 'evening';

export interface Pedestrian {
  rig: ArticulatedRig;
  schedule: CrowdSchedule;
  path: ReadonlyArray<readonly [number, number]>;
  y: number;
  segIdx: number;
  speed: number;
  pauseTimer: number;
  walkPhase: number;
  x: number;
  z: number;
  yaw: number;
}

export interface CrowdSystem {
  group: THREE.Group;
  pedestrians: Pedestrian[];
}

interface RigAppearance {
  coat: number;
  pants?: number;
  vest?: number;
  hat: HatStyle;
  hatColor?: number;
  dress: boolean;
  apron?: 'leather' | 'white';
  badge?: boolean;
  paperBag?: boolean;
  hairColor?: number;
  mustache?: boolean;
  goldTrim?: boolean;
  skinColor?: number;
}

function labelSprite(name: string, role: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  ctx.fillStyle = 'rgba(28, 24, 18, 0.86)';
  ctx.fillRect(8, 8, 496, 112);
  ctx.strokeStyle = '#d4b36a';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = '#f3e2b0';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, 256, 54);
  ctx.fillStyle = '#d8ccb2';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(role, 256, 92);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }),
  );
  sprite.scale.set(6.8, 1.7, 1);
  sprite.position.y = 7.4;
  return sprite;
}

function buildArticulatedRig(app: RigAppearance): ArticulatedRig {
  const group = new THREE.Group();
  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  const skinMat = new THREE.MeshStandardMaterial({
    color: app.skinColor ?? 0xdcb494,
    roughness: 0.78,
  });
  const coatMat = new THREE.MeshStandardMaterial({ color: app.coat, roughness: 0.82 });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: app.pants ?? 0x26262a,
    roughness: 0.86,
  });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1b1612, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf0ece2, roughness: 0.85 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x2a1a1c, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({
    color: app.hairColor ?? 0x3b2c20,
    roughness: 0.9,
  });

  // ---- Legs / Hips ----
  const makeLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.34, 2.65, 0);

    if (app.dress) {
      // Lower calf & stocking visible beneath 1920s calf-length skirt
      const calf = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.12, 1.4, 8),
        new THREE.MeshStandardMaterial({ color: 0xccb49c, roughness: 0.85 }),
      );
      calf.position.y = -1.78;
      calf.castShadow = true;
      hip.add(calf);
    } else {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.19, 2.38, 8),
        pantsMat,
      );
      leg.position.y = -1.19;
      leg.castShadow = true;
      hip.add(leg);
    }

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.64), shoeMat);
    shoe.position.set(0, -2.52, 0.14);
    shoe.castShadow = true;
    hip.add(shoe);

    bodyRoot.add(hip);
    return hip;
  };

  const hipL = makeLeg(-1);
  const hipR = makeLeg(1);

  // ---- Torso / Coat / Dress ----
  if (app.dress) {
    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.88, 1.95, 12),
      coatMat,
    );
    skirt.position.y = 2.05;
    skirt.castShadow = true;
    bodyRoot.add(skirt);

    const bodice = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.56, 1.55, 10),
      coatMat,
    );
    bodice.position.y = 3.78;
    bodice.castShadow = true;
    bodyRoot.add(bodice);

    // Period belt / dropped waist sash
    const sash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.59, 0.59, 0.2, 12),
      new THREE.MeshStandardMaterial({ color: 0x2a221c, roughness: 0.75 }),
    );
    sash.position.y = 2.95;
    bodyRoot.add(sash);
  } else {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.88, 0.76), coatMat);
    torso.position.y = 3.62;
    torso.castShadow = true;
    bodyRoot.add(torso);

    // Coat tails slightly below waist
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.48, 0.74), coatMat);
    tail.position.y = 2.66;
    bodyRoot.add(tail);

    // Vest or white shirt V & necktie on front (+Z is forward!)
    if (app.vest !== undefined) {
      const vest = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 1.35, 0.1),
        new THREE.MeshStandardMaterial({ color: app.vest, roughness: 0.82 }),
      );
      vest.position.set(0, 3.65, 0.36);
      bodyRoot.add(vest);
    }
    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.65, 0.12), shirtMat);
    shirtV.position.set(0, 4.18, 0.37);
    bodyRoot.add(shirtV);

    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.14), tieMat);
    tie.position.set(0, 4.06, 0.38);
    bodyRoot.add(tie);

    // Apron (leather for saddler, crisp white for soda jerk)
    if (app.apron) {
      const apronMat = new THREE.MeshStandardMaterial({
        color: app.apron === 'leather' ? 0x5c361c : 0xf7f5ee,
        roughness: app.apron === 'leather' ? 0.72 : 0.88,
      });
      const apron = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.15, 0.12), apronMat);
      apron.position.set(0, 3.05, 0.4);
      bodyRoot.add(apron);
    }

    // Sheriff brass star badge
    if (app.badge) {
      const badge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.05, 6),
        new THREE.MeshStandardMaterial({
          color: 0xe6c15a,
          roughness: 0.25,
          metalness: 0.85,
        }),
      );
      badge.rotation.x = Math.PI / 2;
      badge.position.set(0.34, 4.12, 0.41);
      bodyRoot.add(badge);
    }

    // Gold usher uniform buttons & shoulder epaulettes
    if (app.goldTrim) {
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xd9b24c,
        roughness: 0.3,
        metalness: 0.8,
      });
      for (const by of [3.4, 3.72, 4.04]) {
        for (const bx of [-0.22, 0.22]) {
          const btn = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), goldMat);
          btn.position.set(bx, by, 0.4);
          bodyRoot.add(btn);
        }
      }
      for (const sx of [-0.62, 0.62]) {
        const ep = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.34), goldMat);
        ep.position.set(sx, 4.58, 0);
        bodyRoot.add(ep);
      }
    }

    // Newsboy canvas newspaper bag
    if (app.paperBag) {
      const bagMat = new THREE.MeshStandardMaterial({ color: 0xb9a27b, roughness: 0.92 });
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.82, 0.92), bagMat);
      bag.position.set(0.76, 2.95, 0.05);
      bag.castShadow = true;
      bodyRoot.add(bag);
      const papers = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.78), shirtMat);
      papers.position.set(0.76, 3.42, 0.05);
      bodyRoot.add(papers);
    }
  }

  // ---- Arms / Shoulders ----
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (app.dress ? 0.66 : 0.84), 4.38, 0);

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.15, 1.58, 8),
      coatMat,
    );
    sleeve.position.y = -0.78;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.15, 7, 7), skinMat);
    hand.position.y = -1.66;
    shoulder.add(hand);

    bodyRoot.add(shoulder);
    return shoulder;
  };

  const shoulderL = makeArm(-1);
  const shoulderR = makeArm(1);

  // ---- Neck & Head ----
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.32, 8), skinMat);
  neck.position.y = 4.68;
  bodyRoot.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 5.15, 0);
  bodyRoot.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.43, 12, 10), skinMat);
  skull.castShadow = true;
  head.add(skull);

  // Hair cap on back/sides of head
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.445, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat,
  );
  hair.rotation.x = -0.25;
  hair.position.set(0, 0.04, -0.04);
  head.add(hair);

  // Subtle eyes
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e1a16, roughness: 0.4 });
  for (const ex of [-0.14, 0.14]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeMat);
    eye.position.set(ex, 0.04, 0.39);
    head.add(eye);
  }

  // Mustache (e.g., Sheriff Robert S. Watkins)
  if (app.mustache) {
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.1), hairMat);
    stache.position.set(0, -0.1, 0.41);
    head.add(stache);
  }

  // ---- 1920s Headwear ----
  if (app.hat === 'boater') {
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xe6d4a2, roughness: 0.85 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x1c222e, roughness: 0.8 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.06, 16), strawMat);
    brim.position.y = 0.28;
    head.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.32, 14), strawMat);
    crown.position.y = 0.46;
    head.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.445, 0.445, 0.1, 14), bandMat);
    band.position.y = 0.35;
    head.add(band);
  } else if (app.hat === 'fedora') {
    const feltMat = new THREE.MeshStandardMaterial({
      color: app.hatColor ?? 0x262422,
      roughness: 0.88,
    });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x121110, roughness: 0.8 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.74, 0.06, 16), feltMat);
    brim.position.y = 0.27;
    brim.rotation.x = 0.06;
    head.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.4, 12), feltMat);
    crown.position.y = 0.48;
    head.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.445, 0.445, 0.09, 12), bandMat);
    band.position.y = 0.34;
    head.add(band);
  } else if (app.hat === 'cap') {
    const capMat = new THREE.MeshStandardMaterial({
      color: app.hatColor ?? 0x423a30,
      roughness: 0.9,
    });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.42, 0.22, 12), capMat);
    crown.position.set(0, 0.34, -0.02);
    head.add(crown);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.34), capMat);
    visor.position.set(0, 0.24, 0.36);
    visor.rotation.x = 0.14;
    head.add(visor);
  } else if (app.hat === 'cloche') {
    const clocheMat = new THREE.MeshStandardMaterial({
      color: app.hatColor ?? 0x7c4854,
      roughness: 0.82,
    });
    const bell = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
      clocheMat,
    );
    bell.position.y = 0.08;
    head.add(bell);
    const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 0.14, 14), clocheMat);
    lip.position.y = 0.14;
    head.add(lip);
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.495, 0.495, 0.08, 14),
      new THREE.MeshStandardMaterial({ color: 0xe6d4a8, roughness: 0.7 }),
    );
    ribbon.position.y = 0.22;
    head.add(ribbon);
  } else if (app.hat === 'sodacap') {
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xfaf7ef, roughness: 0.85 });
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.72), paperMat);
    cap.position.set(0, 0.46, 0.02);
    head.add(cap);
  } else if (app.hat === 'ushercap') {
    const capMat = new THREE.MeshStandardMaterial({
      color: app.hatColor ?? 0x622026,
      roughness: 0.75,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9b24c,
      roughness: 0.3,
      metalness: 0.8,
    });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.41, 0.28, 12), capMat);
    crown.position.y = 0.38;
    head.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.08, 12), goldMat);
    band.position.y = 0.28;
    head.add(band);
    const peak = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.3), shoeMat);
    peak.position.set(0, 0.24, 0.36);
    peak.rotation.x = 0.18;
    head.add(peak);
  }

  return { group, bodyRoot, hipL, hipR, shoulderL, shoulderR, head };
}

function animateRig(rig: ArticulatedRig, walking: boolean, phase: number, t: number): void {
  if (walking) {
    const swing = Math.sin(phase) * 0.48;
    rig.hipL.rotation.x = swing;
    rig.hipR.rotation.x = -swing;
    rig.shoulderL.rotation.x = -swing * 0.75;
    rig.shoulderR.rotation.x = swing * 0.75;
    rig.bodyRoot.position.y = Math.abs(Math.sin(phase)) * 0.11;
    rig.head.rotation.y = Math.sin(phase * 0.5) * 0.06;
  } else {
    rig.hipL.rotation.x *= 0.85;
    rig.hipR.rotation.x *= 0.85;
    rig.shoulderL.rotation.x = Math.sin(t * 1.4) * 0.04;
    rig.shoulderR.rotation.x = -Math.sin(t * 1.4) * 0.04;
    rig.bodyRoot.position.y = Math.sin(t * 1.8) * 0.025;
    rig.head.rotation.y = Math.sin(t * 0.65) * 0.12;
  }
}

function lerpYaw(current: number, target: number, alpha: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

export function buildNpc(spec: NpcSpec): BuiltNpc {
  const rig = buildArticulatedRig(spec);
  const y = spec.y ?? 0.5;
  rig.group.position.set(spec.x, y, spec.z);
  rig.group.rotation.y = spec.yaw;
  rig.group.userData = { npcId: spec.id };

  const label = labelSprite(spec.name, spec.role);
  label.visible = false;
  rig.group.add(label);

  return {
    spec,
    rig,
    group: rig.group,
    label,
    x: spec.x,
    z: spec.z,
    yaw: spec.yaw,
    patrolIdx: 0,
    pauseTimer: 2.5,
    walkPhase: 0,
  };
}

export function updateNpc(
  npc: BuiltNpc,
  dt: number,
  t: number,
  px: number,
  pz: number,
  isTalking: boolean,
): void {
  const distToPlayer = Math.hypot(px - npc.x, pz - npc.z);
  // Pause & smoothly turn to face player when in dialogue (or very close)
  if (isTalking || distToPlayer < 9) {
    const faceYaw = Math.atan2(px - npc.x, pz - npc.z);
    npc.yaw = lerpYaw(npc.yaw, faceYaw, Math.min(1, dt * 6));
    npc.group.rotation.y = npc.yaw;
    animateRig(npc.rig, false, npc.walkPhase, t + npc.spec.x * 0.1);
    return;
  }

  const patrol = npc.spec.patrol;
  if (patrol && patrol.length > 1) {
    if (npc.pauseTimer > 0) {
      npc.pauseTimer -= dt;
      animateRig(npc.rig, false, npc.walkPhase, t + npc.spec.x * 0.1);
      return;
    }
    const [tx, tz] = patrol[npc.patrolIdx];
    const dx = tx - npc.x;
    const dz = tz - npc.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.45) {
      npc.patrolIdx = (npc.patrolIdx + 1) % patrol.length;
      npc.pauseTimer = 3.5 + (Math.abs(npc.spec.x) % 3);
      animateRig(npc.rig, false, npc.walkPhase, t);
      return;
    }
    const speed = 3.2;
    const step = Math.min(d, speed * dt);
    npc.x += (dx / d) * step;
    npc.z += (dz / d) * step;
    const targetYaw = Math.atan2(dx, dz);
    npc.yaw = lerpYaw(npc.yaw, targetYaw, Math.min(1, dt * 5));
    npc.group.position.x = npc.x;
    npc.group.position.z = npc.z;
    npc.group.rotation.y = npc.yaw;
    npc.walkPhase += step * 1.15;
    animateRig(npc.rig, true, npc.walkPhase, t);
  } else {
    npc.yaw = lerpYaw(npc.yaw, npc.spec.yaw, Math.min(1, dt * 3));
    npc.group.rotation.y = npc.yaw;
    animateRig(npc.rig, false, npc.walkPhase, t + npc.spec.x * 0.1);
  }
}

// ============================================================================
// Shifting Daylight vs. Evening Sidewalk Crowds (16 background 1925 pedestrians)
// Strictly on outer storefront sidewalks (y = 0.50) or courthouse perimeter walks (y = 0.42)
// ============================================================================
export function buildCrowd(): CrowdSystem {
  const group = new THREE.Group();
  const pedestrians: Pedestrian[] = [];

  // Safe sidewalk centerlines:
  // North walk: z = -148.0 (storefront -154.1, curb -142.1)
  // South walk: z =  162.3 (curb 156.3, storefront 168.3)
  // West walk:  x = -155.6 (storefront -161.6, curb -149.6)
  // East walk:  x =  155.2 (curb 149.2, storefront 161.2)
  // Courthouse perimeter walk (y = 0.42): x = ±124, z = -119 / 138
  const defs: Array<{
    schedule: CrowdSchedule;
    y: number;
    speed: number;
    path: ReadonlyArray<readonly [number, number]>;
    app: RigAppearance;
  }> = [
    // ---- ALL-DAY STROLLERS ('both', 6 pedestrians) ----
    {
      schedule: 'both', y: 0.5, speed: 3.6,
      path: [[-140, -148.0], [-42, -148.0], [-140, -148.0]],
      app: { coat: 0x3b352c, hat: 'boater', dress: false },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.3,
      path: [[18, -148.0], [136, -148.0], [18, -148.0]],
      app: { coat: 0x6b4a56, hat: 'cloche', hatColor: 0x825a66, dress: true },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.5,
      path: [[-140, 162.3], [-42, 162.3], [-140, 162.3]],
      app: { coat: 0x2f3b48, hat: 'fedora', hatColor: 0x282624, dress: false },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.4,
      path: [[48, 162.3], [142, 162.3], [48, 162.3]],
      app: { coat: 0x4d6258, hat: 'cloche', hatColor: 0x3b4d44, dress: true },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.7,
      path: [[-155.6, -134], [-155.6, -34], [-155.6, -134]],
      app: { coat: 0x463d34, hat: 'boater', dress: false },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.5,
      path: [[155.2, 46], [155.2, 144], [155.2, 46]],
      app: { coat: 0x343038, hat: 'fedora', hatColor: 0x2a282c, dress: false },
    },

    // ---- DAYTIME SHOPPERS, FARMERS & CLERKS ('day', 5 pedestrians) ----
    {
      schedule: 'day', y: 0.5, speed: 3.2,
      path: [[-155.6, 48], [-155.6, 144], [-155.6, 48]],
      app: { coat: 0x625442, hat: 'cap', hatColor: 0x4a3e30, dress: false, vest: 0x483e32 },
    },
    {
      schedule: 'day', y: 0.5, speed: 3.1,
      path: [[155.2, -132], [155.2, -34], [155.2, -132]],
      app: { coat: 0x7c6a54, hat: 'cloche', hatColor: 0x9e8868, dress: true },
    },
    {
      schedule: 'day', y: 0.42, speed: 3.4,
      path: [[-110, 138], [110, 138], [-110, 138]],
      app: { coat: 0xc8bca4, pants: 0x3a342c, hat: 'boater', dress: false },
    },
    {
      schedule: 'day', y: 0.42, speed: 3.3,
      path: [[-110, -119], [110, -119], [-110, -119]],
      app: { coat: 0x3a342e, hat: 'cap', hatColor: 0x322c26, dress: false },
    },
    {
      schedule: 'day', y: 0.5, speed: 3.0,
      path: [[-112, 162.3], [-56, 162.3], [-112, 162.3]],
      app: { coat: 0x5c4c3c, hat: 'cap', hatColor: 0x483a2c, dress: false },
    },

    // ---- EVENING THEATREGOERS & STROLLING COUPLES ('evening', 6 pedestrians) ----
    {
      schedule: 'evening', y: 0.5, speed: 3.3,
      path: [[158, 162.3], [218, 162.3], [158, 162.3]],
      app: { coat: 0x1e2028, hat: 'fedora', hatColor: 0x1a1a20, dress: false },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.3,
      path: [[161, 164.0], [221, 164.0], [161, 164.0]],
      app: { coat: 0x7c3448, hat: 'cloche', hatColor: 0x944258, dress: true },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.1,
      path: [[155.2, 72], [155.2, 158], [186, 162.3], [155.2, 158], [155.2, 72]],
      app: { coat: 0x262834, hat: 'boater', dress: false },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.0,
      path: [[72, 162.3], [178, 162.3], [72, 162.3]],
      app: { coat: 0x3b4c62, hat: 'cloche', hatColor: 0x52647c, dress: true },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.2,
      path: [[198, 162.3], [226, 162.3], [198, 162.3]],
      app: { coat: 0x2c2420, hat: 'fedora', hatColor: 0x241e1a, dress: false },
    },
    {
      schedule: 'evening', y: 0.42, speed: 2.9,
      path: [[-70, 138], [70, 138], [-70, 138]],
      app: { coat: 0x583c5c, hat: 'cloche', hatColor: 0x6e4e72, dress: true },
    },
  ];

  defs.forEach((d, idx) => {
    const rig = buildArticulatedRig(d.app);
    const [sx, sz] = d.path[0];
    const [nx, nz] = d.path[1] ?? d.path[0];
    // Spread initial positions along first segment so they don't clump
    const f = ((idx * 0.31) % 0.85) + 0.05;
    const x = sx + (nx - sx) * f;
    const z = sz + (nz - sz) * f;
    const yaw = Math.atan2(nx - sx, nz - sz);

    rig.group.position.set(x, d.y, z);
    rig.group.rotation.y = yaw;
    group.add(rig.group);

    pedestrians.push({
      rig,
      schedule: d.schedule,
      path: d.path,
      y: d.y,
      segIdx: 1,
      speed: d.speed,
      pauseTimer: 0,
      walkPhase: idx * 1.3,
      x,
      z,
      yaw,
    });
  });

  const sys: CrowdSystem = { group, pedestrians };
  setCrowdTime(sys, 'day');
  return sys;
}

export function setCrowdTime(sys: CrowdSystem, tod: TimeOfDay): void {
  for (const p of sys.pedestrians) {
    if (p.schedule === 'both') {
      p.rig.group.visible = true;
    } else if (p.schedule === 'day') {
      p.rig.group.visible = tod === 'day' || tod === 'golden';
    } else {
      p.rig.group.visible = tod === 'evening' || tod === 'golden';
    }
  }
}

export function updateCrowd(sys: CrowdSystem, dt: number, t: number): void {
  for (const p of sys.pedestrians) {
    if (!p.rig.group.visible) continue;
    if (p.pauseTimer > 0) {
      p.pauseTimer -= dt;
      animateRig(p.rig, false, p.walkPhase, t + p.x * 0.05);
      continue;
    }

    const [tx, tz] = p.path[p.segIdx];
    const dx = tx - p.x;
    const dz = tz - p.z;
    const d = Math.hypot(dx, dz);

    if (d < 0.6) {
      p.segIdx = (p.segIdx + 1) % p.path.length;
      // Occasional brief pause as if glancing in a shop window
      p.pauseTimer = (Math.abs(Math.sin(t + p.x)) > 0.65) ? 2.2 : 0.2;
      animateRig(p.rig, false, p.walkPhase, t);
      continue;
    }

    const step = Math.min(d, p.speed * dt);
    p.x += (dx / d) * step;
    p.z += (dz / d) * step;
    const targetYaw = Math.atan2(dx, dz);
    p.yaw = lerpYaw(p.yaw, targetYaw, Math.min(1, dt * 6));

    p.rig.group.position.set(p.x, p.y, p.z);
    p.rig.group.rotation.y = p.yaw;
    p.walkPhase += step * 1.15;
    animateRig(p.rig, true, p.walkPhase, t);
  }
}
