import * as THREE from 'three';
import { LAYOUT } from '../data/layout';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { assetUrl } from '../assetUrl';
import { applyMobileTextureBudget, TIER_BUDGET } from './deviceProfile';
import type { HatStyle, NpcSpec } from '../data/npcs';
import type { TimeOfDay } from './atmosphere';
import { restyleRunnels } from './runnelsAppearance';
import { restyleChronicler } from './chroniclerAppearance';
import { restyleDorris } from './dorrisAppearance';
import { addFittedHair, addReaHair, restyleMartin, type FittedHair } from './squareGentlemanAppearance';
import {
  angleDiff,
  attachIdlePose,
  createIdlePoseState,
  findConversationPartner,
  hash01,
  stepIdlePose,
  turnYaw,
  updateOutdoorLife,
  type IdlePoseState,
  type LifeState,
} from './npcLife';
import { tuckHairUnderHat } from './hatFit';

export type HumanModelKey =
  | 'suit-01'
  | 'suit-02'
  | 'suit-03'
  | 'waistcoat-04'
  | 'shirt-06'
  | 'sweater-02'
  | 'workwear-14'
  | 'woman-suit-03'
  | 'woman-dress-02'
  | 'woman-coat-11';

interface ModelMeta {
  path: string;
  gender: 'male' | 'female';
  targetHeight: number; // feet
  headRadius: number; // approx head radius in world feet
  headCenterYOffset: number; // from Head bone up to head center (world feet)
  faceZ: number; // forward distance from Head bone to face front (world feet)
  chestZ: number; // forward distance from Spine2 bone to chest front (world feet)
  chestYOffset: number; // vertical offset on Spine2 bone (world feet)
  // Exact measured Bip01_Head-relative coordinates (in world feet at heightScale=1):
  hatBaseY: number;     // Y above Head bone where sweatband/brim sits (just above brow/temples)
  hatCenterZ: number;   // Z center of cranium at hatband height
  hatRx: number;        // cranium half-width at hatband height
  hatRz: number;        // cranium half-depth at hatband height
  hatCrownTopY: number; // max Y of hair above Head bone (crown must clear this)
  eyeY: number;         // eye level Y above Head bone
  eyeZ: number;         // front Z for spectacles (just clear of nose bridge/brow)
  eyeSpread: number;    // half-distance between lens centers
  lipY: number;         // upper-lip philtrum Y above Head bone (right below nostrils)
  lipZ: number;         // upper-lip front Z
}

const MODEL_META: Record<HumanModelKey, ModelMeta> = {
  'suit-01': {
    path: 'models/human-realistic-suit-01.glb',
    gender: 'male',
    targetHeight: 5.88,
    headRadius: 0.29,
    headCenterYOffset: 0.44,
    faceZ: 0.41,
    chestZ: 0.42,
    chestYOffset: 0.14,
    hatBaseY: 0.46,
    hatCenterZ: 0.015,
    hatRx: 0.295,
    hatRz: 0.368,
    hatCrownTopY: 0.715,
    eyeY: 0.30,
    eyeZ: 0.435,
    eyeSpread: 0.105,
    lipY: 0.145,
    lipZ: 0.422,
  },
  'suit-02': {
    path: 'models/human-realistic-suit-02.glb',
    gender: 'male',
    targetHeight: 5.86,
    headRadius: 0.27,
    headCenterYOffset: 0.44,
    faceZ: 0.39,
    chestZ: 0.42,
    chestYOffset: 0.14,
    hatBaseY: 0.47,
    hatCenterZ: 0.030,
    hatRx: 0.270,
    hatRz: 0.335,
    hatCrownTopY: 0.760,
    eyeY: 0.30,
    eyeZ: 0.405,
    eyeSpread: 0.102,
    lipY: 0.137,
    lipZ: 0.398,
  },
  'suit-03': {
    path: 'models/human-realistic-suit-03.glb',
    gender: 'male',
    targetHeight: 5.90,
    headRadius: 0.275,
    headCenterYOffset: 0.44,
    faceZ: 0.40,
    chestZ: 0.42,
    chestYOffset: 0.14,
    hatBaseY: 0.47,
    hatCenterZ: 0.032,
    hatRx: 0.274,
    hatRz: 0.342,
    hatCrownTopY: 0.755,
    eyeY: 0.30,
    eyeZ: 0.415,
    eyeSpread: 0.102,
    lipY: 0.136,
    lipZ: 0.408,
  },
  'waistcoat-04': {
    path: 'models/human-realistic-waistcoat-04.glb',
    gender: 'male',
    targetHeight: 5.84,
    headRadius: 0.27,
    headCenterYOffset: 0.44,
    faceZ: 0.40,
    chestZ: 0.41,
    chestYOffset: 0.14,
    hatBaseY: 0.445,
    hatCenterZ: 0.038,
    hatRx: 0.268,
    hatRz: 0.334,
    hatCrownTopY: 0.695,
    eyeY: 0.295,
    eyeZ: 0.420,
    eyeSpread: 0.104,
    lipY: 0.145,
    lipZ: 0.408,
  },
  'shirt-06': {
    path: 'models/human-realistic-shirt-06.glb',
    gender: 'male',
    targetHeight: 5.82,
    headRadius: 0.29,
    headCenterYOffset: 0.43,
    faceZ: 0.41,
    chestZ: 0.40,
    chestYOffset: 0.14,
    hatBaseY: 0.455,
    hatCenterZ: 0.012,
    hatRx: 0.292,
    hatRz: 0.358,
    hatCrownTopY: 0.720,
    eyeY: 0.295,
    eyeZ: 0.425,
    eyeSpread: 0.104,
    lipY: 0.145,
    lipZ: 0.418,
  },
  'sweater-02': {
    path: 'models/human-realistic-sweater-02.glb',
    gender: 'male',
    targetHeight: 5.76,
    headRadius: 0.295,
    headCenterYOffset: 0.43,
    faceZ: 0.40,
    chestZ: 0.40,
    chestYOffset: 0.14,
    hatBaseY: 0.465,
    hatCenterZ: 0.008,
    hatRx: 0.298,
    hatRz: 0.352,
    hatCrownTopY: 0.748,
    eyeY: 0.295,
    eyeZ: 0.415,
    eyeSpread: 0.104,
    lipY: 0.145,
    lipZ: 0.410,
  },
  'workwear-14': {
    path: 'models/human-realistic-workwear-14.glb',
    gender: 'male',
    targetHeight: 5.84,
    headRadius: 0.268,
    headCenterYOffset: 0.44,
    faceZ: 0.41,
    chestZ: 0.41,
    chestYOffset: 0.14,
    hatBaseY: 0.435,
    hatCenterZ: 0.038,
    hatRx: 0.265,
    hatRz: 0.334,
    hatCrownTopY: 0.682,
    eyeY: 0.295,
    eyeZ: 0.430,
    eyeSpread: 0.104,
    lipY: 0.145,
    lipZ: 0.415,
  },
  'woman-suit-03': {
    path: 'models/human-realistic-woman-suit-03.glb',
    gender: 'female',
    targetHeight: 5.44,
    headRadius: 0.265,
    headCenterYOffset: 0.40,
    faceZ: 0.38,
    chestZ: 0.35,
    chestYOffset: 0.12,
    hatBaseY: 0.435,
    hatCenterZ: 0.048,
    hatRx: 0.275,
    hatRz: 0.358,
    hatCrownTopY: 0.695,
    eyeY: 0.275,
    eyeZ: 0.402,
    eyeSpread: 0.095,
    lipY: 0.125,
    lipZ: 0.398,
  },
  'woman-dress-02': {
    path: 'models/human-realistic-woman-dress-02.glb',
    gender: 'female',
    targetHeight: 5.42,
    headRadius: 0.26,
    headCenterYOffset: 0.40,
    faceZ: 0.36,
    chestZ: 0.35,
    chestYOffset: 0.12,
    hatBaseY: 0.425,
    hatCenterZ: 0.048,
    hatRx: 0.272,
    hatRz: 0.362,
    hatCrownTopY: 0.660,
    eyeY: 0.270,
    eyeZ: 0.382,
    eyeSpread: 0.094,
    lipY: 0.125,
    lipZ: 0.368,
  },
  'woman-coat-11': {
    path: 'models/human-realistic-woman-coat-11.glb',
    gender: 'female',
    targetHeight: 5.46,
    headRadius: 0.275,
    headCenterYOffset: 0.40,
    faceZ: 0.34,
    chestZ: 0.35,
    chestYOffset: 0.12,
    hatBaseY: 0.430,
    hatCenterZ: 0.045,
    hatRx: 0.290,
    hatRz: 0.375,
    hatCrownTopY: 0.682,
    eyeY: 0.270,
    eyeZ: 0.360,
    eyeSpread: 0.095,
    lipY: 0.125,
    lipZ: 0.362,
  },
};

const gltfLoader = new GLTFLoader();
gltfLoader.setMeshoptDecoder(MeshoptDecoder);
const modelCache = new Map<HumanModelKey, Promise<GLTF>>();
let rocketboxMaleAnimsCache: Promise<GLTF> | null = null;
let rocketboxFemaleAnimsCache: Promise<GLTF> | null = null;

function loadHumanModel(key: HumanModelKey): Promise<GLTF> {
  let p = modelCache.get(key);
  if (!p) {
    p = gltfLoader.loadAsync(assetUrl(MODEL_META[key].path));
    modelCache.set(key, p);
  }
  return p;
}

function loadRocketboxAnims(gender: 'male' | 'female'): Promise<GLTF> {
  if (gender === 'female') {
    if (!rocketboxFemaleAnimsCache) {
      rocketboxFemaleAnimsCache = gltfLoader.loadAsync(assetUrl('models/rocketbox-anims-female.glb'));
    }
    return rocketboxFemaleAnimsCache;
  }
  if (!rocketboxMaleAnimsCache) {
    rocketboxMaleAnimsCache = gltfLoader.loadAsync(assetUrl('models/rocketbox-anims-male.glb'));
  }
  return rocketboxMaleAnimsCache;
}

const ROCKETBOX_MALE_REF_PELVIS_Y = 0.8952;
const ROCKETBOX_FEMALE_REF_PELVIS_Y = 0.9233;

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
  refPelvisY: number,
  stripXZ: boolean,
  stripArms = false,
): THREE.AnimationClip {
  const pelvisScale = avatarRestPelvisY > 0.2 ? avatarRestPelvisY / refPelvisY : 1;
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

// ============================================================================
// Photorealistic 1925 Wardrobe Recoloring for Microsoft Rocketbox Body Atlases
// ============================================================================
const tintedBodyTexCache = new Map<string, THREE.CanvasTexture>();

function isSkinPixel(r: number, g: number, b: number): boolean {
  return r > 125 && g > 70 && r > g * 1.07 && g > b * 1.04 && (r - b) > 22;
}

/**
 * Bake a 1925 Benton High Maroons ribbed-knit letterman sweater texture onto
 * Male_Adult_02's m003_body atlas: maroon torso & sleeves + cream collar, cuffs,
 * and bottom hem, leaving trousers, leather shoes, and hands photorealistic.
 */
function getBentonHighSweaterTexture(baseTex: THREE.Texture): THREE.CanvasTexture | null {
  const cacheKey = `bhs-sweater:${baseTex.uuid}`;
  const cached = tintedBodyTexCache.get(cacheKey);
  if (cached) return cached;

  const img = baseTex.image as CanvasImageSource & { width?: number; height?: number };
  if (!img || !img.width || !img.height) return null;

  const size = TIER_BUDGET.peopleTexDim;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;

  // Target Benton High Maroon & vintage cream trim
  const mR = 114, mG = 22, mB = 34;
  const cR = 238, cG = 226, cB = 198;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Leave hands & shoes untouched
      if (v >= 0.84) continue;

      const inTorso = u >= 0.285 && u <= 0.715 && v >= 0.045 && v <= 0.835;
      const inSleeve = (u < 0.29 || u > 0.71) && v >= 0.415 && v < 0.838;
      if (!inTorso && !inSleeve) continue;

      const idx = (y * size + x) * 4;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];

      // Preserve dark V-neck inner shirt / background
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      if (lum < 0.18) continue;
      // Preserve skin inside V-neck cutout if any
      if (u > 0.44 && u < 0.56 && v > 0.39 && v < 0.51 && lum < 0.42) continue;

      // Cream trim regions: sleeve cuffs, bottom hem (both front/back edges), and V-neck border
      const isCuff = inSleeve && v >= 0.785 && v <= 0.835;
      const isHem = inTorso && ((v >= 0.06 && v <= 0.095) || (v >= 0.78 && v <= 0.818));
      const du = (u - 0.50) / 0.062;
      const dv = (v - 0.448) / 0.056;
      const neckDist = Math.hypot(du, dv);
      const isCollar = inTorso && neckDist >= 0.85 && neckDist <= 1.24;

      const shade = Math.min(1.22, Math.max(0.32, lum / 0.68));
      if (isCuff || isHem || isCollar) {
        d[idx] = Math.min(255, Math.round(cR * shade));
        d[idx + 1] = Math.min(255, Math.round(cG * shade));
        d[idx + 2] = Math.min(255, Math.round(cB * shade));
      } else {
        d[idx] = Math.min(255, Math.round(mR * shade));
        d[idx + 1] = Math.min(255, Math.round(mG * shade));
        d[idx + 2] = Math.min(255, Math.round(mB * shade));
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = baseTex.flipY;
  tex.needsUpdate = true;
  tintedBodyTexCache.set(cacheKey, tex);
  return tex;
}

/**
 * Skin-safe, luminance-preserving 1925 garment tint for Rocketbox body atlases.
 * Keeps hands, necks, and legs natural while giving coats, suits, and 1920s dresses
 * rich muted period color variety.
 */
function getTintedBodyTexture(
  baseTex: THREE.Texture,
  tintHex: number,
  strength: number,
  model: HumanModelKey,
): THREE.CanvasTexture | null {
  const cacheKey = `${baseTex.uuid}:${tintHex.toString(16)}:${strength.toFixed(2)}:${model}`;
  const cached = tintedBodyTexCache.get(cacheKey);
  if (cached) return cached;

  const img = baseTex.image as CanvasImageSource & { width?: number; height?: number };
  if (!img || !img.width || !img.height) return null;

  const size = TIER_BUDGET.peopleTexDim;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;

  const tR = (tintHex >> 16) & 0xff;
  const tG = (tintHex >> 8) & 0xff;
  const tB = tintHex & 0xff;
  const isFemale = MODEL_META[model].gender === 'female';

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Protect hand & bare-leg UV corners on Rocketbox body atlases
      if (isFemale) {
        if ((u < 0.28 || u > 0.72) && (v < 0.25 || v > 0.72)) continue;
      } else {
        if (v >= 0.84) continue;
      }

      const idx = (y * size + x) * 4;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];

      // Skip background black and natural skin tones
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      if (lum < 0.05) continue;
      if (isSkinPixel(r, g, b)) continue;

      // For Female_Adult_02, shift the blue skirt panels strongly into muted 1925 wool
      const isDress02Skirt = model === 'woman-dress-02' && (u < 0.30 || u > 0.70) && v >= 0.50 && v <= 0.76;
      const s = isDress02Skirt ? Math.min(0.85, strength + 0.28) : strength;

      // Luminance-preserving tint so folds, seams, and fabric weave stay crisp
      const factor = Math.min(1.35, Math.max(0.28, lum / 0.52));
      const nr = Math.min(255, tR * factor);
      const ng = Math.min(255, tG * factor);
      const nb = Math.min(255, tB * factor);

      d[idx] = Math.round(r * (1 - s) + nr * s);
      d[idx + 1] = Math.round(g * (1 - s) + ng * s);
      d[idx + 2] = Math.round(b * (1 - s) + nb * s);
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = baseTex.flipY;
  tex.needsUpdate = true;
  tintedBodyTexCache.set(cacheKey, tex);
  return tex;
}

/**
 * Tune Rocketbox PBR materials for realistic 1925 tailored wool, 1920s women's fabrics,
 * Benton High maroon letterman knit, and natural skin/hair.
 */
function polishRealisticMaterials(root: THREE.Object3D, app?: CharacterAppearance): void {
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
        // Tailored 1925 worsted wool / knit / day-dress matte finish
        m.roughness = Math.max(m.roughness ?? 0.82, 0.80);
        m.metalness = Math.min(m.metalness ?? 0.04, 0.04);

        if (app && m.map && !app.chroniclerHair) {
          if (app.varsityB && app.model === 'sweater-02') {
            const bhsTex = getBentonHighSweaterTexture(m.map);
            if (bhsTex) m.map = bhsTex;
          } else if (app.tintStrength && app.tintStrength > 0) {
            const tinted = getTintedBodyTexture(m.map, app.coat, app.tintStrength, app.model);
            if (tinted) m.map = tinted;
          }
        }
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

  // Classic 1920s chenille Letterman's "B" silhouette (no boxy rectangle):
  // layered felt backing + subtle depth shadow + bold cream/white chenille face + maroon inner accent
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.font = '900 206px Georgia, "Times New Roman", serif';

  // Soft sewn-patch drop shadow for raised chenille depth
  ctx.save();
  ctx.shadowColor = 'rgba(20, 4, 8, 0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 5;
  ctx.lineWidth = 34;
  ctx.strokeStyle = '#470a14';
  ctx.strokeText('B', 128, 134);
  ctx.restore();

  // Outer cream/white felt piping edge
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#ebe1c8';
  ctx.strokeText('B', 128, 134);

  // Thin maroon varsity trim outline separating outer border from chenille body
  ctx.lineWidth = 11;
  ctx.strokeStyle = '#63101d';
  ctx.strokeText('B', 128, 134);

  // Bold cream-white chenille letter body
  ctx.fillStyle = '#f8f2e2';
  ctx.fillText('B', 128, 134);

  // Subtle woven chenille highlight grain on letter strokes
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(255, 252, 240, 0.24)';
  for (let y = 26; y < 236; y += 6) {
    for (let x = 36; x < 220; x += 6) {
      if ((x + y) % 12 === 0) ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  varsityLetterTex = tex;
  return tex;
}

export interface SkeletalRig {
  speechIconHeight?: number;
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
  beforePose?: () => void;
  afterPose?: () => void;
}

export interface AgentPos {
  id: string;
  x: number;
  y?: number;
  z: number;
  vx: number;
  vz: number;
  route?: boolean;
  idle?: boolean;
  outX?: number;
  outZ?: number;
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
  life?: LifeState;
}

export type CrowdSchedule = 'both' | 'day' | 'evening';

export interface Pedestrian {
  label?: THREE.Sprite;
  id: string;
  displayName: string;
  role: string;
  isStudent: boolean;
  /** Explicit sex, derived from the rigged Rocketbox model (woman-* models are female). */
  gender: 'male' | 'female';
  rig: SkeletalRig;
  schedule: CrowdSchedule;
  path: ReadonlyArray<readonly [number, number]>;
  y: number;
  segIdx: number;
  speed: number;
  curSpeed: number;
  pauseTimer: number;
  walkSincePause: number;
  nextPauseDist: number;
  pauseCount: number;
  pauseLookYaw: number;
  conversing: boolean;
  seed: number;
  idlePose: IdlePoseState;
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
  /** Optional 0..1 body-atlas fabric tint strength (keeps skin untouched). */
  tintStrength?: number;
  hat: HatStyle;
  hatColor?: number;
  sheriffHat?: boolean;
  farmerStraw?: boolean;
  apron?: 'leather' | 'white';
  badge?: boolean;
  paperBag?: boolean;
  varsityB?: boolean;
  glasses?: boolean;
  mustache?: { style: 'trimmed' | 'chevron' | 'walrus'; color: number };
  goldTrim?: boolean;
  heightScale?: number;
  /** Town Chronicler: dedicated portrait-matched face, feathered hair, and open-collar outfit. */
  chroniclerHair?: boolean;
  /** Circuit Clerk Mary Y. Runnels: dedicated mature 1920s appearance. */
  runnels?: boolean;
  reaHair?: boolean;
  fittedHair?: FittedHair;
  martin?: boolean;
  /** Sheriff Henry Dorris: dedicated portrait-matched 1920s likeness. */
  dorris?: boolean;
}

let sharedSpeechMaterial: THREE.SpriteMaterial | null = null;
const speechIcons: THREE.Sprite[] = [];
let speechIconsSuppressed = false;

/** Hide every overhead conversation marker while a dialogue card is open. */
export function suppressNpcSpeechIcons(suppress: boolean): void {
  if (speechIconsSuppressed === suppress) return;
  speechIconsSuppressed = suppress;
  for (const icon of speechIcons) {
    icon.visible = !suppress && icon.userData.iconInRange === true;
  }
}

export function setNpcSpeechIconVisible(npc: { label: THREE.Sprite }, visible: boolean): void {
  npc.label.userData.iconInRange = visible;
  npc.label.visible = visible && !speechIconsSuppressed;
}

/** One tiny 128×128 badge, shared by every outdoor and Courthouse NPC. */
function speechIconSprite(): THREE.Sprite {
  if (!sharedSpeechMaterial) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    c.dataset.npcSpeechIcon = '1';
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');

    ctx.beginPath();
    ctx.arc(64, 64, 59, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(28, 22, 16, 0.84)';
    ctx.fill();
    ctx.strokeStyle = '#c8a86b';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(40, 35);
    ctx.lineTo(88, 35);
    ctx.quadraticCurveTo(101, 35, 101, 48);
    ctx.lineTo(101, 71);
    ctx.quadraticCurveTo(101, 84, 88, 84);
    ctx.lineTo(60, 84);
    ctx.lineTo(40, 99);
    ctx.lineTo(44, 84);
    ctx.lineTo(40, 84);
    ctx.quadraticCurveTo(27, 84, 27, 71);
    ctx.lineTo(27, 48);
    ctx.quadraticCurveTo(27, 35, 40, 35);
    ctx.closePath();
    ctx.fillStyle = '#f3e2b0';
    ctx.fill();

    ctx.fillStyle = '#30251a';
    for (const x of [46, 64, 82]) {
      ctx.beginPath();
      ctx.arc(x, 59.5, 4.6, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.name = 'shared-npc-speech-icon';
    tex.colorSpace = THREE.SRGBColorSpace;
    sharedSpeechMaterial = new THREE.SpriteMaterial({
      map: tex, transparent: true, depthTest: false, depthWrite: false,
    });
  }
  const sprite = new THREE.Sprite(sharedSpeechMaterial);
  sprite.name = 'npc-speech-icon';
  // Draw after storefront plate glass (renderOrder 3) and highlight outlines (4–5).
  sprite.renderOrder = 20;
  sprite.scale.set(0.7, 0.7, 1);
  sprite.position.y = 6.7;
  speechIcons.push(sprite);
  return sprite;
}

/**
 * Create a child anchor on a bone whose local coordinate system is in WORLD FEET
 * with +Y up and +Z forward (canceling armature scale and bone rotations).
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
  anchor.quaternion.copy(worldQuat).invert().multiply(rigQuat);
  const invS = 1 / Math.max(0.0001, worldScale.y);
  anchor.scale.setScalar(invS);
  bone.add(anchor);
  return anchor;
}

/** Fine 1920s brass / wire-rim spectacles calibrated flush to each Rocketbox avatar's eyes & nose bridge. */
function addSpectacles(headAnchor: THREE.Group, meta: ModelMeta): void {
  const fz = meta.eyeZ;
  const eyeY = meta.eyeY;
  const eyeSpread = meta.eyeSpread;
  const lensR = meta.gender === 'female' ? 0.052 : 0.056;
  const wireMat = new THREE.MeshStandardMaterial({
    color: 0xc8a454,
    metalness: 0.85,
    roughness: 0.25,
  });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xdcebf0,
    transparent: true,
    opacity: 0.24,
    roughness: 0.12,
    metalness: 0.18,
  });
  for (const sx of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(lensR, 0.006, 8, 20), wireMat);
    rim.position.set(sx * eyeSpread, eyeY, fz);
    headAnchor.add(rim);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(lensR * 0.94, 16), lensMat);
    lens.position.set(sx * eyeSpread, eyeY, fz - 0.002);
    headAnchor.add(lens);

    // Delicate wire temple arm extending back to the ear
    const templeLen = 0.34;
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.007, templeLen), wireMat);
    temple.position.set(sx * (eyeSpread + lensR + 0.025), eyeY + 0.005, fz - templeLen * 0.5);
    temple.rotation.y = sx * -0.18;
    headAnchor.add(temple);
  }
  // Curved wire bridge across the nose
  const bridgeGap = Math.max(0.02, eyeSpread * 2 - lensR * 2);
  const bridge = new THREE.Mesh(
    new THREE.TorusGeometry(bridgeGap * 0.55, 0.0055, 6, 12, Math.PI),
    wireMat,
  );
  bridge.position.set(0, eyeY + 0.004, fz + 0.003);
  headAnchor.add(bridge);
}

/**
 * Realistic sculpted 1920s mustache seated flush against the Rocketbox avatar's upper lip.
 * Anchored in Bip01_Head-relative world feet (+Y up, +Z forward).
 */
function addFacialHair(
  headAnchor: THREE.Group,
  mustache: { style: 'trimmed' | 'chevron' | 'walrus'; color: number },
  meta: ModelMeta,
): void {
  const hairMat = new THREE.MeshStandardMaterial({
    color: mustache.color,
    roughness: 0.92,
    metalness: 0.0,
  });

  const y = meta.lipY;
  const z = meta.lipZ;
  const g = new THREE.Group();
  g.position.set(0, y, z);

  // Parameters per 1920s mustache silhouette
  const cfg =
    mustache.style === 'walrus'
      ? { halfSpan: 0.098, wingH: 0.030, wingD: 0.024, droop: 0.28, backSweep: 0.34, centerH: 0.026 }
      : mustache.style === 'chevron'
        ? { halfSpan: 0.084, wingH: 0.024, wingD: 0.020, droop: 0.18, backSweep: 0.28, centerH: 0.022 }
        : { halfSpan: 0.072, wingH: 0.019, wingD: 0.016, droop: 0.11, backSweep: 0.24, centerH: 0.018 };

  // Subtle central philtrum tuft joining both wings cleanly
  const center = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), hairMat);
  center.scale.set(0.028, cfg.centerH, cfg.wingD * 0.85);
  center.position.set(0, 0.004, 0.003);
  g.add(center);

  // Left & right tapered mustache wings curving smoothly around the upper lip
  for (const sx of [-1, 1]) {
    const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), hairMat);
    inner.scale.set(cfg.halfSpan * 0.56, cfg.wingH, cfg.wingD);
    inner.position.set(sx * cfg.halfSpan * 0.38, -0.002, -0.002);
    inner.rotation.z = sx * -cfg.droop * 0.65;
    inner.rotation.y = sx * -cfg.backSweep * 0.7;
    g.add(inner);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), hairMat);
    tip.scale.set(cfg.halfSpan * 0.44, cfg.wingH * 0.76, cfg.wingD * 0.78);
    tip.position.set(
      sx * cfg.halfSpan * 0.76,
      -cfg.halfSpan * Math.sin(cfg.droop) * 0.55 - 0.004,
      -cfg.halfSpan * 0.20,
    );
    tip.rotation.z = sx * -cfg.droop * 1.15;
    tip.rotation.y = sx * -cfg.backSweep * 1.25;
    g.add(tip);
  }

  headAnchor.add(g);
}

/**
 * Add period 1925 hat to the headAnchor (origin = Bip01_Head bone, +Y up, +Z forward, world feet).
 * Uses measured per-avatar oval cranium dimensions (hatRx, hatRz, hatBaseY, hatCenterZ, hatCrownTopY)
 * so every hat sits snugly down around the brow/temples with zero hovering and zero hair clipping.
 */
function addPeriodHat(
  headAnchor: THREE.Group,
  app: CharacterAppearance,
  meta: ModelMeta,
): void {
  if (app.hat === 'none') return;
  const rx = meta.hatRx;
  const rz = meta.hatRz;
  const baseY = meta.hatBaseY;
  const cz = meta.hatCenterZ;
  const clearH = Math.max(0.24, meta.hatCrownTopY - baseY + 0.035);

  const hatGroup = new THREE.Group();
  hatGroup.name = 'period-hat';
  hatGroup.position.set(0, baseY, cz);
  headAnchor.add(hatGroup);

  if (app.farmerStraw) {
    // 1925 Illinois weathered straw field hat — firmly seated just above brow/temples
    hatGroup.rotation.x = 0.035;
    const strawMat = new THREE.MeshStandardMaterial({ color: app.hatColor ?? 0xc2ab78, roughness: 0.90 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1e, roughness: 0.85 });

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.86, 0.032, 24), strawMat);
    brim.scale.set(rx, 1, rz);
    brim.position.y = 0.012;
    brim.castShadow = true;
    hatGroup.add(brim);

    const crownH = Math.max(0.29, clearH + 0.04);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 1.05, crownH, 20), strawMat);
    crown.scale.set(rx, 1, rz);
    crown.position.y = crownH * 0.5;
    crown.castShadow = true;
    hatGroup.add(crown);

    // Rounded top dome so crown silhouette looks natural
    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.86, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), strawMat);
    topCap.scale.set(rx, 0.075, rz);
    topCap.position.y = crownH - 0.01;
    hatGroup.add(topCap);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.06, 0.055, 20), bandMat);
    band.scale.set(rx, 1, rz);
    band.position.y = 0.045;
    hatGroup.add(band);
    return;
  }

  if (app.hat === 'boater') {
    hatGroup.rotation.x = 0.035;
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xe6d49c, roughness: 0.78 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0x1c2230, roughness: 0.72 });

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.49, 0.030, 24), strawMat);
    brim.scale.set(rx, 1, rz);
    brim.position.y = 0.015;
    brim.castShadow = true;
    hatGroup.add(brim);

    const crownH = Math.max(0.26, clearH + 0.01);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.05, crownH, 20), strawMat);
    crown.scale.set(rx, 1, rz);
    crown.position.y = crownH * 0.5 + 0.01;
    crown.castShadow = true;
    hatGroup.add(crown);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.065, 1.065, 0.068, 20), ribbonMat);
    band.scale.set(rx, 1, rz);
    band.position.y = 0.058;
    hatGroup.add(band);
  } else if (app.hat === 'fedora') {
    hatGroup.rotation.x = app.sheriffHat ? 0.02 : 0.045;
    const feltMat = new THREE.MeshStandardMaterial({
      color: app.hatColor ?? 0x2c2824,
      roughness: 0.85,
    });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.76 });
    const brimScale = app.sheriffHat ? 1.66 : 1.48;

    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(brimScale, brimScale + 0.04, 0.032, 24),
      feltMat,
    );
    brim.scale.set(rx, 1, rz);
    brim.position.y = 0.012;
    brim.castShadow = true;
    hatGroup.add(brim);

    const crownH = Math.max(app.sheriffHat ? 0.28 : 0.24, clearH + (app.sheriffHat ? 0.015 : 0.0));
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.80, 1.05, crownH, 20),
      feltMat,
    );
    crown.scale.set(rx, 1, rz);
    crown.position.y = crownH * 0.5 + 0.01;
    crown.castShadow = true;
    hatGroup.add(crown);

    // Subtle pinched/rounded felt crown top
    const topDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.80, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.40),
      feltMat,
    );
    topDome.scale.set(rx, 0.055, rz);
    topDome.position.y = crownH;
    hatGroup.add(topDome);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.035, 1.06, 0.062, 20), bandMat);
    band.scale.set(rx, 1, rz);
    band.position.y = 0.052;
    hatGroup.add(band);
  } else if (app.hat === 'cap') {
    // Sleek, fitted low-profile 1920s flat cap / driving cap (NOT a wide puffy dome)
    hatGroup.position.y = baseY - 0.015;
    hatGroup.rotation.x = 0.06;
    const capMat = new THREE.MeshStandardMaterial({
      color: app.hatColor ?? 0x4a3e32,
      roughness: 0.88,
    });

    // Fitted lower band hugging the cranium snugly with zero gap or back-hair peek
    const sweatband = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.03, 0.10, 20), capMat);
    sweatband.scale.set(rx, 1, rz * 1.05);
    sweatband.position.set(0, 0.035, -0.01);
    hatGroup.add(sweatband);

    // Sleek, flatter 1920s flat-cap crown (low profile, slightly forward-sloping)
    const capH = Math.max(0.185, clearH - 0.02);
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.50),
      capMat,
    );
    crown.scale.set(rx * 1.08, capH + 0.045, rz * 1.15);
    crown.position.set(0, 0.010, 0.005);
    crown.rotation.x = 0.05;
    crown.castShadow = true;
    hatGroup.add(crown);

    // Neat curved front visor tucked seamlessly under the front crown
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.98, 0.024, 16, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
      capMat,
    );
    visor.scale.set(rx * 0.98, 1, rz * 0.92);
    visor.position.set(0, 0.025, rz * 0.58);
    visor.rotation.x = 0.14;
    visor.castShadow = true;
    hatGroup.add(visor);

    // Small covered button on crown center
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), capMat);
    btn.scale.set(1, 0.45, 1);
    btn.position.set(0, 0.045 + capH * 0.97, 0.02);
    hatGroup.add(btn);
  } else if (app.hat === 'cloche') {
    // True 1920s bell-shaped cloche pulled snugly down over the upper brow and temples
    const clocheBaseY = baseY - 0.055;
    hatGroup.position.y = clocheBaseY;
    hatGroup.rotation.x = -0.02;
    const clocheH = Math.max(0.27, meta.hatCrownTopY - clocheBaseY + 0.035);
    const clocheMat = new THREE.MeshStandardMaterial({
      color: app.hatColor ?? app.coat,
      roughness: 0.82,
    });

    // Head-hugging oval bell crown (full clearance over forehead & hair)
    const bell = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
      clocheMat,
    );
    bell.scale.set(rx * 1.08, clocheH, rz * 1.10);
    bell.position.y = 0.015;
    bell.castShadow = true;
    hatGroup.add(bell);

    // Gently flared cloche bell skirt framing brow & ears
    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(1.07, 1.22, 0.125, 20, 1, true),
      clocheMat,
    );
    skirt.material.side = THREE.DoubleSide;
    skirt.scale.set(rx * 1.01, 1, rz * 1.03);
    skirt.position.y = -0.015;
    hatGroup.add(skirt);

    // Contrasting satin ribbon band
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(1.075, 1.085, 0.055, 20),
      new THREE.MeshStandardMaterial({ color: 0xe6d4a8, roughness: 0.65 }),
    );
    ribbon.scale.set(rx, 1, rz);
    ribbon.position.y = 0.055;
    hatGroup.add(ribbon);

    // Neat side rosette
    const rosette = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xf2e4c4, roughness: 0.68 }),
    );
    rosette.scale.set(0.65, 1, 1);
    rosette.position.set(rx * 1.08, 0.06, 0.08);
    hatGroup.add(rosette);
  } else if (app.hat === 'sodacap') {
    // Classic 1920s folded white paper soda-jerk cap, seated on the crown above the brow.
    // hatGroup origin is (0, hatBaseY, hatCenterZ); shirt-06 crown top is ~0.715 above the head bone.
    hatGroup.position.y = baseY + 0.055;
    hatGroup.rotation.z = -0.05;
    hatGroup.rotation.x = -0.02;
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xfaf7ef, roughness: 0.85 });
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(1.02, 1.06, 0.11, 22, 1, true),
      paperMat,
    );
    band.material.side = THREE.DoubleSide;
    band.scale.set(rx * 1.10, 1, rz * 1.08);
    band.position.set(0, 0.055, 0);
    band.castShadow = true;
    hatGroup.add(band);

    // Folded crown: wider than the old narrow box and tall enough to clear the hair
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), paperMat);
    const crownH = Math.max(0.26, meta.hatCrownTopY - (baseY + 0.055) + 0.08);
    crown.scale.set(rx * 1.08, crownH, rz * 1.02);
    crown.position.set(0, 0.08, 0);
    crown.castShadow = true;
    hatGroup.add(crown);

    // Center fold ridge of the paper cap
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(rx * 0.18, 0.045, rz * 1.85), paperMat);
    ridge.position.set(0, 0.08 + crownH * 0.92, 0);
    hatGroup.add(ridge);
  } else if (app.hat === 'ushercap') {
    // Classic 1920s Capitol Theatre pillbox usher cap with gold trim
    hatGroup.position.y = baseY + 0.01;
    hatGroup.rotation.z = -0.08;
    hatGroup.scale.set(1.10, 1, 1.10);
    const capMat = new THREE.MeshStandardMaterial({
      color: app.hatColor ?? 0x622026,
      roughness: 0.74,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9b24c,
      roughness: 0.3,
      metalness: 0.8,
    });
    const crownH = Math.max(0.24, clearH);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.94, crownH, 20), capMat);
    crown.scale.set(rx, 1, rz * 0.96);
    crown.position.y = crownH * 0.5;
    crown.castShadow = true;
    hatGroup.add(crown);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.055, 20), goldMat);
    band.scale.set(rx, 1, rz * 0.96);
    band.position.y = 0.045;
    hatGroup.add(band);

    const topTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.99, 0.99, 0.025, 20), goldMat);
    topTrim.scale.set(rx, 1, rz * 0.96);
    topTrim.position.y = crownH - 0.02;
    hatGroup.add(topTrim);
  }
}

/**
 * Curved apron panel: a vertical cylindrical arc facing +Z, so the cloth wraps the torso
 * instead of cutting through it as a flat box. `curve` pulls the side edges backward.
 */
function curvedApronPanel(
  widthTop: number,
  widthBot: number,
  yTop: number,
  yBot: number,
  zFront: number,
  curve: number,
): THREE.BufferGeometry {
  const radius = Math.max(widthTop, widthBot) * 0.5 / Math.max(0.15, curve) * 0.55 + 0.55;
  const geo = new THREE.CylinderGeometry(
    radius,
    radius,
    1,
    18,
    6,
    true,
    0,
    Math.PI * 2,
  );
  // Rebuild as a shaped arc so top/bottom widths can differ.
  const cols = 14;
  const rows = 8;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const y = yTop + (yBot - yTop) * v;
    const w = widthTop + (widthBot - widthTop) * v;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const x = (u - 0.5) * w;
      const nx = w > 0.001 ? x / (w * 0.5) : 0;
      const z = zFront - curve * nx * nx * (radius / radius);
      positions.push(x, y, z);
      uvs.push(u, 1 - v);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + cols + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  out.setIndex(indices);
  out.computeVertexNormals();
  geo.dispose();
  return out;
}

/**
 * Add chest/torso props (Sheriff star badge, Benton High "B" varsity letter, shop aprons, paper bag).
 */
function addChestProps(chestAnchor: THREE.Group, app: CharacterAppearance, meta: ModelMeta): void {
  const cz = meta.chestZ;

  // Benton Township High School Maroons "B" varsity chenille letter on wearer's right breast (viewer's left)
  if (app.varsityB) {
    const letterMat = new THREE.MeshStandardMaterial({
      map: getVarsityLetterTexture(),
      transparent: true,
      roughness: 0.88,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.56), letterMat);
    // Classic varsity right-chest placement (viewer's left), comfortably below the cream V-neck collar
    patch.position.set(-0.26, -0.02, cz + 0.048);
    patch.rotation.y = -0.10;
    chestAnchor.add(patch);
  }

  // Sheriff Dorris / Bailiff 5-point brass star badge
  if (app.badge) {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c15a,
      metalness: 0.88,
      roughness: 0.24,
    });
    const star = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.032, 5), goldMat);
    star.rotation.x = Math.PI / 2;
    star.position.set(-0.22, 0.18, cz + 0.03);
    chestAnchor.add(star);
  }

  // Shop apron (leather for Harness Maker, crisp white for Soda Jerk).
  // Curved wrap panels sit outside the Rocketbox torso/hips (measured shirt-06 front
  // reaches ~0.57 ft ahead of the spine), so the cloth never cuts through the chest.
  if (app.apron) {
    const apronColor = app.apron === 'leather' ? 0x5c381f : 0xf6f3eb;
    const apronMat = new THREE.MeshStandardMaterial({
      color: apronColor,
      roughness: app.apron === 'leather' ? 0.68 : 0.86,
      side: THREE.DoubleSide,
    });
    const leather = app.apron === 'leather';
    // Bib: narrow panel over the chest, from just below the collar down to the waist
    const bib = new THREE.Mesh(
      curvedApronPanel(leather ? 0.62 : 0.58, leather ? 0.78 : 0.74, 0.22, -0.78, 0.66, 0.10),
      apronMat,
    );
    chestAnchor.add(bib);
    // Skirt: wider wrap from the waist to the knee, flaring slightly toward the hem
    const skirt = new THREE.Mesh(
      curvedApronPanel(leather ? 0.92 : 0.88, leather ? 1.12 : 1.06, -0.74, -2.05, 0.70, 0.16),
      apronMat,
    );
    chestAnchor.add(skirt);
    // Waistband + side ties sitting outside the hips
    const bandMat = leather
      ? new THREE.MeshStandardMaterial({ color: 0x3e2414, roughness: 0.72, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ color: 0xfbf8f1, roughness: 0.8, side: THREE.DoubleSide });
    const band = new THREE.Mesh(curvedApronPanel(0.98, 0.98, -0.70, -0.84, 0.715, 0.16), bandMat);
    chestAnchor.add(band);
    const tieMat = bandMat;
    for (const sx of [-1, 1]) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.055, 0.03), tieMat);
      tie.position.set(sx * 0.58, -0.77, 0.50);
      tie.rotation.y = sx * 0.85;
      tie.rotation.z = sx * -0.12;
      chestAnchor.add(tie);
    }

    if (!leather) {
      // Neck loop straps rising from the bib corners, kept in front of the chest/shoulders
      for (const sx of [-1, 1]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 0.025), apronMat);
        strap.position.set(sx * 0.20, 0.36, cz + 0.20);
        strap.rotation.z = sx * 0.28;
        chestAnchor.add(strap);
      }
      const bow = new THREE.Mesh(
        new THREE.BoxGeometry(0.20, 0.07, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1e, roughness: 0.7 }),
      );
      bow.position.set(0, 0.50, cz + 0.22);
      chestAnchor.add(bow);
    }
  }

  // Capitol Theatre Usher brass buttons
  if (app.goldTrim) {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9b24c,
      metalness: 0.82,
      roughness: 0.3,
    });
    for (let i = 0; i < 3; i++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), goldMat);
      btn.position.set(0, 0.18 - i * 0.22, cz + 0.03);
      chestAnchor.add(btn);
    }
  }

  // Paperboy canvas news bag & folded Benton Evening News
  if (app.paperBag) {
    const bagMat = new THREE.MeshStandardMaterial({ color: 0xbda985, roughness: 0.9 });
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.32, 0.05), bagMat);
    strap.position.set(0.08, -0.1, cz + 0.02);
    strap.rotation.z = 0.42;
    chestAnchor.add(strap);

    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.54), bagMat);
    pouch.position.set(0.54, -0.60, 0.02);
    chestAnchor.add(pouch);

    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.20, 0.44),
      new THREE.MeshStandardMaterial({ color: 0xf0ead8, roughness: 0.92 }),
    );
    paper.position.set(0.54, -0.26, 0.02);
    chestAnchor.add(paper);
  }
}

function buildSkeletalRig(app: CharacterAppearance, withHitbox: boolean): SkeletalRig {
  const group = new THREE.Group();

  // Invisible raycast hitbox cylinder for reliable clicking on NPCs & pedestrians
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
  const refPelvisY =
    meta.gender === 'female' ? ROCKETBOX_FEMALE_REF_PELVIS_Y : ROCKETBOX_MALE_REF_PELVIS_Y;

  void Promise.all([loadHumanModel(app.model), loadRocketboxAnims(meta.gender)]).then(
    ([gltf, animGltf]) => {
      const clone = SkeletonUtils.clone(gltf.scene);
      polishRealisticMaterials(clone, app);
      applyMobileTextureBudget(clone, TIER_BUDGET.peopleTexDim, true);

      // Measure rest pelvis height before applying shared Rocketbox clips
      clone.updateMatrixWorld(true);
      let restPelvisY = refPelvisY;
      const pelvisBone = findRocketboxBone(clone, 'Pelvis');
      if (pelvisBone) {
        const pv = new THREE.Vector3();
        pelvisBone.getWorldPosition(pv);
        if (pv.y > 0.2) restPelvisY = pv.y;
      }

      const mixer = new THREE.AnimationMixer(clone);
      const rbClips = animGltf.animations;
      const rawIdle = rbClips.find((c) => c.name === 'idle') ?? rbClips.find((c) => /idle/i.test(c.name));
      const rawWalk = rbClips.find((c) => c.name === 'walk') ?? rbClips.find((c) => /stroll/i.test(c.name));
      const rawTalk = rbClips.find((c) => c.name === 'talk');

      const idleClip = rawIdle ? prepareRocketboxClip(rawIdle, restPelvisY, refPelvisY, false) : undefined;
      const walkClip = rawWalk ? prepareRocketboxClip(rawWalk, restPelvisY, refPelvisY, true) : undefined;
      const talkClip = rawTalk ? prepareRocketboxClip(rawTalk, restPelvisY, refPelvisY, false) : undefined;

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

      // Attach spectacles, portrait-matched facial hair, & calibrated period hats to Rocketbox Head bone
      wrapper.updateMatrixWorld(true);
      const headBone = findRocketboxBone(clone, 'Head');
      if (headBone) {
        const headWorldPos = new THREE.Vector3();
        headBone.getWorldPosition(headWorldPos);
        const headAnchor = makeBoneAnchor(headBone, headWorldPos, group);
        const hs = app.heightScale ?? 1;
        if (hs !== 1) headAnchor.scale.multiplyScalar(hs);
        if (app.glasses) {
          addSpectacles(headAnchor, meta);
        }
        if (app.mustache) {
          addFacialHair(headAnchor, app.mustache, meta);
        }
        addPeriodHat(headAnchor, app, meta);
        if (app.hat !== 'none' && app.hat !== 'homburg') {
          tuckHairUnderHat(clone, headAnchor, app.hat, {
            rx: meta.hatRx, rz: meta.hatRz, crownTop: meta.hatCrownTopY,
          });
        }
        if (app.reaHair) {
          addReaHair(clone, headAnchor);
        } else if (app.fittedHair || app.model === 'waistcoat-04' || app.model === 'workwear-14') {
          const fitted: FittedHair = { ...(app.fittedHair ?? {
            color: app.model === 'waistcoat-04' ? 0x4b3829 : 0x3d2d22,
            style: 'side-part',
          }) };
          if (!fitted.center && app.model === 'workwear-14') {
            fitted.center = [0, 0.36, 0.035];
            fitted.lowerNape = true;
          }
          if (app.hat !== 'none') {
            fitted.hat = {
              baseY: meta.hatBaseY - (app.hat === 'cap' ? 0.03 : 0),
              tilt: app.hat === 'cap' ? 0.06 : app.farmerStraw ? 0.035 : 0.045,
              centerZ: meta.hatCenterZ,
            };
          }
          addFittedHair(clone, headAnchor, fitted);
        }
        if (app.martin) {
          restyleMartin(clone, headAnchor, {
            baseY: meta.hatBaseY,
            centerZ: meta.hatCenterZ,
            rx: meta.hatRx,
            rz: meta.hatRz,
            crownTop: meta.hatCrownTopY,
          });
        }
        if (app.chroniclerHair) {
          restyleChronicler(clone, headAnchor);
        }
        if (app.runnels) {
          restyleRunnels(clone, headAnchor, findRocketboxBone(clone, 'Spine2'));
        }
        if (app.dorris) {
          restyleDorris(clone, headAnchor);
        }
      }
      // Re-apply mobile texture budget after NPC restyling (which builds 1024px head/wardrobe atlases)
      applyMobileTextureBudget(clone, TIER_BUDGET.peopleTexDim, true);

      // Attach varsity "B", Sheriff star badge, shop aprons, buttons, or paper bag to Rocketbox Spine2
      const chestBone = findRocketboxBone(clone, 'Spine2');
      if (chestBone && (app.varsityB || app.badge || app.apron || app.paperBag || app.goldTrim)) {
        const chestWorldPos = new THREE.Vector3();
        chestBone.getWorldPosition(chestWorldPos);
        chestWorldPos.y += meta.chestYOffset * (app.heightScale ?? 1);
        const chestAnchor = makeBoneAnchor(chestBone, chestWorldPos, group);
        addChestProps(chestAnchor, app, meta);
      }

      // Start in correct animation state with staggered phase & slight cadence variation so crowds never sync
      if (idleAction) {
        idleAction.timeScale = 0.86 + Math.random() * 0.28;
      }
      if (rig.isWalking && walkAction) {
        idleAction?.stop();
        walkAction.reset().play();
        walkAction.time = Math.random() * (walkClip?.duration ?? 1.2);
      } else if (idleAction) {
        idleAction.time = Math.random() * (idleClip?.duration ?? 3.0);
      }

      // Keep the conversation marker just above the character and any hat.
      rig.speechIconHeight = targetH + (app.hat !== 'none' ? 0.3 : 0.08) + 0.35;
      const speechIcon = group.getObjectByName('npc-speech-icon');
      if (speechIcon) speechIcon.position.y = rig.speechIconHeight;

      rig.mixer = mixer;
      rig.idleAction = idleAction;
      rig.walkAction = walkAction;
      rig.talkAction = talkAction;
      rig.ready = true;
    },
  );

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
  rig.beforePose?.();
  rig.mixer.update(dt);
  rig.afterPose?.();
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
        // Do NOT write rig.isWalking / rig.isTalking here: they record the clip that is
        // actually playing. Overwriting them with the requested state made the next real
        // update think no transition was needed, so throttled characters that started
        // moving kept playing Idle and glided across the Square. pendingWalking /
        // pendingTalking already carry the request until the mixer update runs.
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
        model: 'suit-02',
        coat: 0x1f2228,
        hat: 'none',
        badge: spec.badge !== false,
        heightScale: 1.03,
        dorris: true,
      };
    case 'mayor':
      return {
        model: 'suit-03',
        coat: 0x252a34,
        tintStrength: 0.25,
        hat: 'boater',
        heightScale: 1.01,
      };
    case 'saddler':
      return {
        model: 'shirt-06',
        coat: 0xd8cdb8,
        tintStrength: 0.35,
        hat: 'cap',
        hatColor: 0x4b3828,
        mustache: { style: 'walrus', color: 0x332720 },
        apron: 'leather',
      };
    case 'roy_c_martin':
      return {
        model: 'suit-02',
        coat: 0x274270,
        hat: 'homburg',
        hatColor: 0xb8b2a3,
        mustache: { style: 'chevron', color: 0xaaa397 },
        heightScale: 1.04,
        martin: true,
      };
    case 'usher':
      return {
        model: 'suit-02',
        coat: 0x621c24,
        tintStrength: 0.65,
        hat: 'ushercap',
        hatColor: 0x621c24,
        goldTrim: true,
      };
    case 'miner':
      return {
        fittedHair: { color: 0x382c22, style: 'slicked', name: 'miner' },
        model: 'workwear-14',
        coat: 0x3b3835,
        tintStrength: 0.52,
        hat: 'cap',
        hatColor: 0x2a2826,
        mustache: { style: 'walrus', color: 0x2a1f18 },
      };
    case 'newsboy':
      return {
        model: 'sweater-02',
        coat: 0x5c5246,
        tintStrength: 0.48,
        hat: 'cap',
        hatColor: 0x4c4034,
        paperBag: true,
        heightScale: 0.88,
      };
    case 'sodajerk':
      return {
        model: 'shirt-06',
        coat: 0xf4f0e6,
        hat: 'sodacap',
        apron: 'white',
      };
    case 'librarian':
      return {
        model: 'woman-suit-03',
        coat: 0x2d3848,
        tintStrength: 0.48,
        hat: 'none', // dark 1920s bobbed hair
      };
    case 'doctor':
      return {
        model: 'suit-01',
        coat: 0x282624,
        hat: 'fedora',
        hatColor: 0x24201c,
        glasses: true,
        mustache: { style: 'chevron', color: 0x2e231c },
      };
    case 'rea':
      return {
        reaHair: true,
        model: 'waistcoat-04',
        coat: 0x5a5248,
        tintStrength: 0.30,
        hat: 'none',
        glasses: true,
      };
    case 'jsmithmoore':
      return {
        model: 'suit-03',
        coat: 0x4e4840,
        tintStrength: 0.32,
        hat: 'none',
        heightScale: 0.99,
      };
    case 'ward':
      return {
        model: 'suit-02',
        coat: 0x2c2c30,
        tintStrength: 0.25,
        hat: 'none',
      };
    case 'hart':
      return {
        fittedHair: { color: 0xa9a18f, style: 'side-part', name: 'hart', reversePart: true },
        model: 'waistcoat-04',
        coat: 0x26262a,
        tintStrength: 0.38,
        hat: 'none',
      };
    case 'walker':
      return {
        model: 'suit-01',
        coat: 0x30343c,
        tintStrength: 0.25,
        hat: 'none',
        mustache: { style: 'chevron', color: 0x2c221b },
      };
    case 'campbell':
      return {
        model: 'suit-03',
        coat: 0x3a322a,
        tintStrength: 0.30,
        hat: 'none',
      };
    case 'webster':
      return {
        fittedHair: { color: 0xc9c5b9, style: 'slicked', name: 'webster' },
        model: 'waistcoat-04',
        coat: 0x2e2c2a,
        tintStrength: 0.30,
        hat: 'none',
        mustache: { style: 'trimmed', color: 0xb8b2a8 },
        heightScale: 0.98,
      };
    case 'august_cavalli':
      return {
        model: 'shirt-06',
        coat: 0xe4dcc8,
        tintStrength: 0.22,
        hat: 'cap',
        hatColor: 0xe8e2d2,
      };
    case 'netta_cavalli':
      return {
        model: 'woman-dress-02',
        coat: 0x8f7a60,
        tintStrength: 0.55,
        hat: 'none',
      };
    case 'vise':
      return {
        model: 'suit-02',
        coat: 0x2e2a26,
        tintStrength: 0.28,
        hat: 'fedora',
        hatColor: 0x2a2622,
      };
    case 'seeber':
      return {
        model: 'suit-03',
        coat: 0x33302c,
        tintStrength: 0.25,
        hat: 'fedora',
        hatColor: 0x302a24,
      };
    case 'browning':
      return {
        model: 'suit-01',
        coat: 0x2c2a28,
        hat: 'boater',
      };
    case 'woolworth_shopper':
      return {
        model: 'woman-coat-11',
        coat: 0x6e5644,
        tintStrength: 0.42,
        hat: 'cloche',
        hatColor: 0x8a7058,
      };
    case 'capitol_moviegoer':
      return {
        model: 'woman-suit-03',
        coat: 0x3e4e44,
        tintStrength: 0.52,
        hat: 'cloche',
        hatColor: 0x5c6858,
      };
    case 'benton_mother':
      return {
        model: 'woman-dress-02',
        coat: 0x5a4a5e,
        tintStrength: 0.5,
        hat: 'cloche',
        hatColor: 0x4c3e50,
      };
    case 'town_chronicler':
      // The Town Chronicler (Benton's Storyteller): same face, hair and presence in every era.
      return {
        model: 'suit-01',
        coat: 0x1f2026,
        tintStrength: 0.55,
        hat: 'none',
        chroniclerHair: true,
        heightScale: 1.0,
      };
    case 'lawn_farmer':
      return {
        fittedHair: { color: 0x6a6258, style: 'side-part', name: 'lawn-farmer' },
        model: 'workwear-14',
        coat: 0x7a6c54,
        tintStrength: 0.25,
        hat: 'fedora',
        farmerStraw: true,
        hatColor: 0xc2ab78,
      };
    case 'birger':
      return {
        model: 'suit-01',
        coat: 0x1a1c22,
        tintStrength: 0.42,
        hat: 'fedora',
        hatColor: 0x16161a,
      };
    // ---- Courthouse Interior NPCs (1st & 2nd Floor) ----
    case 'county_clerk':
      return {
        model: 'suit-01',
        coat: 0x2e2c2a,
        hat: 'none',
        glasses: true,
      };
    case 'circuit_clerk':
      // Circuit Clerk Mary Y. Runnels (born 1880): mid-40s woman in a dark tailored 1925 suit, neat upswept hair.
      return {
        model: 'woman-dress-02',
        coat: 0x5b3035,
        hat: 'none',
        runnels: true,
      };
    case 'court_judge':
      return {
        fittedHair: { color: 0xb5b1a7, style: 'side-part', name: 'court-judge' },
        model: 'waistcoat-04',
        coat: 0x1e2024,
        tintStrength: 0.50,
        hat: 'none',
        glasses: true,
        mustache: { style: 'chevron', color: 0x3b322c },
        heightScale: 1.02,
      };
    case 'court_bailiff':
      return {
        model: 'suit-02',
        coat: 0x222630,
        tintStrength: 0.35,
        hat: 'none',
        mustache: { style: 'trimmed', color: 0x9e9a94 },
        badge: true,
        heightScale: 1.02,
      };
    case 'court_visitor':
      return {
        fittedHair: { color: 0x62503e, style: 'side-part', name: 'court-visitor' },
        model: 'workwear-14',
        coat: 0x6c604e,
        tintStrength: 0.25,
        hat: 'none',
        mustache: { style: 'walrus', color: 0x332720 },
      };
    default:
      return {
        model: 'suit-03',
        coat: spec.coat,
        tintStrength: 0.25,
        hat: spec.hat,
        hatColor: spec.hatColor,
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

  const label = speechIconSprite();
  if (rig.speechIconHeight !== undefined) label.position.y = rig.speechIconHeight;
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
    if (!isDusk) setNpcSpeechIconVisible(npc, false);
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
  rigs: Array<{ rig: SkeletalRig; x: number; y: number; z: number; pose: IdlePoseState }>;
}

/** Two silent associates in dark suits & fedoras standing guard beside Charlie Birger's touring car at dusk. */
export function buildBirgerAssociates(): BirgerAssociates {
  const group = new THREE.Group();
  const specs: Array<{ id: string; x: number; y: number; z: number; yaw: number; model: HumanModelKey; coat: number; hatColor: number; scale: number }> = [
    { id: 'birger_assoc_0', x: -49.5, y: 0.5, z: 158.1, yaw: Math.PI - 0.42, model: 'suit-02', coat: 0x1e2026, hatColor: 0x18181c, scale: 1.02 },
    { id: 'birger_assoc_1', x: -39.2, y: 0.5, z: 158.1, yaw: Math.PI + 0.24, model: 'suit-03', coat: 0x262320, hatColor: 0x1c1916, scale: 0.99 },
  ];
  const rigs: Array<{ rig: SkeletalRig; x: number; y: number; z: number; pose: IdlePoseState }> = [];
  for (const s of specs) {
    const rig = buildSkeletalRig(
      {
        model: s.model,
        coat: s.coat,
        tintStrength: 0.38,
        hat: 'fedora',
        hatColor: s.hatColor,
        heightScale: s.scale,
      },
      false,
    );
    const pose = createIdlePoseState(s.id);
    attachIdlePose(rig, pose);
    rig.group.position.set(s.x, s.y, s.z);
    rig.group.rotation.y = s.yaw;
    group.add(rig.group);
    rigs.push({ rig, x: s.x, y: s.y, z: s.z, pose });
  }
  return { group, rigs };
}

export function updateBirgerAssociates(crew: BirgerAssociates, dt: number): void {
  for (const item of crew.rigs) {
    stepIdlePose(item.pose, dt, 0, false, null);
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

  // Lateral excursion is small; storefront walkers are additionally clamped to their lane band.
  desiredLat = Math.max(-1.6, Math.min(1.6, desiredLat));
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
  if (npc.life) {
    updateOutdoorLife(npc, dt, px, pz, isTalking, agents, tickSkeletalRig);
    return;
  }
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


/** Which Square storefront sidewalk a crowd path lies on: 0 N, 1 E, 2 S, 3 W, -1 lawn/other. */
function crowdSideOf(y: number, sx: number, sz: number, nx: number, nz: number): number {
  if (y < 0.46) return -1;
  const mx = (sx + nx) / 2;
  const mz = (sz + nz) / 2;
  if (mz < -140) return 0;
  if (mz > 150) return 2;
  if (mx > 145) return 1;
  if (mx < -145) return 3;
  return -1;
}

/**
 * Clamp a storefront-sidewalk pedestrian to the outer/curb-half lane band: building-side
 * of the curb lamps/poles, and no closer than ~2.8 ft to the inner-lane proprietors.
 * Lawn walks (y < 0.46) and corners are left unchanged. Mutates p.x / p.z.
 */
function clampCrowdLane(p: Pedestrian): void {
  if (p.y < 0.46) return;
  const { x, z } = p;
  if (z > 152 && Math.abs(x) < 148) {
    p.z = THREE.MathUtils.clamp(z, 160.0, 162.7);          // South Side
  } else if (z < -140 && ((x > 27 && x < 150) || x < -27)) {
    p.z = THREE.MathUtils.clamp(z, -148.7, -145.8);        // North Side
  } else if (x > 150 && z > -140 && z < 150) {
    p.x = THREE.MathUtils.clamp(x, 153.1, 156.0);          // East Side
  } else if (x < -150 && z > -140 && z < 150) {
    p.x = THREE.MathUtils.clamp(x, -156.0, -153.2);        // West Side
  }
}


const SEP_RADIUS = 3.3; // ft personal-space radius between non-paired people

/**
 * Lightweight personal-space separation: gently push a walking pedestrian laterally
 * (across the sidewalk) away from anyone within ~3.3 ft, and stop them from stepping
 * closer to anyone already within ~2.7 ft. Zero allocations.
 */
function separatePedestrian(
  p: Pedestrian,
  prevX: number,
  prevZ: number,
  agents: readonly AgentPos[],
  dt: number,
): void {
  let pushX = 0;
  let pushZ = 0;
  for (let j = 0; j < agents.length; j++) {
    const a = agents[j];
    if (a.id === p.id) continue;
    const dx = p.x - a.x;
    const dz = p.z - a.z;
    const d = Math.hypot(dx, dz);
    if (d < 1e-4 || d >= SEP_RADIUS) continue;
    const w = (SEP_RADIUS - d) / SEP_RADIUS;
    pushX += (dx / d) * w;
    pushZ += (dz / d) * w;
  }
  if (pushX !== 0 || pushZ !== 0) {
    // Apply mostly across the sidewalk so walkers slide past rather than drift along the path.
    const step = Math.min(1, dt * 3.0) * 1.6;
    if (p.y >= 0.46 && p.z > 152 && Math.abs(p.x) < 148) p.z += Math.max(-1, Math.min(1, pushZ)) * step;
    else if (p.y >= 0.46 && p.z < -140) p.z += Math.max(-1, Math.min(1, pushZ)) * step;
    else if (p.y >= 0.46 && (p.x > 150 || p.x < -150)) p.x += Math.max(-1, Math.min(1, pushX)) * step;
    else {
      p.x += Math.max(-1, Math.min(1, pushX)) * step * 0.6;
      p.z += Math.max(-1, Math.min(1, pushZ)) * step * 0.6;
    }
    clampCrowdLane(p);
  }
  // Hard guard: never end a step closer than ~2.7 ft to someone if that closes the gap.
  for (let j = 0; j < agents.length; j++) {
    const a = agents[j];
    if (a.id === p.id) continue;
    const after = Math.hypot(p.x - a.x, p.z - a.z);
    if (after >= 2.7) continue;
    const before = Math.hypot(prevX - a.x, prevZ - a.z);
    if (after < before - 1e-4 || after < 2.2) {
      // Try sliding sideways away from the other person first.
      const ax = p.x - a.x;
      const az = p.z - a.z;
      const horiz = p.y >= 0.46 && (p.z > 152 || p.z < -140) && Math.abs(p.x) < 148;
      let sx = p.x;
      let sz = p.z;
      if (horiz) sz += (az >= 0 ? 1 : -1) * 0.35;
      else if (p.y >= 0.46 && (p.x > 150 || p.x < -150)) sx += (ax >= 0 ? 1 : -1) * 0.35;
      const saveX = p.x;
      const saveZ = p.z;
      p.x = sx;
      p.z = sz;
      clampCrowdLane(p);
      const slid = Math.hypot(p.x - a.x, p.z - a.z);
      if (slid >= 2.7 || slid > after + 0.05) continue;
      p.x = saveX;
      p.z = saveZ;
      // Otherwise hold position along the path (wait behind them).
      if (horiz) p.x = prevX;
      else if (p.y >= 0.46 && (p.x > 150 || p.x < -150)) p.z = prevZ;
      else { p.x = prevX; p.z = prevZ; }
      clampCrowdLane(p);
    }
  }
}

export function buildCrowd(): CrowdSystem {
  const group = new THREE.Group();
  const pedestrians: Pedestrian[] = [];

  const defs: Array<{
    schedule: CrowdSchedule;
    y: number;
    speed: number;
    path: ReadonlyArray<readonly [number, number]>;
    app: CharacterAppearance;
  }> = [
    // ---- ALL-DAY STROLLERS ('both', 9 pedestrians: 4 women, 2 Benton High "B" students, 3 men) ----
    {
      schedule: 'both', y: 0.42, speed: 3.35,
      path: [[-18, LAYOUT.lawnSouth - 3], [60, LAYOUT.lawnSouth - 3], [-60, LAYOUT.lawnSouth - 3], [-18, LAYOUT.lawnSouth - 3]],
      app: {
        model: 'suit-03', coat: 0x3a3832, hat: 'fedora', hatColor: 0x2c2824,
      },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.48,
      path: [[-140, -146], [-42, -146], [-140, -146]],
      app: {
        model: 'suit-02', coat: 0x3b352c, tintStrength: 0.25, hat: 'boater',
      },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.22,
      path: [[30, -146], [136, -146], [30, -146]],
      app: {
        model: 'woman-coat-11', coat: 0x6b3242, tintStrength: 0.52, hat: 'cloche', hatColor: 0x7e4252,
      },
    },
    // Benton High Maroons "B" varsity sweater student #1 (South Side near Woolworth/Saddlery)
    {
      schedule: 'both', y: 0.5, speed: 3.62,
      path: [[-132, 160.3], [-32, 160.3], [-132, 160.3]],
      app: {
        model: 'sweater-02', coat: 0x6b1420, hat: 'cap', hatColor: 0x58121b,
        varsityB: true, heightScale: 0.96,
      },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.18,
      path: [[48, 160.3], [142, 160.3], [48, 160.3]],
      app: {
        model: 'woman-suit-03', coat: 0x355246, tintStrength: 0.50, hat: 'cloche', hatColor: 0x2a4238,
      },
    },
    // Benton High Maroons "B" varsity sweater student #2 (West Side outside Woolworth's & Christy's)
    {
      schedule: 'both', y: 0.5, speed: 3.74,
      path: [[-153.6, -134], [-153.6, -24], [-153.6, -134]],
      app: {
        model: 'sweater-02', coat: 0x6b1420, hat: 'none',
        varsityB: true, heightScale: 0.95,
      },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.12,
      path: [[-153.6, -28], [-153.6, -128], [-153.6, -28]],
      app: {
        model: 'woman-dress-02', coat: 0x2e4058, tintStrength: 0.55, hat: 'cloche', hatColor: 0x3c506a,
      },
    },
    {
      schedule: 'both', y: 0.5, speed: 3.44,
      path: [[153.5, 46], [153.5, 144], [153.5, 46]],
      app: {
        model: 'waistcoat-04', coat: 0x343038, tintStrength: 0.28, hat: 'fedora', hatColor: 0x2a282c,
      },
    },
    {
      schedule: 'both', y: 0.42, speed: 3.06,
      path: [[-60, LAYOUT.lawnSouth - 3], [60, LAYOUT.lawnSouth - 3], [-60, LAYOUT.lawnSouth - 3]],
      app: {
        model: 'woman-suit-03', coat: 0x7c4a56, tintStrength: 0.50, hat: 'cloche', hatColor: 0x8e5c68,
      },
    },

    // ---- DAYTIME SHOPPERS, FARMERS & BENTON HIGH STUDENT ('day', 6 pedestrians) ----
    {
      schedule: 'day', y: 0.5, speed: 3.16,
      path: [[-153.6, 48], [-153.6, 144], [-153.6, 48]],
      app: {
        model: 'workwear-14', coat: 0x786852, tintStrength: 0.25, hat: 'fedora', farmerStraw: true, hatColor: 0xbda672,
      },
    },
    {
      schedule: 'day', y: 0.5, speed: 3.08,
      path: [[153.5, -132], [153.5, -34], [153.5, -132]],
      app: {
        model: 'woman-dress-02', coat: 0x9c8c72, tintStrength: 0.50, hat: 'cloche', hatColor: 0x8a7a60,
      },
    },
    // Benton High Maroons "B" varsity sweater student #3 (Courthouse South Lawn Walk)
    {
      schedule: 'day', y: 0.42, speed: 3.56,
      path: [[60, LAYOUT.lawnSouth - 3], [-60, LAYOUT.lawnSouth - 3], [60, LAYOUT.lawnSouth - 3]],
      app: {
        model: 'sweater-02', coat: 0x6b1420, hat: 'cap', hatColor: 0x423830,
        varsityB: true, heightScale: 0.94,
      },
    },
    {
      schedule: 'day', y: 0.42, speed: 3.28,
      path: [[-60, LAYOUT.lawnNorth + 3], [60, LAYOUT.lawnNorth + 3], [-60, LAYOUT.lawnNorth + 3]],
      app: {
        model: 'suit-01', coat: 0x463d34, tintStrength: 0.25, hat: 'fedora', hatColor: 0x322b24,
      },
    },
    {
      schedule: 'day', y: 0.5, speed: 3.04,
      path: [[-112, 160.3], [-48, 160.3], [-112, 160.3]],
      app: {
        model: 'workwear-14', coat: 0x645848, tintStrength: 0.30, hat: 'cap', hatColor: 0x5c4e3e,
      },
    },
    {
      schedule: 'day', y: 0.5, speed: 2.98,
      path: [[105, -146], [30, -146], [105, -146]],
      app: {
        model: 'woman-coat-11', coat: 0x44586a, tintStrength: 0.52, hat: 'cloche', hatColor: 0x344656,
      },
    },

    // ---- EVENING THEATREGOERS & STROLLING COUPLES ('evening', 6 pedestrians) ----
    {
      schedule: 'evening', y: 0.5, speed: 3.28,
      path: [[158, 160.3], [218, 160.3], [158, 160.3]],
      app: {
        model: 'suit-01', coat: 0x1e2028, hat: 'fedora', hatColor: 0x1a1a20,
      },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.28,
      path: [[161, 160.6], [221, 160.6], [161, 160.6]],
      app: {
        model: 'woman-coat-11', coat: 0x7c2a3e, tintStrength: 0.56, hat: 'cloche', hatColor: 0x94384e,
      },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.12,
      path: [[153.5, 72], [153.5, 158], [186, 160.3], [153.5, 158], [153.5, 72]],
      app: {
        model: 'suit-02', coat: 0x262834, hat: 'boater',
      },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.02,
      path: [[72, 160.3], [178, 160.3], [72, 160.3]],
      app: {
        model: 'woman-suit-03', coat: 0x2c425c, tintStrength: 0.52, hat: 'cloche', hatColor: 0x3e5672,
      },
    },
    {
      schedule: 'evening', y: 0.5, speed: 3.24,
      path: [[198, 160.3], [226, 160.3], [198, 160.3]],
      app: {
        model: 'suit-03', coat: 0x2c2420, hat: 'fedora', hatColor: 0x241e1a,
      },
    },
    {
      schedule: 'evening', y: 0.42, speed: 2.94,
      path: [[-60, LAYOUT.lawnSouth - 3], [60, LAYOUT.lawnSouth - 3], [-60, LAYOUT.lawnSouth - 3]],
      app: {
        model: 'woman-coat-11', coat: 0x56385a, tintStrength: 0.52, hat: 'cloche', hatColor: 0x6c4a70,
      },
    },
  ];

  // Rank each storefront-sidewalk pedestrian within its side for stratified start offsets.
  const sideSlot: Array<{ rank: number; count: number }> = defs.map(() => ({ rank: 0, count: 1 }));
  {
    const groups = new Map<number, number[]>();
    defs.forEach((d, idx) => {
      const [sx, sz] = d.path[0];
      const [nx, nz] = d.path[1];
      const side = crowdSideOf(d.y, sx, sz, nx, nz);
      if (side < 0) return;
      const list = groups.get(side) ?? [];
      list.push(idx);
      groups.set(side, list);
    });
    for (const list of groups.values()) {
      list.forEach((idx, rank) => { sideSlot[idx] = { rank, count: list.length }; });
    }
  }

  defs.forEach((d, idx) => {
    const id = `ped:${idx}`;
    const isStudent = Boolean(d.app.varsityB);
    const isWoman = MODEL_META[d.app.model].gender === 'female';
    const isFarmer = d.app.model === 'workwear-14';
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
    const idlePose = createIdlePoseState(id);
    attachIdlePose(rig, idlePose);
    const seed = idlePose.seed;

    // Stagger start position & initial direction along path so nobody walks in sync.
    // Storefront strollers are stratified evenly along their side (golden-ratio spacing
    // within each side's group) so the crowd never loads clumped in one cluster.
    const segCount = Math.max(1, d.path.length - 1);
    const startSeg = Math.floor(hash01(seed, 3) * segCount);
    const [sx, sz] = d.path[startSeg];
    const nextIdx = (startSeg + 1) % d.path.length;
    const [nx, nz] = d.path[nextIdx] ?? d.path[0];
    const side = crowdSideOf(d.y, sx, sz, nx, nz);
    const slot = sideSlot[idx];
    const f = side >= 0
      ? 0.08 + 0.84 * ((slot.rank + 0.5) / slot.count)
      : 0.08 + hash01(seed, 7) * 0.84;
    const x = sx + (nx - sx) * f;
    const z = sz + (nz - sz) * f;
    const walkYaw = Math.atan2(nx - sx, nz - sz);

    // Varied walking speeds (0.78x–1.22x around ~3.15 ft/s) matched to stride cadence
    const speedMult = 0.78 + hash01(seed, 11) * 0.44;
    const variedSpeed = 3.15 * speedMult;

    // ~22% of townsfolk start mid-pause window-shopping or gazing across the Square
    const startPaused = hash01(seed, 17) < 0.22;
    const initPause = startPaused ? 3.5 + hash01(seed, 19) * 5.5 : 0;
    const pauseLookYaw = startPaused
      ? pickPedestrianPauseYaw(x, z, d.y, seed, 0)
      : walkYaw;
    const yaw = startPaused ? pauseLookYaw : walkYaw;

    rig.group.position.set(x, d.y, z);
    rig.group.rotation.y = yaw;
    rig.group.userData = { pedestrianId: id };
    const label = speechIconSprite();
    if (rig.speechIconHeight !== undefined) label.position.y = rig.speechIconHeight;
    label.visible = false;
    rig.group.add(label);
    group.add(rig.group);

    pedestrians.push({
      id,
      displayName,
      role,
      isStudent,
      gender: isWoman ? 'female' : 'male',
      rig,
      label,
      schedule: d.schedule,
      path: d.path,
      y: d.y,
      segIdx: nextIdx,
      speed: variedSpeed,
      curSpeed: startPaused ? 0 : variedSpeed * 0.7,
      pauseTimer: initPause,
      walkSincePause: hash01(seed, 23) * 18,
      nextPauseDist: 26 + hash01(seed, 29) * 34,
      pauseCount: 0,
      pauseLookYaw,
      conversing: false,
      seed,
      idlePose,
      x,
      z,
      vx: 0,
      vz: 0,
      yaw,
      lateralOffset: 0,
    });
    const spawned = pedestrians[pedestrians.length - 1];
    clampCrowdLane(spawned);
    spawned.rig.group.position.set(spawned.x, spawned.y, spawned.z);
  });

  // Nobody starts a window-shopping pause within ~4.8 ft of another pedestrian.
  for (const p of pedestrians) {
    if (p.pauseTimer <= 0) continue;
    for (const q of pedestrians) {
      if (q !== p && Math.hypot(q.x - p.x, q.z - p.z) < 4.8) {
        p.pauseTimer = 0;
        p.curSpeed = p.speed * 0.7;
        break;
      }
    }
  }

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

/** Pick a natural pause heading: window-shopping toward the nearest storefront or gazing across the Square. */
function pickPedestrianPauseYaw(x: number, z: number, y: number, seed: number, count: number): number {
  const jitter = (hash01(seed, 400 + count * 7) - 0.5) * 0.46;
  const lookSquare = hash01(seed, 401 + count * 7) < 0.36;
  // Courthouse lawn perimeter walks (y ~ 0.42): look toward Courthouse or outward toward storefronts
  if (y < 0.46) {
    const towardCourthouse = Math.atan2(-x, -z);
    return (lookSquare ? towardCourthouse : towardCourthouse + Math.PI) + jitter;
  }
  if (lookSquare) {
    return Math.atan2(-x, -z) + jitter;
  }
  // Outer storefront sidewalks: face inward toward the shop display window
  if (z < -115) return Math.PI + jitter;       // North Side storefronts (-Z)
  if (z > 125) return jitter;                  // South Side storefronts (+Z)
  if (x < -120) return -Math.PI / 2 + jitter;  // West Side storefronts (-X)
  if (x > 120) return Math.PI / 2 + jitter;    // East Side storefronts (+X)
  return Math.atan2(-x, -z) + jitter;
}

export function updateCrowd(
  sys: CrowdSystem,
  dt: number,
  _t: number,
  px = 9999,
  pz = 9999,
  extraAgents: readonly AgentPos[] = [],
  activePedestrianId: string | null = null,
): void {
  if (dt <= 0) return;
  // Build combined list of active agents (pedestrians + named NPCs) for avoidance & conversational pairing
  const agents: AgentPos[] = [...extraAgents];
  for (let i = 0; i < sys.pedestrians.length; i++) {
    const p = sys.pedestrians[i];
    if (!p.rig.group.visible) continue;
    agents.push({
      id: p.id,
      x: p.x,
      y: p.y,
      z: p.z,
      vx: p.vx,
      vz: p.vz,
      idle: p.pauseTimer > 0 && p.curSpeed < 0.12 && activePedestrianId !== p.id,
    });
  }

  for (let i = 0; i < sys.pedestrians.length; i++) {
    const p = sys.pedestrians[i];
    if (!p.rig.group.visible) continue;

    // 1. Pause & smoothly turn to face the player when chatting
    if (activePedestrianId === p.id) {
      const faceYaw = Math.atan2(px - p.x, pz - p.z);
      p.yaw = turnYaw(p.yaw, faceYaw, dt, 5.5, 4.5);
      p.curSpeed = Math.max(0, p.curSpeed - 10 * dt);
      p.conversing = false;
      p.rig.group.rotation.y = p.yaw;
      p.vx = 0;
      p.vz = 0;
      stepIdlePose(p.idlePose, dt, 0, true, null);
      tickSkeletalRig(p.rig, dt, false, p.x, p.y, p.z, 1.0, true, true);
      continue;
    }

    // 2. Casual mid-walk pause (window-shopping, looking across Square, or chatting with nearby idle neighbor)
    if (p.pauseTimer > 0) {
      p.pauseTimer -= dt;
      p.curSpeed = Math.max(0, p.curSpeed - 6.5 * dt);
      p.vx = 0;
      p.vz = 0;

      const partner = findConversationPartner(p.id, p.x, p.y, p.z, agents);
      p.conversing = partner !== null;
      const desiredYaw = partner
        ? Math.atan2(partner.x - p.x, partner.z - p.z) + partner.polarity * 0.11
        : p.pauseLookYaw;

      p.yaw = turnYaw(p.yaw, desiredYaw, dt, 3.0, 2.2);
      p.rig.group.rotation.y = p.yaw;
      stepIdlePose(p.idlePose, dt, 0, false, partner);
      tickSkeletalRig(p.rig, dt, false, p.x, p.y, p.z);
      continue;
    }

    p.conversing = false;
    const [tx, tz] = p.path[p.segIdx];
    const dx = tx - p.x;
    const dz = tz - p.z;
    const d = Math.hypot(dx, dz);

    // Endpoint reached -> advance segment and optionally take a brief natural pause; turn smoothly!
    if (d < 0.85) {
      p.segIdx = (p.segIdx + 1) % p.path.length;
      p.pauseCount++;
      let endClear = Math.hypot(px - p.x, pz - p.z) > 4.8;
      for (let j = 0; endClear && j < agents.length; j++) {
        const a = agents[j];
        if (a.id !== p.id && Math.hypot(a.x - p.x, a.z - p.z) < 4.8) endClear = false;
      }
      if (endClear && hash01(p.seed, 500 + p.pauseCount * 9) < 0.35) {
        p.pauseTimer = 3.5 + hash01(p.seed, 501 + p.pauseCount * 9) * 5.5;
        p.pauseLookYaw = pickPedestrianPauseYaw(p.x, p.z, p.y, p.seed, p.pauseCount);
        p.walkSincePause = 0;
        p.nextPauseDist = 26 + hash01(p.seed, 502 + p.pauseCount * 9) * 34;
      }
      p.curSpeed = Math.max(0, p.curSpeed - 6.0 * dt);
      p.vx = 0;
      p.vz = 0;
      stepIdlePose(p.idlePose, dt, 0, false, null);
      tickSkeletalRig(p.rig, dt, false, p.x, p.y, p.z);
      continue;
    }

    // Randomized mid-block pause spot (window-shop or look across Square for 4–11 s)
    if (p.walkSincePause >= p.nextPauseDist && d > 5.0) {
      // Avoid stopping right on top of another agent or the player
      let clearToPause = Math.hypot(px - p.x, pz - p.z) > 4.8;
      if (clearToPause) {
        for (let j = 0; j < agents.length; j++) {
          const a = agents[j];
          if (a.id === p.id) continue;
          if (Math.hypot(a.x - p.x, a.z - p.z) < 4.8) {
            clearToPause = false;
            break;
          }
        }
      }
      if (clearToPause) {
        p.pauseCount++;
        p.pauseTimer = 4.0 + hash01(p.seed, 600 + p.pauseCount * 11) * 7.0;
        p.pauseLookYaw = pickPedestrianPauseYaw(p.x, p.z, p.y, p.seed, p.pauseCount);
        p.walkSincePause = 0;
        p.nextPauseDist = 26 + hash01(p.seed, 601 + p.pauseCount * 11) * 34;
        p.vx = 0;
        p.vz = 0;
        stepIdlePose(p.idlePose, dt, 0, false, null);
        tickSkeletalRig(p.rig, dt, false, p.x, p.y, p.z);
        continue;
      }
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

    const rightX = -dirZ;
    const rightZ = dirX;

    // Passing pedestrians anticipate local dialogue NPCs and move toward the street side.
    for (let j = 0; j < extraAgents.length; j++) {
      const a = extraAgents[j];
      if (!a.route) continue;
      const ox = a.x - p.x;
      const oz = a.z - p.z;
      const dist = Math.hypot(ox, oz);
      if (dist > 7.5) continue;
      const ahead = ox * dirX + oz * dirZ;
      if (ahead < -2.2) continue;
      const streetSide = (a.outX ?? 0) * rightX + (a.outZ ?? 0) * rightZ;
      const side = Math.abs(streetSide) > 0.3
        ? Math.sign(streetSide)
        : (ox * rightX + oz * rightZ > 0 ? -1 : 1);
      const targetLat = side * 1.4;
      const weight = THREE.MathUtils.clamp((7.5 - dist) / 3.5, 0, 1);
      const smoothTarget = p.lateralOffset + (targetLat - p.lateralOffset) * Math.min(1, dt * 4.5);
      const blended = avoid.lateralOffset + (smoothTarget - avoid.lateralOffset) * weight;
      if (side * blended > side * avoid.lateralOffset) avoid.lateralOffset = blended;
    }

    const prevLat = p.lateralOffset;
    p.lateralOffset = avoid.lateralOffset;

    // Smooth curved turn: rotate smoothly toward walking heading and ease speed during sharp turns
    const targetYaw = Math.atan2(dirX, dirZ);
    p.yaw = turnYaw(p.yaw, targetYaw, dt, 3.5, 2.35);
    const headingErr = Math.abs(angleDiff(p.yaw, targetYaw));
    const turnAlign = THREE.MathUtils.clamp(1 - (headingErr - 0.32) / 1.05, 0.08, 1);

    // Gentle deceleration into endpoints
    const approachCap = d < 4.5 ? Math.max(0.55, Math.sqrt(2 * 1.8 * d)) : p.speed;
    const desiredSpeed = Math.min(p.speed * avoid.speedMult * turnAlign, approachCap);
    const accelRate = desiredSpeed > p.curSpeed ? 2.8 : 6.0;
    if (p.curSpeed < desiredSpeed) p.curSpeed = Math.min(desiredSpeed, p.curSpeed + accelRate * dt);
    else p.curSpeed = Math.max(desiredSpeed, p.curSpeed - accelRate * dt);

    const step = Math.min(d, p.curSpeed * dt);
    const latDelta = p.lateralOffset - prevLat;

    const moveX = dirX * step + rightX * latDelta;
    const moveZ = dirZ * step + rightZ * latDelta;

    const prevX = p.x;
    const prevZ = p.z;
    p.x += moveX;
    p.z += moveZ;
    clampCrowdLane(p);
    separatePedestrian(p, prevX, prevZ, agents, dt);
    p.walkSincePause += Math.hypot(moveX, moveZ);
    p.vx = dt > 0 ? moveX / dt : 0;
    p.vz = dt > 0 ? moveZ / dt : 0;

    p.rig.group.position.set(p.x, p.y, p.z);
    p.rig.group.rotation.y = p.yaw;

    const walkBlend = THREE.MathUtils.clamp(p.curSpeed / Math.max(0.4, p.speed), 0, 1);
    stepIdlePose(p.idlePose, dt, walkBlend, false, null);
    // Match leg/arm stride cadence cleanly to actual ground velocity (3.15 ft/s nominal)
    tickSkeletalRig(p.rig, dt, p.curSpeed > 0.35, p.x, p.y, p.z, p.curSpeed / 3.15);
  }
}


// ============================================================================
// Realistic Seated 1925 Driver for MOVING Ford Model Ts (parked cars stay empty)

// ============================================================================
// Realistic Seated 1925 Driver for MOVING Ford Model Ts (parked cars stay empty)
// ============================================================================
export interface RealisticDriverStyle {
  model: 'suit-01' | 'suit-02' | 'suit-03';
  hat: 'cap' | 'none';
  hatColor: number;
}

export interface BuiltDriver {
  group: THREE.Group;
  update: (dt: number) => void;
}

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
 * Seated low enough for generous headroom under the cab roof, wearing a snug
 * low-profile 1920s flat cap (or bareheaded) — never a tall fedora crowding the ceiling.
 */
export function buildRealisticDriver(
  style: RealisticDriverStyle,
  bodyStyle: 'coupe' | 'touring' = 'touring',
): BuiltDriver {
  const group = new THREE.Group();
  let mixer: THREE.AnimationMixer | null = null;
  let animAccum = 0;

  const isTouring = bodyStyle === 'touring';
  // Steering wheel rim targets in Model T local space (+X forward, Z < 0 left-hand drive)
  const wheelLeftLocal = isTouring
    ? new THREE.Vector3(-0.08, 4.72, -1.24)
    : new THREE.Vector3(-0.04, 4.46, -1.22);
  const wheelRightLocal = isTouring
    ? new THREE.Vector3(-0.08, 4.72, -0.38)
    : new THREE.Vector3(-0.04, 4.46, -0.44);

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

    const lElbowTarget = (isTouring
      ? new THREE.Vector3(-0.78, 4.18, -1.36)
      : new THREE.Vector3(-0.82, 3.96, -1.32)
    ).applyMatrix4(group.matrixWorld);
    const rElbowTarget = (isTouring
      ? new THREE.Vector3(-0.78, 4.18, -0.26)
      : new THREE.Vector3(-0.82, 3.96, -0.32)
    ).applyMatrix4(group.matrixWorld);

    aimBoneTowardWorld(lUpper, lFore, lElbowTarget);
    aimBoneTowardWorld(lFore, lHand, lTarget);
    aimBoneTowardWorld(rUpper, rFore, rElbowTarget);
    aimBoneTowardWorld(rFore, rHand, rTarget);
  };

  const meta = MODEL_META[style.model];
  void Promise.all([loadHumanModel(style.model), loadRocketboxAnims('male')]).then(
    ([gltf, animGltf]) => {
      const clone = SkeletonUtils.clone(gltf.scene);
      polishRealisticMaterials(clone);
      applyMobileTextureBudget(clone, TIER_BUDGET.peopleTexDim, true);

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
        const sitClip = prepareRocketboxClip(rawSit, restPelvisY, ROCKETBOX_MALE_REF_PELVIS_Y, false, true);
        const action = m.clipAction(sitClip);
        action.play();
        action.time = Math.random() * sitClip.duration;
        m.update(0.01);
      }

      // Seated comfortably inside Model T cabin with clear headroom below the roof header
      const scale = 3.04;
      const seatWrapper = new THREE.Group();
      seatWrapper.scale.setScalar(scale);
      seatWrapper.rotation.y = Math.PI / 2;
      seatWrapper.position.set(
        isTouring ? -1.28 : -1.25,
        isTouring ? 1.32 : 1.04,
        isTouring ? -0.81 : -0.83,
      );
      seatWrapper.add(clone);
      group.add(seatWrapper);

      // Attach snug, low-profile 1920s flat cap (or leave bareheaded)
      if (style.hat !== 'none') {
        seatWrapper.updateMatrixWorld(true);
        const headBone = findRocketboxBone(clone, 'Head');
        if (headBone) {
          const headPos = new THREE.Vector3();
          headBone.getWorldPosition(headPos);
          // Align to seatWrapper so +Z faces forward through the Model T windshield
          const headAnchor = makeBoneAnchor(headBone, headPos, seatWrapper);
          headAnchor.scale.multiplyScalar(0.93);
          addPeriodHat(
            headAnchor,
            {
              model: style.model,
              coat: 0x2c2a26,
              hat: style.hat,
              hatColor: style.hatColor,
            },
            meta,
          );
          tuckHairUnderHat(clone, headAnchor, style.hat, {
            rx: meta.hatRx, rz: meta.hatRz, crownTop: meta.hatCrownTopY,
          });
        }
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
      if (animAccum < 1 / 20) return;
      mixer.update(animAccum * 0.55);
      animAccum = 0;
      poseHandsOnWheel();
    },
  };
}
