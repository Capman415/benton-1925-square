import * as THREE from 'three';
import {
  GRAPHICS_TIER,
  IOS_IN_APP_WEBVIEW,
  IOS_OOM_FALLBACK,
  IOS_TIER,
  IS_IOS,
  IS_IOS_LEAN,
  IS_IOS_ULTRA,
  isIOS,
  isTouchMobile,
  LEAN_MOBILE,
  TIER_BUDGET,
} from './graphicsTier';

/**
 * Centralized mobile / iOS Safari detection and GPU texture budget guard so
 * WebGL memory stays well under iPhone WebKit Jetsam limits while desktop and
 * Android keep their existing fidelity untouched.
 */

export {
  GRAPHICS_TIER,
  IOS_IN_APP_WEBVIEW,
  IOS_OOM_FALLBACK,
  IOS_TIER,
  IS_IOS,
  IS_IOS_LEAN,
  IS_IOS_ULTRA,
  isTouchMobile,
  LEAN_MOBILE,
  TIER_BUDGET,
};

export function isIOSSafari(): boolean {
  return isIOS();
}

const downscaledTextures = new WeakSet<THREE.Texture>();

/**
 * Record true uploaded GPU texture dimensions on userData before any CPU-side
 * canvas release so getRenderStats() always reports accurate GPU texture RAM.
 */
function recordGpuDimensions(tex: THREE.Texture, w: number, h: number): void {
  if (w > 0 && h > 0) {
    tex.userData.__gpuWidth = w;
    tex.userData.__gpuHeight = h;
  }
}

/**
 * On iOS tiers, release CPU-side HTMLCanvasElement backing store immediately
 * AFTER Three.js uploads the texture to WebGL (via one-shot onUpdate), freeing
 * tens of MB of WebKit RAM without ever producing blank textures.
 */
export function scheduleCanvasReleaseAfterUpload(tex: THREE.Texture | null | undefined): void {
  if (!TIER_BUDGET.releaseCanvasAfterUpload || !tex) return;
  if (tex.userData.__keepCanvas || tex.userData.__releaseScheduled) return;
  const img = tex.image;
  if (typeof HTMLCanvasElement === 'undefined' || !(img instanceof HTMLCanvasElement)) return;
  if (img.width <= 0 || img.height <= 0) return;

  recordGpuDimensions(tex, img.width, img.height);
  tex.userData.__releaseScheduled = true;
  const prevOnUpdate = tex.onUpdate;
  tex.onUpdate = (t: THREE.Texture) => {
    if (prevOnUpdate) prevOnUpdate(t);
    t.onUpdate = prevOnUpdate ?? null;
    const curImg = t.image;
    if (curImg instanceof HTMLCanvasElement && !t.userData.__keepCanvas) {
      recordGpuDimensions(t, curImg.width, curImg.height);
      curImg.width = 0;
      curImg.height = 0;
      t.userData.__canvasReleased = true;
    }
  };
}

/**
 * Downscales a single texture in-place if its image exceeds maxDim on LEAN_MOBILE,
 * disables mipmaps on non-repeating textures to save 33% GPU RAM, and schedules
 * CPU-side canvas release after WebGL upload on iOS tiers.
 */
export function downscaleTextureForMobile(
  tex: THREE.Texture | null | undefined,
  maxDim = TIER_BUDGET.maxTexDim,
): void {
  if (!LEAN_MOBILE || !tex || downscaledTextures.has(tex)) return;
  const img = tex.image as
    | (HTMLImageElement | HTMLCanvasElement | ImageBitmap | { width?: number; height?: number })
    | undefined;
  const w = img?.width ?? 0;
  const h = img?.height ?? 0;
  if (w <= 0 || h <= 0) return;

  downscaledTextures.add(tex);

  let finalW = w;
  let finalH = h;
  if (w > maxDim || h > maxDim) {
    const scale = maxDim / Math.max(w, h);
    const nw = Math.max(16, Math.round(w * scale));
    const nh = Math.max(16, Math.round(h * scale));
    try {
      const c = document.createElement('canvas');
      c.width = nw;
      c.height = nh;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.drawImage(img as CanvasImageSource, 0, 0, nw, nh);
        // Close intermediate ImageBitmap only if it was owned by a non-shared texture;
        // for newly created downscaled canvas, release after GPU upload on iOS.
        tex.image = c;
        finalW = nw;
        finalH = nh;
      }
    } catch {
      /* ignore cross-origin or non-drawable */
    }
  }
  recordGpuDimensions(tex, finalW, finalH);

  if (tex.wrapS === THREE.ClampToEdgeWrapping && tex.wrapT === THREE.ClampToEdgeWrapping) {
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
  }
  tex.anisotropy = Math.min(tex.anisotropy || 1, IS_IOS ? (IS_IOS_ULTRA ? 1 : 2) : 4);
  if (!tex.userData.__canvasReleased) {
    tex.needsUpdate = true;
  }
  scheduleCanvasReleaseAfterUpload(tex);
}

/**
 * Strips heavy secondary PBR maps (normal/bump/roughness/metalness/ao) and caps
 * diffuse/emissive/alpha texture dimensions on LEAN_MOBILE so iOS WebKit stays
 * strictly within its adaptive memory tier budget.
 */
export function applyMobileTextureBudget(
  root: THREE.Object3D,
  maxDim = TIER_BUDGET.maxTexDim,
  stripSecondaryMaps = true,
): void {
  if (!LEAN_MOBILE) return;
  const effectiveMax = IS_IOS ? Math.min(maxDim, TIER_BUDGET.maxTexDim) : maxDim;
  const capFor = (t: THREE.Texture): number => {
    if (!IS_IOS) return effectiveMax;
    const img = t.image as { width?: number; height?: number } | undefined;
    const w = img?.width ?? 0;
    const h = img?.height ?? 0;
    // Wide text banners (e.g. 1024x128 friezes/parapet tablets) stay readable at signTexDim
    // while using < 0.13 MB GPU RAM because their height is small.
    if (w > 0 && h > 0 && w / h >= 3.5) {
      return Math.max(effectiveMax, Math.min(512, TIER_BUDGET.signTexDim * 2));
    }
    if (t.userData?.__criticalText) {
      return Math.max(effectiveMax, TIER_BUDGET.signTexDim);
    }
    return effectiveMax;
  };
  const processMat = (m: THREE.Material | null | undefined) => {
    if (!m) return;
    const std = m as THREE.MeshStandardMaterial;
    if (stripSecondaryMaps) {
      for (const k of ['normalMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'aoMap'] as const) {
        const t = std[k];
        if (t) {
          std[k] = null;
          std.needsUpdate = true;
        }
      }
    }
    if (std.map) downscaleTextureForMobile(std.map, capFor(std.map));
    if (std.emissiveMap) downscaleTextureForMobile(std.emissiveMap, capFor(std.emissiveMap));
    if (IS_IOS && std.alphaMap) downscaleTextureForMobile(std.alphaMap, capFor(std.alphaMap));
  };
  root.traverse((obj) => {
    const mat = (obj as THREE.Mesh).material;
    if (Array.isArray(mat)) mat.forEach(processMat);
    else processMat(mat);
  });
}
