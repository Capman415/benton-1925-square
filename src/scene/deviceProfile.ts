import * as THREE from 'three';

/**
 * Centralized mobile / iOS Safari detection and GPU texture budget guard so
 * WebGL memory stays well under iPhone WebKit Jetsam limits (~250 MB) while
 * desktop keeps full PBR fidelity.
 */

export function isIOSSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const iOS = /iPad|iPhone|iPod/.test(ua);
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return iOS || iPadOS;
}

export function isTouchMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    isIOSSafari() ||
    window.matchMedia('(pointer: coarse)').matches ||
    Math.min(window.innerWidth, window.innerHeight) <= 500
  );
}

/** True on iOS/iPadOS and touch phones: enables lean WebGL texture & render-target budgets. */
export const LEAN_MOBILE = isTouchMobile();
export const IS_IOS = isIOSSafari();

const downscaledTextures = new WeakSet<THREE.Texture>();

/**
 * Downscales a single texture in-place if its image exceeds maxDim on LEAN_MOBILE,
 * and disables mipmaps on non-repeating textures to save 33% GPU RAM.
 */
export function downscaleTextureForMobile(tex: THREE.Texture | null | undefined, maxDim = 256): void {
  if (!LEAN_MOBILE || !tex || downscaledTextures.has(tex)) return;
  const img = tex.image as (HTMLImageElement | HTMLCanvasElement | ImageBitmap | { width?: number; height?: number }) | undefined;
  const w = img?.width ?? 0;
  const h = img?.height ?? 0;
  if (w <= 0 || h <= 0) return;

  downscaledTextures.add(tex);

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
        tex.image = c;
      }
    } catch {
      /* ignore cross-origin or non-drawable */
    }
  }
  if (tex.wrapS === THREE.ClampToEdgeWrapping && tex.wrapT === THREE.ClampToEdgeWrapping) {
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
  }
  tex.anisotropy = Math.min(tex.anisotropy || 1, IS_IOS ? 2 : 4);
  tex.needsUpdate = true;
}

/**
 * Strips heavy secondary PBR maps (normal/bump/roughness/metalness/ao) and caps
 * diffuse/emissive texture dimensions on LEAN_MOBILE so iPhone Safari stays under ~75 MB GPU RAM.
 */
export function applyMobileTextureBudget(
  root: THREE.Object3D,
  maxDim = 256,
  stripSecondaryMaps = true,
): void {
  if (!LEAN_MOBILE) return;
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
    if (std.map) downscaleTextureForMobile(std.map, maxDim);
    if (std.emissiveMap) downscaleTextureForMobile(std.emissiveMap, maxDim);
  };
  root.traverse((obj) => {
    const mat = (obj as THREE.Mesh).material;
    if (Array.isArray(mat)) mat.forEach(processMat);
    else processMat(mat);
  });
}
