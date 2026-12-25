import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { assetUrl } from '../assetUrl';
import type { HatStyle, NpcSpec } from '../data/npcs';
import type { TimeOfDay } from './atmosphere';

export type HumanModelKey =
  | 'male-suit'
  | 'male-business'
  | 'male-farmer'
  | 'male-sweater'
  | 'female-dress'
  | 'female-formal'
  | 'realistic-suit-01'
  | 'realistic-suit-03';

interface ModelMeta {
  path: string;
  targetHeight: number; // feet
  hasBuiltInHat?: boolean;
  is62Joint: boolean;
  isRocketbox?: boolean;
  headRadius: number; // approx head radius in world feet
  headCenterYOffset: number; // from Head bone up to head center (world feet)
  faceZ: number; // forward distance from Head bone to face front (world feet)
  chestZ: number; // forward distance from Chest/Torso bone to chest front (world feet)
  chestYOffset: number; // vertical offset on Chest/Torso bone (world feet)
}

const MODEL_META: Record<HumanModelKey, ModelMeta> = {
  'male-suit': {
    path: 'models/human-male-suit.glb',
    targetHeight: 5.85,
    is62Joint: false,
    headRadius: 0.42,
    headCenterYOffset: 0.42,
    faceZ: 0.36,
    chestZ: 0.46,
    chestYOffset: 0.28,
  },
  'male-business': {
    path: 'models/human-male-business-suit.glb',
    targetHeight: 5.8,
    is62Joint: true,
    headRadius: 0.4,
    headCenterYOffset: 0.4,
    faceZ: 0.35,
    chestZ: 0.42,
    chestYOffset: 0.12,
  },
  'male-farmer': {
    path: 'models/human-male-farmer-overalls.glb',
    targetHeight: 5.82,
    hasBuiltInHat: true,
    is62Joint: true,
    headRadius: 0.4,
    headCenterYOffset: 0.4,
    faceZ: 0.35,
    chestZ: 0.44,
    chestYOffset: 0.12,
  },
  'male-sweater': {
    path: 'models/human-male-casual-sweater.glb',
    targetHeight: 5.68,
    is62Joint: true,
    headRadius: 0.39,
    headCenterYOffset: 0.39,
    faceZ: 0.35,
    chestZ: 0.42,
    chestYOffset: 0.12,
  },
  'female-dress': {
    path: 'models/human-female-dress.glb',
    targetHeight: 5.4,
    is62Joint: false,
    headRadius: 0.37,
    headCenterYOffset: 0.38,
    faceZ: 0.33,
    chestZ: 0.38,
    chestYOffset: 0.22,
  },
  'female-formal': {
    path: 'models/human-female-formal-dress.glb',
    targetHeight: 5.42,
    is62Joint: true,
    headRadius: 0.36,
    headCenterYOffset: 0.38,
    faceZ: 0.32,
    chestZ: 0.37,
    chestYOffset: 0.1,
  },
  'realistic-suit-01': {
    path: 'models/human-realistic-suit-01.glb',
    targetHeight: 5.88,
    is62Joint: false,
    isRocketbox: true,
    headRadius: 0.37,
    headCenterYOffset: 0.44,
    faceZ: 0.355,
    chestZ: 0.40,
    chestYOffset: 0.15,
  },
  'realistic-suit-03': {
    path: 'models/human-realistic-suit-03.glb',
    targetHeight: 5.90,
    is62Joint: false,
    isRocketbox: true,
    headRadius: 0.37,
    headCenterYOffset: 0.44,
    faceZ: 0.355,
    chestZ: 0.40,
    chestYOffset: 0.15,
  },
};

// 1925 Benton, IL historical European-American skin tones (fair to sun-weathered farmer/miner)
const BENTON_1925_SKIN_TONES = [
  0xebd0bc,
  0xe6c3aa,
  0xdeb698,
  0xd9ae8e,
  0xd1a282,
];

const gltfLoader = new GLTFLoader();
gltfLoader.setMeshoptDecoder(MeshoptDecoder);
const modelCache = new Map<HumanModelKey, Promise<GLTF>>();
let rocketboxMaleAnimsCache: Promise<GLTF> | null = null;

function loadHumanModel(key: HumanModelKey): Promise<GLTF> {
  let p = modelCache.get(key);
  if (!p) {
    p = gltfLoader.loadAsync(assetUrl(MODEL_META[key].path));
    modelCache.set(key, p);
  }
  return p;
}

function loadRocketboxMaleAnims(): Promise<GLTF> {
  if (!rocketboxMaleAnimsCache) {
    rocketboxMaleAnimsCache = gltfLoader.loadAsync(assetUrl('models/rocketbox-anims-male.glb'));
  }
  return rocketboxMaleAnimsCache;
}

const ROCKETBOX_MALE_REF_PELVIS_Y = 0.8952;

function findRocketboxBone(root: THREE.Object3D, suffix: string): THREE.Object3D | null {
  return (
    root.getObjectByName('Bip01_' + suffix.replace(/ /g, '_')) ??
    root.getObjectByName('Bip01 ' + suffix) ??
    root.getObjectByName(suffix) ??
    null
  );
}

/**
 * Prepare a shared Rocketbox animation clip for a specific avatar:
 * - Scales pelvis Y translation to match the avatar's rest pelvis height (keeps feet planted).
 * - Optionally strips X/Z horizontal root motion so locomotion clips play in place.
 * - Optionally strips arm tracks so seated drivers can hold the steering wheel cleanly.
 */
function prepareRocketboxClip(
  srcClip: THREE.AnimationClip,
  avatarRestPelvisY: number,
  stripXZ: boolean,
  stripArms = false,
): THREE.AnimationClip {
  const pelvisScale = avatarRestPelvisY > 0.2 ? avatarRestPelvisY / ROCKETBOX_MALE_REF_PELVIS_Y : 1;
  const tracks: THREE.KeyframeTrack[] = [];
  for (const t of srcClip.tracks) {
    if (stripArms && /(Clavicle|UpperArm|Forearm|Hand|Finger)/i.test(t.name)) {
      continue;
    }
    const cloned = t.clone();
    if (/Pelvis.position$/i.test(cloned.name)) {
      const vals = cloned.values;
      for (let i = 0; i < vals.length; i += 3) {
        if (stripXZ) {
          vals[i] = 0;
          vals[i + 2] = 0;
        }
        vals[i + 1] *= pelvisScale;
      }
    }
    tracks.push(cloned);
  }
  return new THREE.AnimationClip(srcClip.name, srcClip.duration, tracks);
}

/**
 * Tune Rocketbox PBR materials for realistic 1925 tailored wool & natural skin/hair.
 */
function polishRealisticMaterials(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const remap = (orig: THREE.Material): THREE.Material => {
      const m = orig.clone() as THREE.MeshStandardMaterial;
      const n = (m.name || '').toLowerCase();
      if (n.includes('opacity') || n.includes('hair')) {
        m.transparent = false;
        m.alphaTest = 0.35;
        m.depthWrite = true;
        m.side = THREE.DoubleSide;
        m.roughness = Math.max(m.roughness ?? 0.85, 0.85);
        m.metalness = 0.0;
      } else if (n.includes('head')) {
        m.roughness = Math.max(m.roughness ?? 0.6, 0.58);
        m.metalness = 0.0;
      } else {
        // Tailored 1925 worsted wool suit: rich matte fabric finish
        m.roughness = Math.max(m.roughness ?? 0.82, 0.80);
        m.metalness = Math.min(m.metalness ?? 0.04, 0.04);
      }
      return m;
    };
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map(remap)
      : remap(mesh.material);
  });
}

let varsityLetterTex: THREE.CanvasTexture | null = null;
function getVarsityLetterTexture(): THREE.CanvasTexture {
  if (varsityLetterTex) return varsityLetterTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  // Subtle maroon felt backing patch
  ctx.fillStyle = '#5a0f19';
  ctx.beginPath();
  ctx.roundRect(24, 18, 208, 220, 24);
  ctx.fill();

  // Cream/gold chenille block "B" with gold border
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 184px Georgia, "Times New Roman", serif';
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#d4aa4c';
  ctx.strokeText('B', 128, 134);
  ctx.fillStyle = '#f6eed8';
  ctx.fillText('B', 128, 134);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  varsityLetterTex = tex;
  return tex;
}

export interface SkeletalRig {
  group: THREE.Group;
  mixer: THREE.AnimationMixer | null;
  idleAction: THREE.AnimationAction | null;
  walkAction: THREE.AnimationAction | null;
  talkAction?: THREE.AnimationAction | null;
  isWalking: boolean;
  isTalking?: boolean;
  ready: boolean;
  /** Seconds of animation time accumulated while skeletal updates are throttled. */
  animAccum: number;
  /** Walk flag / speed requested by the latest (possibly skipped) update. */
  pendingWalking: boolean;
  pendingTalking?: boolean;
  pendingSpeed: number;
  /** Per-character phase so throttled crowd updates spread across frames. */
  throttlePhase: number;
}

export interface AgentPos {
  id: string;
  x: number;
  z: number;
  vx: number;
  vz: number;
}

export interface BuiltNpc {
  spec: NpcSpec;
  rig: SkeletalRig;
  group: THREE.Group;
  label: THREE.Sprite;
  x: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  patrolIdx: number;
  pauseTimer: number;
  lateralOffset: number;
  onDuskPost: boolean;
}

export type CrowdSchedule = 'both' | 'day' | 'evening';

export interface Pedestrian {
  id: string;
  displayName: string;
  role: string;
  isStudent: boolean;
  rig: SkeletalRig;
  schedule: CrowdSchedule;
  path: ReadonlyArray<readonly [number, number]>;
  y: number;
  segIdx: number;
  speed: number;
  pauseTimer: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  lateralOffset: number;
}

export interface CrowdSystem {
  group: THREE.Group;
  pedestrians: Pedestrian[];
}

interface CharacterAppearance {
  model: HumanModelKey;
  coat: number;
  pants?: number;
  tie?: number;
  hat: HatStyle;
  hatColor?: number;
  sheriffHat?: boolean;
  apron?: 'leather' | 'white';
  badge?: boolean;
  paperBag?: boolean;
  varsityB?: boolean;
  hairColor?: number;
  mustache?: boolean;
  beard?: boolean;
  glasses?: boolean;
  goldTrim?: boolean;
  skinColor: number;
  heightScale?: number;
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
  sprite.position.y = 7.2;
  return sprite;
}

/**
 * Create a child anchor on a bone whose local coordinate system is in WORLD FEET
 * with +Y up and +Z forward (canceling FBX 100x scale and -90deg X armature rotations).
 */
function makeBoneAnchor(
  bone: THREE.Object3D,
  worldTargetPos: THREE.Vector3,
  rigGroup: THREE.Object3D,
): THREE.Group {
  rigGroup.updateMatrixWorld(true);
  bone.updateMatrixWorld(true);
  const worldScale = new THREE.Vector3();
  const worldQuat = new THREE.Quaternion();
  const worldPos = new THREE.Vector3();
  bone.matrixWorld.decompose(worldPos, worldQuat, worldScale);

  const rigQuat = new THREE.Quaternion();
  rigGroup.getWorldQuaternion(rigQuat);

  const anchor = new THREE.Group();
  const localPos = bone.worldToLocal(worldTargetPos.clone());
  anchor.position.copy(localPos);
  // Align anchor with rigGroup's local axes (+Y up, +Z character-forward) regardless of NPC yaw
  anchor.quaternion.copy(worldQuat).invert().multiply(rigQuat);
  const invS = 1 / Math.max(0.0001, worldScale.y);
  anchor.scale.setScalar(invS);
  bone.add(anchor);
  return anchor;
}

/**
 * Optional period facial extras (1920s mustache / trimmed beard / wire-rim spectacles),
 * placed in world feet on the head anchor.
 *
 * The six CC0 Quaternius models already have clean, modeled low-poly PS2-style eyes,
 * eyebrows and mouths built into the head mesh. Earlier builds glued separate 3D sphere
 * eyeballs, box eyebrows, a cone nose and a box mouth onto the face at a guessed offset,
 * which produced the bulging "bug eye" look and clipped into the head. Those overlays are
 * gone; the built-in faces are used as-is.
 */
function addFaceDetails(headAnchor: THREE.Group, app: CharacterAppearance, meta: ModelMeta): void {
  const fz = meta.faceZ;
  const eyeY = 0.04;
  const eyeSpread = meta.headRadius * 0.34;

  // Period 1920s mustache
  if (app.mustache) {
    const stacheMat = new THREE.MeshStandardMaterial({
      color: app.hairColor ?? 0x4a3b2c,
      roughness: 0.9,
    });
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.042, 0.048), stacheMat);
      wing.position.set(sx * 0.058, eyeY - 0.148, fz + 0.032);
      wing.rotation.z = sx * -0.18;
      headAnchor.add(wing);
    }
  }

  // Period trimmed beard (optional for older gentlemen)
  if (app.beard) {
    const beardMat = new THREE.MeshStandardMaterial({
      color: app.hairColor ?? 0x8a8884,
      roughness: 0.92,
    });
    const chin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.1), beardMat);
    chin.position.set(0, eyeY - 0.25, fz - 0.02);
    headAnchor.add(chin);
  }

  // Fine 1920s brass / wire-rim spectacles
  if (app.glasses) {
    const wireMat = new THREE.MeshStandardMaterial({
      color: 0xc8a454,
      metalness: 0.85,
      roughness: 0.25,
    });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xdcebf0,
      transparent: true,
      opacity: 0.28,
      roughness: 0.1,
      metalness: 0.2,
    });
    for (const sx of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.009, 6, 16), wireMat);
      rim.position.set(sx * eyeSpread, eyeY, fz + 0.045);
      headAnchor.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.064, 14), lensMat);
      lens.position.set(sx * eyeSpread, eyeY, fz + 0.043);
      headAnchor.add(lens);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(eyeSpread * 0.9, 0.012, 0.012), wireMat);
    bridge.position.set(0, eyeY + 0.01, fz + 0.045);
    headAnchor.add(bridge);
  }
}

/**
 * Add period 1925 hat to the headAnchor (origin = head center, +Y up, +Z forward, world feet).
 */
function addPeriodHat(
  headAnchor: THREE.Group,
  app: CharacterAppearance,
  meta: ModelMeta,
  headTopLocalY?: number,
): void {
  if (meta.hasBuiltInHat || app.hat === 'none') return;
  const r = meta.headRadius;
  // Seat every hat snugly across the forehead/crown: right above the eyes, covering the top of the hair, never floating
  const crownY =
    headTopLocalY !== undefined
      ? headTopLocalY - r * 0.18
      : r * 0.44;
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1612, roughness: 0.72 });

  if (app.hat === 'boater') {
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xe6d49c, roughness: 0.8 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0x1e222e, roughness: 0.75 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.56, r * 1.58, 0.04, 18), strawMat);
    brim.position.y = crownY;
    brim.castShadow = true;
    headAnchor.add(brim);

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.08, 0.26, 16), strawMat);
    crown.position.y = crownY + 0.13;
    crown.castShadow = true;
    headAnchor.add(crown);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.09, r * 1.09, 0.07, 16), ribbonMat);
    band.position.y = crownY + 0.065;
    headAnchor.add(band);
  } else if (app.hat === 'fedora') {
    const feltMat = new THREE.MeshStandardMaterial({
      color: app.hatColor ?? 0x2c2824,
      roughness: 0.85,
    });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x181512, roughness: 0.78 });
    const brimScale = app.sheriffHat ? 1.78 : 1.52;
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(r * brimScale, r * (brimScale + 0.06), 0.045, 18),
      feltMat,
    );
    brim.position.y = crownY;
    brim.rotation.x = app.sheriffHat ? 0.02 : 0.06;
    brim.castShadow = true;
    headAnchor.add(brim);

    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.96, r * 1.12, app.sheriffHat ? 0.36 : 0.30, 16),
      feltMat,
    );
    crown.position.y = crownY + (app.sheriffHat ? 0.17 : 0.14);
    crown.castShadow = true;
    headAnchor.add(crown);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.11, r * 1.13, 0.065, 16), bandMat);
    band.position.y = crownY + 0.05;
    headAnchor.add(band);
  } else if (app.hat === 'cap') {
    const capMat = new THREE.MeshStandardMaterial({
      color: app.hatColor ?? 0x4a3e32,
      roughness: 0.88,
    });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(r * 1.12, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
      capMat,
    );
    dome.scale.set(1.06, 0.62, 1.18);
    dome.position.set(0, crownY - 0.02, -0.02);
    dome.castShadow = true;
    headAnchor.add(dome);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(r * 1.32, 0.045, r * 0.82), capMat);
    visor.position.set(0, crownY + 0.01, r * 0.92);
    visor.rotation.x = 0.2;
    headAnchor.add(visor);
  } else if (app.hat === 'cloche') {
    const clocheMat = new THREE.MeshStandardMaterial({
      color: app.hatColor ?? app.coat,
      roughness: 0.8,
    });
    const bell = new THREE.Mesh(
      new THREE.SphereGeometry(r * 1.18, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.64),
      clocheMat,
    );
    bell.position.y = crownY - 0.08;
    bell.castShadow = true;
    headAnchor.add(bell);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 1.18, r * 1.34, 0.14, 16, 1, true),
      clocheMat,
    );
    rim.material.side = THREE.DoubleSide;
    rim.position.y = crownY - 0.06;
    headAnchor.add(rim);

    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 1.2, r * 1.2, 0.07, 16),
      new THREE.MeshStandardMaterial({ color: 0xe6d4a8, roughness: 0.68 }),
    );
    ribbon.position.y = crownY + 0.03;
    headAnchor.add(ribbon);

    // Decorative side rosette
    const rosette = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xf2e4c4, roughness: 0.7 }),
    );
    rosette.position.set(r * 1.16, crownY + 0.03, 0.12);
    headAnchor.add(rosette);
  } else if (app.hat === 'sodacap') {
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xfaf7ef, roughness: 0.85 });
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.66), paperMat);
    cap.position.set(0, crownY + 0.14, 0.02);
    cap.castShadow = true;
    headAnchor.add(cap);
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
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 0.98, 0.26, 14), capMat);
    crown.position.y = crownY + 0.12;
    headAnchor.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.075, 14), goldMat);
    band.position.y = crownY + 0.04;
    headAnchor.add(band);
    const peak = new THREE.Mesh(new THREE.BoxGeometry(r * 1.15, 0.045, r * 0.72), darkMat);
    peak.position.set(0, crownY, r * 0.88);
    peak.rotation.x = 0.18;
    headAnchor.add(peak);
  }
}

/**
 * Add chest/torso props (Sheriff star badge, Benton High "B" varsity letter, shop aprons, paper bag).
 */
function addChestProps(chestAnchor: THREE.Group, app: CharacterAppearance, meta: ModelMeta): void {
  const cz = meta.chestZ;

  // Benton Township High School Maroons "B" varsity chenille letter
  if (app.varsityB) {
    const letterMat = new THREE.MeshStandardMaterial({
      map: getVarsityLetterTexture(),
      transparent: true,
      roughness: 0.88,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    // Smaller cream varsity "B" on the wearer's right breast. The chest anchor's +Z is
    // the chest front; facing the student, −X is the wearer's right (viewer's left).
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.37), letterMat);
    patch.position.set(-0.2, 0.2, cz + 0.035);
    chestAnchor.add(patch);
  }

  // Sheriff Watkins 5-point brass star badge
  if (app.badge) {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c15a,
      metalness: 0.88,
      roughness: 0.24,
    });
    const star = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 5), goldMat);
    star.rotation.x = Math.PI / 2;
    star.position.set(-0.24, 0.16, cz + 0.02);
    chestAnchor.add(star);
  }

  // Shop apron (leather for Harness Maker, crisp white for Soda Jerk)
  if (app.apron) {
    const apronColor = app.apron === 'leather' ? 0x5c381f : 0xf6f3eb;
    const apronMat = new THREE.MeshStandardMaterial({
      color: apronColor,
      roughness: app.apron === 'leather' ? 0.68 : 0.86,
    });
    const bib = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.55, 0.08), apronMat);
    bib.position.set(0, -0.45, cz + 0.01);
    chestAnchor.add(bib);

    if (app.apron === 'white') {
      // Crisp black bow tie for the soda jerk
      const bow = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.08, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1e, roughness: 0.7 }),
      );
      bow.position.set(0, 0.42, cz + 0.02);
      chestAnchor.add(bow);
    }
  }

  // Capitol Theatre Usher gold epaulets / brass buttons
  if (app.goldTrim) {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9b24c,
      metalness: 0.82,
      roughness: 0.3,
    });
    for (let i = 0; i < 3; i++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 5), goldMat);
      btn.position.set(0, 0.18 - i * 0.22, cz + 0.02);
      chestAnchor.add(btn);
    }
  }

  // Paperboy canvas news bag & folded Benton Evening News
  if (app.paperBag) {
    const bagMat = new THREE.MeshStandardMaterial({ color: 0xbda985, roughness: 0.9 });
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.35, 0.06), bagMat);
    strap.position.set(0.08, -0.1, cz + 0.01);
    strap.rotation.z = 0.42;
    chestAnchor.add(strap);

    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.56), bagMat);
    pouch.position.set(0.56, -0.62, 0.02);
    chestAnchor.add(pouch);

    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.22, 0.46),
      new THREE.MeshStandardMaterial({ color: 0xf0ead8, roughness: 0.92 }),
    );
    paper.position.set(0.56, -0.26, 0.02);
    chestAnchor.add(paper);
  }
}

// ============================================================================
// PS2-style 1925 fabric textures, projected triplanar in the model's bind pose.
// The Quaternius human GLBs ship flat material colors and (apart from two tiny
// detail parts) no usable UVs, so the weave is projected from bind-pose position,
// which keeps it glued to the cloth while the skeleton animates. One small
// luminance texture per fabric; the outfit color still comes from material.color.
// ============================================================================
type FabricKind = 'tweed' | 'pinstripe' | 'denim' | 'gingham' | 'calico' | 'knit';

const fabricTextures = new Map<FabricKind, THREE.CanvasTexture>();

function fabricRand(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getFabricTexture(kind: FabricKind): THREE.CanvasTexture {
  const cached = fabricTextures.get(kind);
  if (cached) return cached;
  const S = 128;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(S, S);
  const rnd = fabricRand(kind.length * 7919 + kind.charCodeAt(0));
  const noise = new Float32Array(S * S);
  for (let i = 0; i < noise.length; i++) noise[i] = rnd();
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const n = noise[y * S + x];
      const warp = (x >> 1) & 1;
      const weft = (y >> 1) & 1;
      const weave = warp === weft ? 1.0 : 0.9;
      let v = 1;
      switch (kind) {
        case 'tweed': {
          v = weave * (0.9 + n * 0.16);
          if (n > 0.88) v *= 1.3;
          else if (n < 0.12) v *= 0.66;
          if (((x + y) >> 2) & 1) v *= 0.96;
          break;
        }
        case 'pinstripe': {
          v = weave * (0.93 + n * 0.08);
          const m = x % 16;
          if (m === 0) v *= 1.75;
          else if (m === 1) v *= 1.35;
          break;
        }
        case 'denim': {
          const rib = ((x + y) % 4) < 2 ? 1.12 : 0.8;
          v = rib * (0.95 + n * 0.1);
          if (n > 0.95) v *= 1.2;
          break;
        }
        case 'gingham': {
          const bx = (x >> 4) & 1;
          const by = (y >> 4) & 1;
          v = bx && by ? 0.66 : bx || by ? 0.9 : 1.16;
          v *= weave * (0.97 + n * 0.04);
          break;
        }
        case 'calico': {
          v = weave * (0.97 + n * 0.04);
          const cx = (x % 16) - 8;
          const cy = (y % 16) - 8;
          if (Math.hypot(cx, cy) < 2.6) v *= 0.66;
          const d2 = Math.hypot(((x + 8) % 16) - 8, ((y + 8) % 16) - 8);
          if (d2 < 1.3) v *= 1.18;
          break;
        }
        case 'knit': {
          const col = x % 6;
          const row = y % 4;
          const arm = Math.abs(col - 2.5);
          v = row >= arm * 0.9 && row <= arm * 0.9 + 1.6 ? 1.12 : 0.82;
          v *= 0.96 + n * 0.06;
          break;
        }
      }
      const g = Math.max(0, Math.min(255, Math.round(v * 215)));
      const i = (y * S + x) * 4;
      img.data[i] = g;
      img.data[i + 1] = g;
      img.data[i + 2] = g;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace; // luminance multiplier, not a color
  tex.anisotropy = 2;
  fabricTextures.set(kind, tex);
  return tex;
}

/** Which fabric (if any) a material represents on each model. */
function fabricFor(model: HumanModelKey, matName: string): FabricKind | null {
  const n = matName.trim();
  switch (model) {
    case 'male-suit':
      if (n === 'Shirt') return 'tweed'; // jacket in this pack
      if (n === 'Pants') return 'pinstripe';
      return null;
    case 'male-business':
      if (n === 'Suit') return 'pinstripe';
      return null;
    case 'male-farmer':
      if (n === 'LightBlue') return 'denim'; // overalls
      if (n === 'Brown') return 'tweed'; // work shirt
      return null;
    case 'male-sweater':
      if (n === 'LightBrown') return 'knit';
      if (n === 'LightBlue') return 'tweed'; // wool trousers
      return null;
    case 'female-dress':
      if (n === 'Dress') return 'calico';
      return null;
    case 'female-formal':
      if (n === 'LimeGreen') return 'gingham';
      return null;
  }
  return null;
}

function applyFabricTexture(m: THREE.MeshStandardMaterial, kind: FabricKind): void {
  const tex = getFabricTexture(kind);
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uFabricMap = { value: tex };
    // Bind-pose units: armature is scaled 100x, so ~0.01 mesh unit = 1 model meter.
    shader.uniforms.uFabricScale = { value: kind === 'pinstripe' ? 330 : kind === 'gingham' || kind === 'calico' ? 300 : 420 };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFabricPos;\nvarying vec3 vFabricNrm;')
      .replace(
        '#include <skinning_vertex>',
        '#include <skinning_vertex>\nvFabricPos = position;\nvFabricNrm = normal;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vFabricPos;\nvarying vec3 vFabricNrm;\nuniform sampler2D uFabricMap;\nuniform float uFabricScale;',
      )
      .replace(
        '#include <color_fragment>',
        [
          '#include <color_fragment>',
          '{',
          '  vec3 fw = abs(normalize(vFabricNrm));',
          '  fw /= (fw.x + fw.y + fw.z);',
          '  vec3 fp = vFabricPos * uFabricScale;',
          '  float f = texture2D(uFabricMap, fp.zy).r * fw.x',
          '          + texture2D(uFabricMap, fp.xz).r * fw.y',
          '          + texture2D(uFabricMap, fp.xy).r * fw.z;',
          '  float fc = clamp((f - 0.84) * 1.6 + 0.84, 0.45, 1.45);',
          '  diffuseColor.rgb = diffuseColor.rgb * fc * 1.04 + max(fc - 1.0, 0.0) * 0.10;',
          '}',
        ].join('\n'),
      );
  };
  m.customProgramCacheKey = () => 'fabric-' + kind;
  m.needsUpdate = true;
}


/**
 * Apply 1925 period outfit colors & historical Benton skin tone to cloned GLB materials.
 */
function tintHumanMaterials(root: THREE.Object3D, app: CharacterAppearance): void {
  const skinCol = new THREE.Color(app.skinColor);
  const skinDarkerCol = skinCol.clone().multiplyScalar(0.9);
  const coatCol = new THREE.Color(app.coat);
  const pantsCol = new THREE.Color(app.pants ?? 0x26262a);
  const hairCol = app.hairColor !== undefined ? new THREE.Color(app.hairColor) : null;
  const tieCol = new THREE.Color(app.tie ?? 0x3b1e22);

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const remap = (orig: THREE.Material): THREE.Material => {
      const m = orig.clone() as THREE.MeshStandardMaterial;
      const n = (m.name || '').trim();

      // Always normalize skin to 1925 Benton historical fair/weathered tones
      if (n === 'Skin') {
        m.color.copy(skinCol);
        m.roughness = 0.82;
        return m;
      }
      if (n === 'Skin_Darker') {
        m.color.copy(skinDarkerCol);
        m.roughness = 0.84;
        return m;
      }

      if (app.model === 'male-suit') {
        if (n === 'Shirt') m.color.copy(coatCol); // Jacket in this pack
        else if (n === 'Pants') m.color.copy(pantsCol);
        else if (n === 'Details' || n === 'TieTexture') m.color.setHex(0xede8dc);
        else if (n === 'Hair' && hairCol) m.color.copy(hairCol);
      } else if (app.model === 'male-business') {
        if (n === 'Suit') m.color.copy(coatCol);
        else if (n === 'White') m.color.setHex(0xf0ece0);
        else if (n === 'Tie') m.color.copy(tieCol);
        else if (n === 'Black') m.color.setHex(0x1e1a16);
        else if ((n === 'Hair' || n === 'Eyebrows') && hairCol) m.color.copy(hairCol);
      } else if (app.model === 'male-farmer') {
        if (n === 'LightBlue') m.color.copy(pantsCol); // Overalls
        else if (n === 'Brown' || n === 'Brown2') m.color.copy(coatCol); // Work shirt / boots
        else if (n === 'Beige') m.color.setHex(app.hatColor ?? 0x8e8064); // Wide-brim hat
        else if (n === 'Red') m.color.setHex(0x3a2618); // Hat band
      } else if (app.model === 'male-sweater') {
        if (n === 'LightBrown') m.color.copy(coatCol); // Sweater (deep maroon for Benton High!)
        else if (n === 'LightBlue') m.color.copy(pantsCol); // 1925 wool trousers
        else if (n === 'Red_Dark') m.color.setHex(0x231a14); // Classic dark leather shoes
        else if (n === 'White') m.color.setHex(0x3a3028); // Shoe soles
        else if ((n === 'Hair' || n === 'Eyebrows') && hairCol) m.color.copy(hairCol);
      } else if (app.model === 'female-dress') {
        if (n === 'Dress') m.color.copy(coatCol);
        else if (n === 'Shoes') m.color.setHex(0x241c16);
        else if (n === 'Hair' && hairCol) m.color.copy(hairCol);
      } else if (app.model === 'female-formal') {
        if (n === 'LimeGreen') m.color.copy(coatCol);
        else if (n === 'Gold') m.color.setHex(0xd4b672); // Period sash
        else if (n === 'Red' && hairCol) m.color.copy(hairCol);
        else if (n === 'Brown') m.color.setHex(0x241c16);
      }

      if (m.roughness < 0.65) m.roughness = 0.78;
      const fabric = fabricFor(app.model, n);
      if (fabric && !m.map) applyFabricTexture(m, fabric);
      return m;
    };

    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map(remap)
      : remap(mesh.material);
  });
}

/**
 * Benton High letterman sweater: the CC0 casual-sweater model is short-sleeved (bare
 * forearms). For varsity students, split the bare-arm triangles (UpperArm / LowerArm /
 * Wrist skin) out of the Skin primitive into a second skinned mesh that shares the same
 * skeleton and wears the maroon knit sweater material, so the sleeves run to the wrists
 * and follow every animation exactly. Hands stay skin.
 */
const SLEEVE_JOINT = /^(UpperArm|LowerArm|Wrist)\.?[LR]$/;

function dominantJointName(mesh: THREE.SkinnedMesh, i: number): string {
  const ji = mesh.geometry.attributes.skinIndex;
  const jw = mesh.geometry.attributes.skinWeight;
  if (!ji || !jw) return '';
  let best = 0;
  for (let k = 1; k < 4; k++) if (jw.getComponent(i, k) > jw.getComponent(i, best)) best = k;
  const bone = mesh.skeleton.bones[ji.getComponent(i, best)];
  return bone ? bone.name : '';
}

function addLettermanSleeves(root: THREE.Object3D, app: CharacterAppearance): void {
  const meshes: THREE.SkinnedMesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh) meshes.push(m);
  });
  const sweaterSrc = meshes
    .flatMap((m) => (Array.isArray(m.material) ? m.material : [m.material]))
    .find((m) => (m.name || '').trim() === 'LightBrown') as THREE.MeshStandardMaterial | undefined;
  for (const mesh of meshes) {
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const skinIdx = mats.findIndex((m) => (m.name || '').trim() === 'Skin');
    if (skinIdx < 0 || !mesh.geometry.index) continue;
    mesh.geometry = mesh.geometry.clone();
    const geo = mesh.geometry;
    const index = geo.index!;
    const groups = geo.groups.length
      ? geo.groups
      : [{ start: 0, count: index.count, materialIndex: 0 }];
    const skinTris: number[] = [];
    const sleeveTris: number[] = [];
    const otherGroups: Array<{ start: number; count: number; materialIndex: number }> = [];
    const rebuilt: number[] = [];
    for (const g of groups) {
      if ((g.materialIndex ?? 0) !== skinIdx) {
        const start = rebuilt.length;
        for (let i = g.start; i < g.start + g.count; i++) rebuilt.push(index.getX(i));
        otherGroups.push({ start, count: g.count, materialIndex: g.materialIndex ?? 0 });
        continue;
      }
      for (let i = g.start; i < g.start + g.count; i += 3) {
        const a = index.getX(i);
        const b = index.getX(i + 1);
        const c = index.getX(i + 2);
        const sleeve =
          SLEEVE_JOINT.test(dominantJointName(mesh, a)) &&
          SLEEVE_JOINT.test(dominantJointName(mesh, b)) &&
          SLEEVE_JOINT.test(dominantJointName(mesh, c));
        (sleeve ? sleeveTris : skinTris).push(a, b, c);
      }
    }
    if (!sleeveTris.length) continue;
    const skinStart = rebuilt.length;
    rebuilt.push(...skinTris);
    const sleeveStart = rebuilt.length;
    rebuilt.push(...sleeveTris);
    geo.setIndex(rebuilt);
    geo.clearGroups();
    for (const g of otherGroups) geo.addGroup(g.start, g.count, g.materialIndex);
    geo.addGroup(skinStart, skinTris.length, skinIdx);
    const sleeveMatIndex = mats.length;
    geo.addGroup(sleeveStart, sleeveTris.length, sleeveMatIndex);
    const sleeveMat = (sweaterSrc ?? (mats[skinIdx] as THREE.MeshStandardMaterial)).clone();
    sleeveMat.name = 'LightBrown';
    sleeveMat.color.setHex(app.coat);
    sleeveMat.roughness = 0.9;
    if (!sweaterSrc) applyFabricTexture(sleeveMat, 'knit');
    mesh.material = [...mats, sleeveMat];

    // Subtle cream knit cuffs at the wrists + cream ribbed collar trim.
    addLettermanTrim(root);
  }
}

function addLettermanTrim(root: THREE.Object3D): void {
  const cream = new THREE.MeshStandardMaterial({ color: 0xefe4c8, roughness: 0.92 });
  root.updateMatrixWorld(true);
  for (const side of ['L', 'R'] as const) {
    const wrist = root.getObjectByName(`Wrist${side}`) ?? root.getObjectByName(`Wrist.${side}`);
    const lower = root.getObjectByName(`LowerArm${side}`) ?? root.getObjectByName(`LowerArm.${side}`);
    if (!wrist || !lower) continue;
    const wp = new THREE.Vector3();
    const lp = new THREE.Vector3();
    wrist.getWorldPosition(wp);
    lower.getWorldPosition(lp);
    const anchor = makeBoneAnchor(wrist, wp, root);
    // cuff axis points back along the forearm
    const dirWorld = lp.clone().sub(wp).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirWorld);
    const parentQ = new THREE.Quaternion();
    anchor.getWorldQuaternion(parentQ);
    const aS = new THREE.Vector3();
    anchor.getWorldScale(aS);
    const k = 1 / Math.max(1e-6, aS.x);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.072 * k, 0.072 * k, 0.06 * k, 12), cream);
    cuff.quaternion.copy(parentQ.invert().multiply(q));
    cuff.position.copy(anchor.worldToLocal(wp.clone().add(dirWorld.clone().multiplyScalar(0.07))));
    cuff.castShadow = true;
    anchor.add(cuff);
  }
  const neck = root.getObjectByName('Neck');
  if (neck) {
    const np = new THREE.Vector3();
    neck.getWorldPosition(np);
    const anchor = makeBoneAnchor(neck, np, root);
    const nS = new THREE.Vector3();
    anchor.getWorldScale(nS);
    const nk = 1 / Math.max(1e-6, nS.x);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11 * nk, 0.018 * nk, 6, 18), cream);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.02 * nk;
    anchor.add(collar);
  }
}

function buildSkeletalRig(app: CharacterAppearance, withHitbox: boolean): SkeletalRig {
  const group = new THREE.Group();

  // Invisible raycast hitbox cylinder for reliable clicking on named NPCs
  if (withHitbox) {
    const hitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.0, 5.8, 8),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        colorWrite: false,
      }),
    );
    hitbox.position.y = 2.9;
    group.add(hitbox);
  }

  const rig: SkeletalRig = {
    group,
    mixer: null,
    idleAction: null,
    walkAction: null,
    talkAction: null,
    isWalking: false,
    isTalking: false,
    ready: false,
    animAccum: 0,
    pendingWalking: false,
    pendingTalking: false,
    pendingSpeed: 1,
    throttlePhase: Math.random(),
  };

  const meta = MODEL_META[app.model];

  const loadPromise = meta.isRocketbox
    ? Promise.all([loadHumanModel(app.model), loadRocketboxMaleAnims()])
    : loadHumanModel(app.model).then((g) => [g, null] as const);

  void loadPromise.then(([gltf, animGltf]) => {
    const clone = SkeletonUtils.clone(gltf.scene);
    if (meta.isRocketbox) {
      polishRealisticMaterials(clone);
    } else {
      tintHumanMaterials(clone, app);
      if (app.varsityB) addLettermanSleeves(clone, app);
    }

    // Measure rest pelvis height before applying Rocketbox clips
    clone.updateMatrixWorld(true);
    let restPelvisY = ROCKETBOX_MALE_REF_PELVIS_Y;
    if (meta.isRocketbox) {
      const pelvisBone = findRocketboxBone(clone, 'Pelvis');
      if (pelvisBone) {
        const pv = new THREE.Vector3();
        pelvisBone.getWorldPosition(pv);
        if (pv.y > 0.2) restPelvisY = pv.y;
      }
    }

    // Set up AnimationMixer & find Idle + Walk + Talk clips
    const mixer = new THREE.AnimationMixer(clone);
    let idleClip: THREE.AnimationClip | undefined;
    let walkClip: THREE.AnimationClip | undefined;
    let talkClip: THREE.AnimationClip | undefined;

    if (meta.isRocketbox && animGltf) {
      const rbClips = animGltf.animations;
      const rawIdle = rbClips.find((c) => c.name === 'idle') ?? rbClips.find((c) => /idle/i.test(c.name));
      const rawWalk = rbClips.find((c) => c.name === 'walk') ?? rbClips.find((c) => /stroll/i.test(c.name));
      const rawTalk = rbClips.find((c) => c.name === 'talk');
      if (rawIdle) idleClip = prepareRocketboxClip(rawIdle, restPelvisY, false);
      if (rawWalk) walkClip = prepareRocketboxClip(rawWalk, restPelvisY, true);
      if (rawTalk) talkClip = prepareRocketboxClip(rawTalk, restPelvisY, false);
    } else {
      const clips = gltf.animations;
      idleClip =
        clips.find((c) => /idle_neutral/i.test(c.name)) ??
        clips.find((c) => /\|(man_|female_)?idle$/i.test(c.name)) ??
        clips.find((c) => /idle/i.test(c.name)) ??
        clips[0];
      walkClip =
        clips.find((c) => /\|(man_|female_)?walk$/i.test(c.name)) ??
        clips.find((c) => /walk/i.test(c.name));
    }

    const idleAction = idleClip ? mixer.clipAction(idleClip) : null;
    const walkAction = walkClip ? mixer.clipAction(walkClip) : null;
    const talkAction = talkClip ? mixer.clipAction(talkClip) : null;

    if (idleAction) {
      idleAction.play();
      mixer.update(0.05);
    }

    // Measure accurate skinned bounding box in Idle pose to normalize height & ground feet
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    clone.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isMesh || m.isSkinnedMesh) {
        const pos = m.geometry.attributes.position;
        if (!pos) return;
        for (let i = 0; i < pos.count; i += 2) {
          m.getVertexPosition(i, v);
          v.applyMatrix4(m.matrixWorld);
          box.expandByPoint(v);
        }
      }
    });

    const rawH = Math.max(0.5, box.max.y - box.min.y);
    const targetH = meta.targetHeight * (app.heightScale ?? 1);
    const scale = targetH / rawH;

    const wrapper = new THREE.Group();
    wrapper.scale.setScalar(scale);
    wrapper.position.y = -box.min.y * scale;
    wrapper.add(clone);
    group.add(wrapper);

    // Attach 1925 facial detail & hats to Head bone, and badges/aprons/"B" letter to Chest/Torso
    wrapper.updateMatrixWorld(true);
    const headBone = meta.isRocketbox
      ? findRocketboxBone(clone, 'Head')
      : clone.getObjectByName('Head');
    if (headBone) {
      const headWorldPos = new THREE.Vector3();
      headBone.getWorldPosition(headWorldPos);
      const headCenter = headWorldPos.clone();
      headCenter.y += meta.headCenterYOffset * (app.heightScale ?? 1);
      const headAnchor = makeBoneAnchor(headBone, headCenter, group);
      const headTopLocalY = meta.isRocketbox
        ? 0.16
        : Math.max(0.08, Math.min(meta.headRadius * 1.15, targetH - headCenter.y));
      if (!meta.isRocketbox) {
        addFaceDetails(headAnchor, app, meta);
      } else if (app.glasses) {
        const glassAnchor = new THREE.Group();
        glassAnchor.position.y = -0.14;
        headAnchor.add(glassAnchor);
        addFaceDetails(glassAnchor, { ...app, mustache: false, beard: false }, meta);
      }
      addPeriodHat(headAnchor, app, meta, headTopLocalY);
    }

    const chestBone = clone.getObjectByName('Chest') ?? clone.getObjectByName('Torso');
    if (chestBone && (app.varsityB || app.badge || app.apron || app.paperBag || app.goldTrim)) {
      const chestWorldPos = new THREE.Vector3();
      chestBone.getWorldPosition(chestWorldPos);
      chestWorldPos.y += meta.chestYOffset * (app.heightScale ?? 1);
      const chestAnchor = makeBoneAnchor(chestBone, chestWorldPos, group);
      addChestProps(chestAnchor, app, meta);
    }

    // Start in correct animation state
    if (rig.isWalking && walkAction) {
      idleAction?.stop();
      walkAction.reset().play();
    } else if (idleAction) {
      // Stagger idle start time so crowds don't breathe in unison
      idleAction.time = Math.random() * (idleClip?.duration ?? 2);
    }

    rig.mixer = mixer;
    rig.idleAction = idleAction;
    rig.walkAction = walkAction;
    rig.talkAction = talkAction;
    rig.ready = true;
  });

  return rig;
}

function updateSkeletalRig(
  rig: SkeletalRig,
  dt: number,
  walking: boolean,
  walkSpeedFactor = 1.0,
  talking = false,
): void {
  const wantTalk = !walking && talking && !!rig.talkAction;
  if (!rig.mixer) {
    rig.isWalking = walking;
    rig.isTalking = wantTalk;
    return;
  }

  const prevState = rig.isWalking ? 'walk' : rig.isTalking ? 'talk' : 'idle';
  const nextState = walking ? 'walk' : wantTalk ? 'talk' : 'idle';

  if (nextState !== prevState) {
    rig.isWalking = walking;
    rig.isTalking = wantTalk;
    const actionFor = (st: 'walk' | 'talk' | 'idle') =>
      st === 'walk' ? rig.walkAction : st === 'talk' ? rig.talkAction ?? rig.idleAction : rig.idleAction;
    const from = actionFor(prevState);
    const to = actionFor(nextState);
    if (to) {
      to.reset().setEffectiveWeight(1).play();
      if (from && from !== to) {
        from.crossFadeTo(to, 0.32, false);
      }
    }
  }

  if (rig.isWalking && rig.walkAction) {
    rig.walkAction.timeScale = Math.max(0.55, Math.min(1.4, walkSpeedFactor));
  }
  rig.mixer.update(dt);
}

// ============================================================================
// Chromebook-friendly skeletal animation throttling.
// Close, on-screen characters (< 55 ft) animate every frame; mid-distance ones
// (55-120 ft) update at ~25 Hz; far (> 120 ft) or off-screen / behind-camera ones
// update at ~10 Hz. Skipped time is accumulated and applied on the next update,
// so walks stay in sync. Position / turning updates still run every frame.
// All scratch objects live at module level: zero per-frame allocations.
// ============================================================================
const _throttleProjScreen = new THREE.Matrix4();
const _throttleFrustum = new THREE.Frustum();
const _throttlePoint = new THREE.Vector3();
let _throttleCamX = 0;
let _throttleCamY = 0;
let _throttleCamZ = 0;
let _throttleHasCamera = false;
let _throttleClock = 0;

/** Call once per frame before updating NPCs / crowd. */
export function beginCharacterAnimFrame(camera: THREE.Camera | null, dt: number): void {
  _throttleClock += dt;
  if (!camera) {
    _throttleHasCamera = false;
    return;
  }
  camera.updateMatrixWorld();
  _throttleProjScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  _throttleFrustum.setFromProjectionMatrix(_throttleProjScreen);
  _throttleCamX = camera.matrixWorld.elements[12];
  _throttleCamY = camera.matrixWorld.elements[13];
  _throttleCamZ = camera.matrixWorld.elements[14];
  _throttleHasCamera = true;
}

function animIntervalFor(x: number, y: number, z: number): number {
  if (!_throttleHasCamera) return 0;
  const dx = x - _throttleCamX;
  const dy = y + 3 - _throttleCamY;
  const dz = z - _throttleCamZ;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
  // Inflate a little so characters just outside the edge don't pop between rates.
  _throttlePoint.set(x, y + 3, z);
  const onScreen = dist < 14 || _throttleFrustum.containsPoint(_throttlePoint);
  if (!onScreen || dist > 120) return 1 / 10;
  if (dist > 55) return 1 / 25;
  return 0;
}

/** Throttled wrapper around updateSkeletalRig. forceFull = talking / facing player. */
export function tickSkeletalRig(
  rig: SkeletalRig,
  dt: number,
  walking: boolean,
  x: number,
  y: number,
  z: number,
  walkSpeedFactor = 1.0,
  forceFull = false,
  talking = false,
): void {
  rig.animAccum += dt;
  rig.pendingWalking = walking;
  rig.pendingTalking = talking;
  rig.pendingSpeed = walkSpeedFactor;
  if (!forceFull) {
    const interval = animIntervalFor(x, y, z);
    if (interval > 0) {
      // Phase offset spreads updates of many throttled characters over different frames.
      if (rig.animAccum < interval) {
        rig.isWalking = walking; // remember desired state until the mixer is ready
        rig.isTalking = !walking && talking;
        if (rig.mixer) return;
      }
    }
  }
  const step = rig.animAccum;
  rig.animAccum = 0;
  updateSkeletalRig(rig, step, rig.pendingWalking, rig.pendingSpeed, rig.pendingTalking ?? false);
}

function lerpYaw(current: number, target: number, alpha: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

function npcAppearanceFor(spec: NpcSpec): CharacterAppearance {
  switch (spec.id) {
    case 'sheriff':
      return {
        model: 'male-business', // clean-shaven base + silver mustache (no full beard)
        coat: 0x242830,
        tie: 0x1a1c20,
        hat: 'fedora',
        hatColor: 0x22201e,
        sheriffHat: true,
        badge: true,
        hairColor: 0xd0d0cc,
        mustache: true,
        skinColor: 0xdeb698,
        heightScale: 1.03,
      };
    case 'mayor':
      return {
        model: 'male-business', // clean-shaven suit & tie matching his real archival portrait
        coat: 0x252a34,
        tie: 0x1b1e24,
        hat: 'boater',
        hairColor: 0x5c4f42,
        skinColor: 0xe6c3aa,
        heightScale: 1.01,
      };
    case 'saddler':
      return {
        model: 'male-sweater', // clean-shaven base + dark mustache, flat cap, cream shirt & leather apron
        coat: 0xd8cdb8,
        pants: 0x3b2f24,
        hat: 'cap',
        hatColor: 0x4b3828,
        apron: 'leather',
        hairColor: 0x4a3525,
        mustache: true,
        skinColor: 0xd1a282,
      };
    case 'clerk':
      return {
        model: 'realistic-suit-01', // Realistic 1925 prototype (Microsoft Rocketbox MIT)
        coat: 0x2a2826,
        tie: 0x1c1a18,
        hat: 'none', // bareheaded with wire-rim spectacles matching portrait
        glasses: true,
        hairColor: 0x3a2e24,
        skinColor: 0xebd0bc,
      };
    case 'usher':
      return {
        model: 'male-business',
        coat: 0x621c24,
        tie: 0xcfa442,
        hat: 'ushercap',
        hatColor: 0x621c24,
        goldTrim: true,
        hairColor: 0x2a2018,
        skinColor: 0xe6c3aa,
      };
    case 'miner':
      return {
        model: 'male-farmer',
        coat: 0x403b36,
        pants: 0x2a2c32,
        hat: 'none', // built-in dark work hat
        hatColor: 0x2c2a28,
        hairColor: 0x362a20,
        mustache: true,
        skinColor: 0xd1a282,
      };
    case 'newsboy':
      return {
        model: 'male-sweater',
        coat: 0x5a5046,
        pants: 0x34363a,
        hat: 'cap',
        hatColor: 0x4c4034,
        paperBag: true,
        hairColor: 0x5a3e28,
        skinColor: 0xebd0bc,
        heightScale: 0.88,
      };
    case 'sodajerk':
      return {
        model: 'male-business',
        coat: 0xf4f0e6,
        tie: 0x1a1a1e,
        hat: 'sodacap',
        apron: 'white',
        hairColor: 0x38281c,
        skinColor: 0xebd0bc,
      };
    case 'librarian':
      return {
        model: 'female-formal',
        coat: 0x2d3542,
        hat: 'none', // model has its own dark bobbed hair
        hairColor: 0x261d18,
        skinColor: 0xebd0bc,
      };
    case 'doctor':
      return {
        model: 'male-business',
        coat: 0x282624,
        tie: 0x1e1c1a,
        hat: 'fedora',
        hatColor: 0x24201c,
        glasses: true,
        hairColor: 0x342820,
        mustache: true,
        skinColor: 0xe6c3aa,
      };
    case 'rea':
      return {
        model: 'male-business', // clean-shaven, light hair, tweed suit matching his archival portrait
        coat: 0x5a5248,
        tie: 0x2a2622,
        hat: 'none',
        hairColor: 0xc8c2b4,
        skinColor: 0xe6c3aa,
      };
    case 'jsmithmoore':
      return {
        model: 'male-business', // clean-shaven, dark hair, suit & tie matching his archival portrait
        coat: 0x4e4840,
        tie: 0x6a6258,
        hat: 'none',
        hairColor: 0x2e241c,
        skinColor: 0xe6c3aa,
        heightScale: 0.99,
      };
    case 'ward':
      return {
        model: 'male-business', // clean-shaven banker matching illustrated portrait
        coat: 0x2c2c30,
        tie: 0x1c1c20,
        hat: 'none',
        hairColor: 0x6a6258,
        skinColor: 0xe6c3aa,
      };
    case 'hart':
      return {
        model: 'male-business', // clean-shaven attorney, thinning gray hair, bow tie matching portrait
        coat: 0x26262a,
        tie: 0x1a1a1e,
        hat: 'none',
        hairColor: 0xb8b2a6,
        skinColor: 0xebd0bc,
        heightScale: 1.0,
      };
    case 'walker':
      return {
        model: 'male-business', // trimmed dark mustache matching illustrated portrait
        coat: 0x30343c,
        tie: 0x3a3030,
        hat: 'none',
        hairColor: 0x2a2018,
        mustache: true,
        skinColor: 0xe6c3aa,
      };
    case 'campbell':
      return {
        model: 'male-business', // clean-shaven merchant, bow tie matching illustrated portrait
        coat: 0x34302a,
        tie: 0x1e1c1a,
        hat: 'none',
        hairColor: 0x3a2c20,
        skinColor: 0xe6c3aa,
      };
    case 'webster':
      return {
        model: 'male-business', // elderly druggist, white hair & white mustache matching portrait
        coat: 0x2a2826,
        tie: 0x1c1a18,
        hat: 'none',
        hairColor: 0xd8d6d0,
        mustache: true,
        skinColor: 0xebd0bc,
        heightScale: 0.98,
      };
    case 'august_cavalli':
      return {
        model: 'male-sweater', // clean-shaven grocer, light shirt & light cap matching the archival photo
        coat: 0xe4dcc8,
        pants: 0xcfc6ae,
        hat: 'cap',
        hatColor: 0xe8e2d2,
        hairColor: 0x3a2c22,
        skinColor: 0xdcb08e,
      };
    case 'netta_cavalli':
      return {
        model: 'female-dress', // dark hair, long-sleeve patterned dress matching the archival photo
        coat: 0xb9a58a,
        hat: 'none',
        hairColor: 0x241a14,
        skinColor: 0xdcb08e,
      };
    case 'vise':
      return {
        model: 'male-business', // clean-shaven physician, dark suit, fedora
        coat: 0x2e2a26,
        tie: 0x1c1a18,
        hat: 'fedora',
        hatColor: 0x2a2622,
        hairColor: 0x2a2018,
        skinColor: 0xe6c3aa,
      };
    case 'seeber':
      return {
        model: 'male-business', // clean-shaven attorney, dark suit, fedora
        coat: 0x33302c,
        tie: 0x2a2220,
        hat: 'fedora',
        hatColor: 0x302a24,
        hairColor: 0x2e241c,
        skinColor: 0xe6c3aa,
      };
    case 'browning':
      return {
        model: 'male-business', // clean-shaven bookseller, bow tie & boater matching portrait
        coat: 0x2c2a28,
        tie: 0x1e1c1a,
        hat: 'boater',
        hairColor: 0x2a2018,
        skinColor: 0xe6c3aa,
      };
    case 'woolworth_shopper':
      return {
        model: 'female-dress',
        coat: 0x6e5a4a,
        hat: 'cloche',
        hatColor: 0x8a7058,
        hairColor: 0x3a281c,
        skinColor: 0xebd0bc,
      };
    case 'capitol_moviegoer':
      return {
        model: 'female-formal',
        coat: 0x4a5248,
        hat: 'cloche',
        hatColor: 0x6a6250,
        hairColor: 0x2e221a,
        skinColor: 0xebd0bc,
      };
    case 'lawn_farmer':
      return {
        model: 'male-farmer', // clean-shaven farmer in work shirt & overalls
        coat: 0x786852,
        pants: 0x38424d,
        hat: 'none',
        hairColor: 0x6a6258,
        skinColor: 0xdcb08e,
      };
    case 'birger':
      return {
        model: 'male-business', // clean-shaven, dark suit/overcoat, fedora matching Wikimedia portrait
        coat: 0x1a1c22,
        tie: 0x3a2228,
        hat: 'fedora',
        hatColor: 0x16161a,
        hairColor: 0x241d18,
        skinColor: 0xe6c3aa,
        heightScale: 1.0,
      };
    default:
      return {
        model: 'male-business',
        coat: spec.coat,
        pants: spec.pants,
        hat: spec.hat,
        hatColor: spec.hatColor,
        hairColor: spec.hairColor,
        skinColor: 0xe6c3aa,
      };
  }
}

export function buildNpc(spec: NpcSpec): BuiltNpc {
  const app = npcAppearanceFor(spec);
  const rig = buildSkeletalRig(app, true);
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
    vx: 0,
    vz: 0,
    yaw: spec.yaw,
    patrolIdx: 0,
    pauseTimer: 2.5,
    lateralOffset: 0,
    onDuskPost: false,
  };
}

export function setNpcTime(npc: BuiltNpc, tod: TimeOfDay): void {
  const isDusk = tod === 'golden' || tod === 'evening';
  if (npc.spec.duskOnly) {
    npc.group.visible = isDusk;
    if (!isDusk) npc.label.visible = false;
  }
  if (npc.spec.duskPos) {
    if (isDusk) {
      npc.onDuskPost = true;
      npc.x = npc.spec.duskPos.x;
      npc.z = npc.spec.duskPos.z;
      npc.yaw = npc.spec.duskPos.yaw;
      npc.vx = 0;
      npc.vz = 0;
      npc.group.position.set(npc.x, npc.spec.duskPos.y ?? 0.42, npc.z);
      npc.group.rotation.y = npc.yaw;
    } else {
      npc.onDuskPost = false;
      npc.x = npc.spec.x;
      npc.z = npc.spec.z;
      npc.yaw = npc.spec.yaw;
      npc.vx = 0;
      npc.vz = 0;
      npc.patrolIdx = 0;
      npc.pauseTimer = 2.0;
      npc.group.position.set(npc.x, npc.spec.y ?? 0.42, npc.z);
      npc.group.rotation.y = npc.yaw;
    }
  }
}

export interface BirgerAssociates {
  group: THREE.Group;
  rigs: Array<{ rig: SkeletalRig; x: number; y: number; z: number }>;
}

/** Two silent associates in dark overcoats & fedoras standing guard beside Charlie Birger's touring car at dusk. */
export function buildBirgerAssociates(): BirgerAssociates {
  const group = new THREE.Group();
  const specs = [
    { x: -49.5, y: 0.5, z: 158.1, yaw: Math.PI - 0.35, coat: 0x1e2026, hatColor: 0x18181c, hairColor: 0x2c241e, scale: 1.02 },
    { x: -39.2, y: 0.5, z: 158.1, yaw: Math.PI + 0.12, coat: 0x262320, hatColor: 0x1c1916, hairColor: 0x382c22, scale: 0.99 },
  ];
  const rigs: Array<{ rig: SkeletalRig; x: number; y: number; z: number }> = [];
  for (const s of specs) {
    const rig = buildSkeletalRig(
      {
        model: 'male-business',
        coat: s.coat,
        tie: 0x1a181a,
        hat: 'fedora',
        hatColor: s.hatColor,
        hairColor: s.hairColor,
        skinColor: 0xd9ae8e,
        heightScale: s.scale,
      },
      false,
    );
    rig.group.position.set(s.x, s.y, s.z);
    rig.group.rotation.y = s.yaw;
    group.add(rig.group);
    rigs.push({ rig, x: s.x, y: s.y, z: s.z });
  }
  return { group, rigs };
}

export function updateBirgerAssociates(crew: BirgerAssociates, dt: number): void {
  for (const item of crew.rigs) {
    tickSkeletalRig(item.rig, dt, false, item.x, item.y, item.z);
  }
}

/**
 * Compute smooth lateral sidestep + speed yield to avoid other NPCs/pedestrians and the player,
 * while keeping the walker strictly on the sidewalk (max lateral offset ±2.4 ft).
 */
function computeAvoidance(
  selfId: string,
  x: number,
  z: number,
  dirX: number,
  dirZ: number,
  currentLat: number,
  dt: number,
  agents: readonly AgentPos[],
  px: number,
  pz: number,
): { lateralOffset: number; speedMult: number } {
  // Right-hand perpendicular vector on the horizontal plane
  const rightX = -dirZ;
  const rightZ = dirX;
  let desiredLat = 0;
  let speedMult = 1.0;

  // Check nearby NPCs & pedestrians (personal space ~3.8 ft)
  for (const a of agents) {
    if (a.id === selfId) continue;
    const dx = a.x - x;
    const dz = a.z - z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.001 || dist > 4.6) continue;

    const ahead = dx * dirX + dz * dirZ;
    const side = dx * rightX + dz * rightZ;

    if (dist < 3.8 && ahead > -1.2) {
      const pushMag = ((3.8 - dist) / 3.8) * 2.2;
      // Steer politely to the right when head-on, or away from whichever side the other person is on
      const pushSign = Math.abs(side) < 0.25 ? 1 : side > 0 ? -1 : 1;
      desiredLat += pushSign * pushMag;

      if (ahead > 0 && dist < 2.35 && Math.abs(side) < 1.1) {
        speedMult = Math.min(speedMult, 0.25);
      }
    }
  }

  // Gentle avoidance around the player (~3.4 ft)
  const pdx = px - x;
  const pdz = pz - z;
  const pdist = Math.hypot(pdx, pdz);
  if (pdist > 0.001 && pdist < 3.6) {
    const pAhead = pdx * dirX + pdz * dirZ;
    const pSide = pdx * rightX + pdz * rightZ;
    if (pAhead > -0.8) {
      const pushMag = ((3.6 - pdist) / 3.6) * 2.3;
      const pushSign = Math.abs(pSide) < 0.25 ? 1 : pSide > 0 ? -1 : 1;
      desiredLat += pushSign * pushMag;
      if (pAhead > 0 && pdist < 2.1 && Math.abs(pSide) < 1.1) {
        speedMult = Math.min(speedMult, 0.18);
      }
    }
  }

  // Clamp strictly to sidewalk corridor width
  desiredLat = Math.max(-2.35, Math.min(2.35, desiredLat));
  const nextLat = currentLat + (desiredLat - currentLat) * Math.min(1, dt * 4.5);
  return { lateralOffset: nextLat, speedMult };
}

export function updateNpc(
  npc: BuiltNpc,
  dt: number,
  _t: number,
  px: number,
  pz: number,
  isTalking: boolean,
  agents: readonly AgentPos[] = [],
): void {
  const distToPlayer = Math.hypot(px - npc.x, pz - npc.z);
  // Pause & smoothly turn to face player when in dialogue (or very close)
  if (isTalking || distToPlayer < 8.5) {
    const faceYaw = Math.atan2(px - npc.x, pz - npc.z);
    npc.yaw = lerpYaw(npc.yaw, faceYaw, Math.min(1, dt * 6));
    npc.group.rotation.y = npc.yaw;
    npc.vx = 0;
    npc.vz = 0;
    tickSkeletalRig(npc.rig, dt, false, npc.x, npc.group.position.y, npc.z, 1.0, isTalking || distToPlayer < 8.5, isTalking);
    return;
  }

  const patrol = npc.onDuskPost ? undefined : npc.spec.patrol;
  if (patrol && patrol.length > 1) {
    if (npc.pauseTimer > 0) {
      npc.pauseTimer -= dt;
      npc.vx = 0;
      npc.vz = 0;
      tickSkeletalRig(npc.rig, dt, false, npc.x, npc.group.position.y, npc.z);
      return;
    }
    const [tx, tz] = patrol[npc.patrolIdx];
    const dx = tx - npc.x;
    const dz = tz - npc.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.5) {
      npc.patrolIdx = (npc.patrolIdx + 1) % patrol.length;
      npc.pauseTimer = 3.5 + (Math.abs(npc.spec.x) % 3);
      npc.vx = 0;
      npc.vz = 0;
      tickSkeletalRig(npc.rig, dt, false, npc.x, npc.group.position.y, npc.z);
      return;
    }

    const dirX = dx / d;
    const dirZ = dz / d;
    const avoid = computeAvoidance(
      'npc:' + npc.spec.id,
      npc.x,
      npc.z,
      dirX,
      dirZ,
      npc.lateralOffset,
      dt,
      agents,
      px,
      pz,
    );
    const prevLat = npc.lateralOffset;
    npc.lateralOffset = avoid.lateralOffset;

    const baseSpeed = 3.2;
    const speed = baseSpeed * avoid.speedMult;
    const step = Math.min(d, speed * dt);
    const rightX = -dirZ;
    const rightZ = dirX;
    const latDelta = npc.lateralOffset - prevLat;

    const moveX = dirX * step + rightX * latDelta;
    const moveZ = dirZ * step + rightZ * latDelta;
    npc.x += moveX;
    npc.z += moveZ;
    npc.vx = dt > 0 ? moveX / dt : 0;
    npc.vz = dt > 0 ? moveZ / dt : 0;

    const targetYaw = Math.atan2(dirX, dirZ);
    npc.yaw = lerpYaw(npc.yaw, targetYaw, Math.min(1, dt * 5));
    npc.group.position.x = npc.x;
    npc.group.position.z = npc.z;
    npc.group.rotation.y = npc.yaw;
    tickSkeletalRig(npc.rig, dt, speed > 0.4, npc.x, npc.group.position.y, npc.z, speed / 3.4);
  } else {
    const idleYaw = npc.onDuskPost && npc.spec.duskPos ? npc.spec.duskPos.yaw : npc.spec.yaw;
    npc.yaw = lerpYaw(npc.yaw, idleYaw, Math.min(1, dt * 3));
    npc.group.rotation.y = npc.yaw;
    npc.vx = 0;
    npc.vz = 0;
    tickSkeletalRig(npc.rig, dt, false, npc.x, npc.group.position.y, npc.z);
  }
}

// ============================================================================
// Shifting Daylight vs. Evening Sidewalk Crowds (20 rigged 1925 pedestrians)
// ~45% women in 1925 dresses & cloche hats, plus 3 Benton High "B" varsity sweater students
// Strictly on outer storefront sidewalks (y = 0.50) or courthouse perimeter walks (y = 0.42)
// ============================================================================
export function buildCrowd(): CrowdSystem {
  const group = new THREE.Group();
  const pedestrians: Pedestrian[] = [];

  const skin = (i: number) => BENTON_1925_SKIN_TONES[i % BENTON_1925_SKIN_TONES.length];

  const defs: Array<{
    schedule: CrowdSchedule;
    y: number;
    speed: number;
    path: ReadonlyArray<readonly [number, number]>;
    app: CharacterAppearance;
  }> = [
    // ---- REALISTIC 1925 PROTOTYPE WALKING GENTLEMAN (Courthouse South Lawn Walk) ----
    {
      schedule: 'both', y: 0.42, speed: 3.35,
      path: [[-18, 138], [68, 138], [-68, 138], [-18, 138]],
      app: {
        model: 'realistic-suit-03',
        coat: 0x3a3832,
        hat: 'fedora',
        hatColor: 0x2c2824,
        hairColor: 0x3a2c20,
        skinColor: skin(1),
      },
    },

    // ---- ALL-DAY STROLLERS ('both', 8 pedestrians: 4 women, 2 Benton High "B" students, 2 men) ----
    {
      schedule: 'both', y: 0.5, speed: 3.5,
      path: [[-140, -148.0], [-42, -148.0], [-140, -148.0]],
      app: {
        model: 'male-business', coat: 0x3b352c, tie: 0x4a2424, hat: 'boater',
        hairColor: 0x4a3828, mustache: true, skinColor: skin(0),
      },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.3,
      path: [[30, -148.0], [136, -148.0], [30, -148.0]],
      app: {
        model: 'female-dress', coat: 0x6b3242, hat: 'cloche', hatColor: 0x7e4252,
        hairColor: 0x4a3020, skinColor: skin(1),
      },
    },
    // Benton High Maroons "B" varsity sweater student #1 (South Side near Woolworth/Saddlery)
    {
      schedule: 'both', y: 0.5, speed: 3.6,
      path: [[-132, 162.3], [-32, 162.3], [-132, 162.3]],
      app: {
        model: 'male-sweater', coat: 0x6b1420, pants: 0x2f2b26, hat: 'cap', hatColor: 0x58121b,
        varsityB: true, hairColor: 0x4c3624, skinColor: skin(0), heightScale: 0.96,
      },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.3,
      path: [[48, 162.3], [142, 162.3], [48, 162.3]],
      app: {
        model: 'female-formal', coat: 0x355246, hat: 'cloche', hatColor: 0x2a4238,
        hairColor: 0x6b3a24, skinColor: skin(2),
      },
    },
    // Benton High Maroons "B" varsity sweater student #2 (West Side outside Woolworth's & Christy's)
    {
      schedule: 'both', y: 0.5, speed: 3.7,
      path: [[-155.6, -134], [-155.6, -24], [-155.6, -134]],
      app: {
        model: 'male-sweater', coat: 0x6b1420, pants: 0x34302c, hat: 'none',
        varsityB: true, hairColor: 0x6e4e2e, skinColor: skin(1), heightScale: 0.95,
      },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.2,
      path: [[-155.6, -28], [-155.6, -128], [-155.6, -28]],
      app: {
        model: 'female-dress', coat: 0x2e4058, hat: 'cloche', hatColor: 0x3c506a,
        hairColor: 0x362418, skinColor: skin(0),
      },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.5,
      path: [[155.2, 46], [155.2, 144], [155.2, 46]],
      app: {
        model: 'male-suit', coat: 0x343038, pants: 0x28262c, hat: 'fedora', hatColor: 0x2a282c,
        hairColor: 0xb8b6b0, mustache: true, skinColor: skin(2),
      },
    },
    {
      schedule: 'both', y: 0.42, speed: 3.1,
      path: [[-88, 138], [88, 138], [-88, 138]],
      app: {
        model: 'female-formal', coat: 0x8c5662, hat: 'cloche', hatColor: 0x9e6874,
        hairColor: 0x7c5c34, skinColor: skin(0),
      },
    },

    // ---- DAYTIME SHOPPERS, FARMERS & BENTON HIGH STUDENT ('day', 6 pedestrians: 2 women, 1 BHS student, 3 men) ----
    {
      schedule: 'day', y: 0.5, speed: 3.2,
      path: [[-155.6, 48], [-155.6, 144], [-155.6, 48]],
      app: {
        model: 'male-farmer', coat: 0x786852, pants: 0x38424d, hat: 'none', hatColor: 0x9c8b6a,
        mustache: true, skinColor: skin(4),
      },
    },
    {
      schedule: 'day', y: 0.5, speed: 3.1,
      path: [[155.2, -132], [155.2, -34], [155.2, -132]],
      app: {
        model: 'female-dress', coat: 0xc2b294, hat: 'cloche', hatColor: 0xa69474,
        hairColor: 0x5c3e26, skinColor: skin(1),
      },
    },
    // Benton High Maroons "B" varsity sweater student #3 (Courthouse South Lawn Walk)
    {
      schedule: 'day', y: 0.42, speed: 3.5,
      path: [[92, 138], [-92, 138], [92, 138]],
      app: {
        model: 'male-sweater', coat: 0x6b1420, pants: 0x2c2824, hat: 'cap', hatColor: 0x423830,
        varsityB: true, hairColor: 0x3c2a1c, skinColor: skin(2), heightScale: 0.94,
      },
    },
    {
      schedule: 'day', y: 0.42, speed: 3.3,
      path: [[-110, -119], [110, -119], [-110, -119]],
      app: {
        model: 'male-business', coat: 0x463d34, tie: 0x263242, hat: 'fedora', hatColor: 0x322b24,
        hairColor: 0x423224, skinColor: skin(3),
      },
    },
    {
      schedule: 'day', y: 0.5, speed: 3.1,
      path: [[-112, 162.3], [-48, 162.3], [-112, 162.3]],
      app: {
        model: 'male-farmer', coat: 0x645848, pants: 0x323a44, hat: 'none', hatColor: 0x8a7a5e,
        skinColor: skin(4),
      },
    },
    {
      schedule: 'day', y: 0.5, speed: 3.0,
      path: [[105, -148.0], [30, -148.0], [105, -148.0]],
      app: {
        model: 'female-formal', coat: 0x44586a, hat: 'cloche', hatColor: 0x344656,
        hairColor: 0x8a6c3e, skinColor: skin(0),
      },
    },

    // ---- EVENING THEATREGOERS & STROLLING COUPLES ('evening', 6 pedestrians: 3 women, 3 men) ----
    {
      schedule: 'evening', y: 0.5, speed: 3.3,
      path: [[158, 162.3], [218, 162.3], [158, 162.3]],
      app: {
        model: 'male-business', coat: 0x1e2028, tie: 0x5c1e26, hat: 'fedora', hatColor: 0x1a1a20,
        hairColor: 0x32261c, skinColor: skin(0),
      },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.3,
      path: [[161, 164.0], [221, 164.0], [161, 164.0]],
      app: {
        model: 'female-formal', coat: 0x7c2a3e, hat: 'cloche', hatColor: 0x94384e,
        hairColor: 0x4c2c1c, skinColor: skin(1),
      },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.1,
      path: [[155.2, 72], [155.2, 158], [186, 162.3], [155.2, 158], [155.2, 72]],
      app: {
        model: 'male-suit', coat: 0x262834, pants: 0x1e202a, hat: 'boater',
        hairColor: 0x9c9892, mustache: true, skinColor: skin(2),
      },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.0,
      path: [[72, 162.3], [178, 162.3], [72, 162.3]],
      app: {
        model: 'female-dress', coat: 0x2c425c, hat: 'cloche', hatColor: 0x3e5672,
        hairColor: 0x6c4c2a, skinColor: skin(0),
      },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.2,
      path: [[198, 162.3], [226, 162.3], [198, 162.3]],
      app: {
        model: 'male-business', coat: 0x2c2420, tie: 0x3a2e26, hat: 'fedora', hatColor: 0x241e1a,
        hairColor: 0x4a3828, skinColor: skin(1),
      },
    },
    {
      schedule: 'evening', y: 0.42, speed: 2.9,
      path: [[-70, 138], [70, 138], [-70, 138]],
      app: {
        model: 'female-formal', coat: 0x56385a, hat: 'cloche', hatColor: 0x6c4a70,
        hairColor: 0x3a281e, skinColor: skin(0),
      },
    },
  ];

  defs.forEach((d, idx) => {
    const id = `ped:${idx}`;
    const isStudent = Boolean(d.app.varsityB);
    const isWoman = d.app.model === 'female-dress' || d.app.model === 'female-formal';
    const isFarmer = d.app.model === 'male-farmer';
    const displayName = isStudent
      ? 'Benton High Student'
      : d.schedule === 'evening'
        ? isWoman
          ? 'Evening Theatregoer'
          : 'Evening Stroller'
        : isFarmer
          ? 'Franklin County Farmer'
          : isWoman
            ? 'Benton Shopper'
            : 'Benton Townsfolk';
    const role = isStudent
      ? 'Benton High Maroons · Public Square'
      : d.schedule === 'evening'
        ? '1925 Evening · Public Square'
        : isFarmer
          ? 'Franklin County · Market Day'
          : 'Benton Resident · Public Square';

    const rig = buildSkeletalRig(d.app, true);
    const [sx, sz] = d.path[0];
    const [nx, nz] = d.path[1] ?? d.path[0];
    const f = ((idx * 0.29) % 0.82) + 0.08;
    const x = sx + (nx - sx) * f;
    const z = sz + (nz - sz) * f;
    const yaw = Math.atan2(nx - sx, nz - sz);

    rig.group.position.set(x, d.y, z);
    rig.group.rotation.y = yaw;
    rig.group.userData = { pedestrianId: id };
    group.add(rig.group);

    pedestrians.push({
      id,
      displayName,
      role,
      isStudent,
      rig,
      schedule: d.schedule,
      path: d.path,
      y: d.y,
      segIdx: 1,
      speed: d.speed,
      pauseTimer: 0,
      x,
      z,
      vx: 0,
      vz: 0,
      yaw,
      lateralOffset: 0,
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

export function updateCrowd(
  sys: CrowdSystem,
  dt: number,
  t: number,
  px = 9999,
  pz = 9999,
  extraAgents: readonly AgentPos[] = [],
  activePedestrianId: string | null = null,
): void {
  // Build combined list of active agents (pedestrians + named NPCs) for collision avoidance
  const agents: AgentPos[] = [...extraAgents];
  for (const p of sys.pedestrians) {
    if (!p.rig.group.visible) continue;
    agents.push({ id: p.id, x: p.x, z: p.z, vx: p.vx, vz: p.vz });
  }

  for (const p of sys.pedestrians) {
    if (!p.rig.group.visible) continue;
    // Pause & smoothly turn to face the player when chatting
    if (activePedestrianId === p.id) {
      const faceYaw = Math.atan2(px - p.x, pz - p.z);
      p.yaw = lerpYaw(p.yaw, faceYaw, Math.min(1, dt * 6));
      p.rig.group.rotation.y = p.yaw;
      p.vx = 0;
      p.vz = 0;
      tickSkeletalRig(p.rig, dt, false, p.x, p.y, p.z, 1.0, true);
      continue;
    }
    if (p.pauseTimer > 0) {
      p.pauseTimer -= dt;
      p.vx = 0;
      p.vz = 0;
      tickSkeletalRig(p.rig, dt, false, p.x, p.y, p.z);
      continue;
    }

    const [tx, tz] = p.path[p.segIdx];
    const dx = tx - p.x;
    const dz = tz - p.z;
    const d = Math.hypot(dx, dz);

    if (d < 0.7) {
      p.segIdx = (p.segIdx + 1) % p.path.length;
      p.pauseTimer = Math.abs(Math.sin(t + p.x)) > 0.68 ? 2.1 : 0.25;
      p.vx = 0;
      p.vz = 0;
      tickSkeletalRig(p.rig, dt, false, p.x, p.y, p.z);
      continue;
    }

    const dirX = dx / d;
    const dirZ = dz / d;
    const avoid = computeAvoidance(
      p.id,
      p.x,
      p.z,
      dirX,
      dirZ,
      p.lateralOffset,
      dt,
      agents,
      px,
      pz,
    );

    const prevLat = p.lateralOffset;
    p.lateralOffset = avoid.lateralOffset;

    const effSpeed = p.speed * avoid.speedMult;
    const step = Math.min(d, effSpeed * dt);
    const rightX = -dirZ;
    const rightZ = dirX;
    const latDelta = p.lateralOffset - prevLat;

    const moveX = dirX * step + rightX * latDelta;
    const moveZ = dirZ * step + rightZ * latDelta;

    p.x += moveX;
    p.z += moveZ;
    p.vx = dt > 0 ? moveX / dt : 0;
    p.vz = dt > 0 ? moveZ / dt : 0;

    const targetYaw = Math.atan2(dirX, dirZ);
    p.yaw = lerpYaw(p.yaw, targetYaw, Math.min(1, dt * 6));

    p.rig.group.position.set(p.x, p.y, p.z);
    p.rig.group.rotation.y = p.yaw;
    tickSkeletalRig(p.rig, dt, effSpeed > 0.4, p.x, p.y, p.z, effSpeed / 3.4);
  }
}


// ============================================================================
// Realistic Seated 1925 Driver for MOVING Ford Model Ts (parked cars stay empty)
// ============================================================================
export interface RealisticDriverStyle {
  model: 'realistic-suit-01' | 'realistic-suit-03';
  hat: 'fedora' | 'cap';
  hatColor: number;
}

export interface BuiltDriver {
  group: THREE.Group;
  update: (dt: number) => void;
}

/**
 * Aim a bone's primary child axis toward a world-space target position.
 * Works cleanly on 3ds Max Biped bones regardless of their local axis convention.
 */
function aimBoneTowardWorld(
  bone: THREE.Object3D,
  childBone: THREE.Object3D,
  targetWorld: THREE.Vector3,
): void {
  bone.updateMatrixWorld(true);
  const bonePos = new THREE.Vector3();
  const childPos = new THREE.Vector3();
  bone.getWorldPosition(bonePos);
  childBone.getWorldPosition(childPos);

  const curDir = childPos.sub(bonePos).normalize();
  const wantDir = targetWorld.clone().sub(bonePos).normalize();
  if (curDir.lengthSq() < 1e-6 || wantDir.lengthSq() < 1e-6) return;

  const deltaWorld = new THREE.Quaternion().setFromUnitVectors(curDir, wantDir);
  const parentWorldQ = new THREE.Quaternion();
  if (bone.parent) {
    bone.parent.getWorldQuaternion(parentWorldQ);
  }
  const curWorldQ = new THREE.Quaternion();
  bone.getWorldQuaternion(curWorldQ);
  const nextWorldQ = deltaWorld.multiply(curWorldQ);
  bone.quaternion.copy(parentWorldQ.invert().multiply(nextWorldQ));
  bone.updateMatrixWorld(true);
}

/**
 * Build a realistic period-dressed seated driver inside a MOVING 1925 Model T.
 * Uses the cached Rocketbox suit model & sit_chair_idle clip (with arm tracks stripped)
 * so torso/head have subtle natural breathing while both hands grip the steering wheel.
 */
export function buildRealisticDriver(style: RealisticDriverStyle): BuiltDriver {
  const group = new THREE.Group();
  let mixer: THREE.AnimationMixer | null = null;
  let animAccum = 0;

  // Steering wheel rim targets in Model T local space (+X forward, Z < 0 left-hand drive)
  // Matches model-t.glb mat19 steering wheel at (X=-0.12, Y=4.30, Z=-0.69)
  const wheelLeftLocal = new THREE.Vector3(-0.18, 4.38, -1.06);
  const wheelRightLocal = new THREE.Vector3(-0.18, 4.38, -0.32);

  let lUpper: THREE.Object3D | null = null;
  let lFore: THREE.Object3D | null = null;
  let lHand: THREE.Object3D | null = null;
  let rUpper: THREE.Object3D | null = null;
  let rFore: THREE.Object3D | null = null;
  let rHand: THREE.Object3D | null = null;

  const poseHandsOnWheel = () => {
    if (!lUpper || !lFore || !lHand || !rUpper || !rFore || !rHand) return;
    group.updateMatrixWorld(true);
    const lTarget = wheelLeftLocal.clone().applyMatrix4(group.matrixWorld);
    const rTarget = wheelRightLocal.clone().applyMatrix4(group.matrixWorld);

    // Mid-elbow bend targets slightly outward & down for a natural driving grip
    const lElbowTarget = new THREE.Vector3(-0.98, 4.02, -1.24).applyMatrix4(group.matrixWorld);
    const rElbowTarget = new THREE.Vector3(-0.98, 4.02, -0.14).applyMatrix4(group.matrixWorld);

    aimBoneTowardWorld(lUpper, lFore, lElbowTarget);
    aimBoneTowardWorld(lFore, lHand, lTarget);
    aimBoneTowardWorld(rUpper, rFore, rElbowTarget);
    aimBoneTowardWorld(rFore, rHand, rTarget);
  };

  const meta = MODEL_META[style.model];
  void Promise.all([loadHumanModel(style.model), loadRocketboxMaleAnims()]).then(
    ([gltf, animGltf]) => {
      const clone = SkeletonUtils.clone(gltf.scene);
      polishRealisticMaterials(clone);

      clone.updateMatrixWorld(true);
      let restPelvisY = ROCKETBOX_MALE_REF_PELVIS_Y;
      const pelvisBone = findRocketboxBone(clone, 'Pelvis');
      if (pelvisBone) {
        const pv = new THREE.Vector3();
        pelvisBone.getWorldPosition(pv);
        if (pv.y > 0.2) restPelvisY = pv.y;
      }

      const m = new THREE.AnimationMixer(clone);
      const rawSit =
        animGltf.animations.find((c) => c.name === 'sit_chair_idle') ??
        animGltf.animations.find((c) => c.name === 'idle');
      if (rawSit) {
        const sitClip = prepareRocketboxClip(rawSit, restPelvisY, false, true);
        const action = m.clipAction(sitClip);
        action.play();
        action.time = Math.random() * sitClip.duration;
        m.update(0.01);
      }

      // Scale character to realistic ~5.65 ft (1.72 m -> 3.28 ft/m) seated inside Model T cabin
      const scale = 3.18;
      const seatWrapper = new THREE.Group();
      seatWrapper.scale.setScalar(scale);
      // Face +X (Model T forward) and sit on left-hand driver seat (Z = -0.69)
      // In sit_chair_idle, pelvis is at y ~0.59 m -> 1.88 ft; lifting by 1.38 puts head at ~5.55 ft (center of window!)
      seatWrapper.rotation.y = Math.PI / 2;
      seatWrapper.position.set(-1.68, 1.24, -0.69);
      seatWrapper.add(clone);
      group.add(seatWrapper);

      // Attach period 1925 cap or fedora to driver's head
      seatWrapper.updateMatrixWorld(true);
      const headBone = findRocketboxBone(clone, 'Head');
      if (headBone) {
        const headPos = new THREE.Vector3();
        headBone.getWorldPosition(headPos);
        const headCenter = headPos.clone();
        headCenter.y += meta.headCenterYOffset * 0.96;
        const headAnchor = makeBoneAnchor(headBone, headCenter, group);
        addPeriodHat(
          headAnchor,
          {
            model: style.model,
            coat: 0x2c2a26,
            hat: style.hat,
            hatColor: style.hatColor,
            skinColor: 0xe6c3aa,
          },
          meta,
          0.17,
        );
      }

      lUpper = findRocketboxBone(clone, 'L UpperArm');
      lFore = findRocketboxBone(clone, 'L Forearm');
      lHand = findRocketboxBone(clone, 'L Hand');
      rUpper = findRocketboxBone(clone, 'R UpperArm');
      rFore = findRocketboxBone(clone, 'R Forearm');
      rHand = findRocketboxBone(clone, 'R Hand');

      poseHandsOnWheel();
      mixer = m;
    },
  );

  return {
    group,
    update(dt: number) {
      if (!mixer) return;
      animAccum += dt;
      if (animAccum < 1 / 20) return; // gentle 20 Hz update for mobile Safari efficiency
      mixer.update(animAccum * 0.55);
      animAccum = 0;
      poseHandsOnWheel();
    },
  };
}
