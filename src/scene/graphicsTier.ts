/**
 * Adaptive iOS device-tier detection & WebKit OOM-reload protection.
 *
 * - Desktop (Mac/Windows/Linux) and Android stay 100% untouched.
 * - iOS (iPhone/iPad across all WebKit browsers & in-app WebViews) splits into:
 *     - 'ios-ultra' (target <= 65 MB GPU texture RAM): older/2x iPhones & iPads,
 *       small screens (<= 375px), in-app WebViews, or automatic OOM-reload fallback.
 *     - 'ios-lean'  (target <= 110 MB GPU texture RAM): newer 3x OLED iPhones in
 *       full Safari/Chrome/Firefox/Edge with generous headroom below WebKit Jetsam.
 */

export type GraphicsTier = 'desktop' | 'android-mobile' | 'ios-lean' | 'ios-ultra';
export type IOSTier = 'ios-lean' | 'ios-ultra';
export type GfxMode = 'auto' | 'high' | 'medium' | 'low' | 'ultra-lean';

export const GFX_KEY = 'benton1925.graphics';
export const IOS_BOOTING_KEY = 'benton_ios_booting';
export const IOS_OOM_FALLBACK_KEY = 'benton_ios_oom_fallback';
const IOS_BOOT_STALE_MS = 5 * 60 * 1000;

export function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const iOS = /iPad|iPhone|iPod/i.test(ua);
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return iOS || iPadOS;
}

export function isIOSInAppWebView(): boolean {
  if (!isIOS() || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (
    /FBAN|FBAV|Instagram|Line\/|Twitter|LinkedInApp|Snapchat|TikTok|BytedanceWebview|MicroMessenger|GSA\/|Gmail|WhatsApp|Pinterest|Reddit|Slack|Discord|Telegram/i.test(
      ua,
    )
  ) {
    return true;
  }
  const hasSafari = /Safari\//i.test(ua);
  const isFullAltBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
  return !hasSafari && !isFullAltBrowser;
}

export function isTouchMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    isIOS() ||
    window.matchMedia('(pointer: coarse)').matches ||
    Math.min(window.innerWidth, window.innerHeight) <= 500
  );
}

export function loadSavedGfxMode(): GfxMode {
  try {
    const v = localStorage.getItem(GFX_KEY);
    if (v === 'smooth') return 'low';
    if (v === 'auto' || v === 'high' || v === 'medium' || v === 'low' || v === 'ultra-lean') {
      return v;
    }
  } catch {
    /* storage unavailable */
  }
  return 'auto';
}

export const IS_IOS = isIOS();
export const IOS_IN_APP_WEBVIEW = isIOSInAppWebView();
export const LEAN_MOBILE = isTouchMobile();

let _iosOomFallback = false;
let _iosBootCleared = false;

/**
 * Runs once before WebGL scene init on iOS.
 * If 'benton_ios_booting' is already present (and recent), iOS WebKit OOM-killed
 * and reloaded the tab before 2 frames finished -> persist 'ios-ultra' for this session.
 */
function initIOSBootGuard(): boolean {
  if (!IS_IOS || typeof sessionStorage === 'undefined') return false;
  let fallback = false;
  try {
    if (sessionStorage.getItem(IOS_OOM_FALLBACK_KEY) === '1') {
      fallback = true;
    }
    const prevBoot = sessionStorage.getItem(IOS_BOOTING_KEY);
    if (prevBoot !== null) {
      const ts = Number(prevBoot);
      const age = Number.isFinite(ts) ? Date.now() - ts : 0;
      if (age <= IOS_BOOT_STALE_MS) {
        fallback = true;
        sessionStorage.setItem(IOS_OOM_FALLBACK_KEY, '1');
      }
    }
    sessionStorage.setItem(IOS_BOOTING_KEY, String(Date.now()));
  } catch {
    /* sessionStorage blocked (e.g., strict private mode) */
  }
  return fallback;
}

_iosOomFallback = initIOSBootGuard();

/** True when this iOS session fell back to ios-ultra due to a prior OOM reload or context loss. */
export const IOS_OOM_FALLBACK = _iosOomFallback;

/** Clear the in-flight boot marker after the first 2 successful rendered frames. */
export function markIOSBootSucceeded(): void {
  if (!IS_IOS || _iosBootCleared || typeof sessionStorage === 'undefined') return;
  _iosBootCleared = true;
  try {
    sessionStorage.removeItem(IOS_BOOTING_KEY);
  } catch {
    /* ignore */
  }
}

/** Record WebGL context loss on iOS so any reload boots straight into ios-ultra. */
export function markIOSContextLost(): void {
  if (!IS_IOS || typeof sessionStorage === 'undefined') return;
  _iosOomFallback = true;
  try {
    sessionStorage.setItem(IOS_OOM_FALLBACK_KEY, '1');
  } catch {
    /* ignore */
  }
}

function detectGraphicsTier(): GraphicsTier {
  if (!IS_IOS) {
    return LEAN_MOBILE ? 'android-mobile' : 'desktop';
  }
  const saved = loadSavedGfxMode();
  if (saved === 'ultra-lean' || saved === 'low') return 'ios-ultra';
  if (saved === 'medium' || saved === 'high') return 'ios-lean';

  // Auto mode on iOS: drop to ios-ultra when any constraint or OOM signal holds
  if (_iosOomFallback) return 'ios-ultra';
  if (IOS_IN_APP_WEBVIEW) return 'ios-ultra';

  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 2;
  if (dpr <= 2) return 'ios-ultra';

  const minScreen =
    typeof window !== 'undefined'
      ? Math.min(
          window.screen?.width || window.innerWidth || 9999,
          window.screen?.height || window.innerHeight || 9999,
        )
      : 9999;
  const minViewport =
    typeof window !== 'undefined'
      ? Math.min(window.innerWidth || 9999, window.innerHeight || 9999)
      : 9999;
  if (minScreen <= 375 || minViewport <= 375) return 'ios-ultra';

  return 'ios-lean';
}

export const GRAPHICS_TIER: GraphicsTier = detectGraphicsTier();
export const IOS_TIER: IOSTier | null =
  GRAPHICS_TIER === 'ios-ultra' || GRAPHICS_TIER === 'ios-lean' ? GRAPHICS_TIER : null;
export const IS_IOS_ULTRA = GRAPHICS_TIER === 'ios-ultra';
export const IS_IOS_LEAN = GRAPHICS_TIER === 'ios-lean';

export interface TierBudget {
  /** Base procedural canvas size in textures.ts (brick, limestone, paving, sidewalk). */
  procSize: number;
  /** Default max dimension for general world/mesh textures. */
  maxTexDim: number;
  /** Max dimension for readable signs / painted brick ads / storefront headers. */
  signTexDim: number;
  /** Max dimension for storefront window display photos. */
  windowTexDim: number;
  /** Max dimension for vintage window ad posters. */
  adTexDim: number;
  /** Max dimension for window merchandise cutouts. */
  cutoutTexDim: number;
  /** Max dimension for lawn flags. */
  flagTexDim: number;
  /** Max dimension for vehicle GLB textures. */
  vehicleTexDim: number;
  /** Max dimension for Rocketbox human textures & wardrobe tint canvases. */
  peopleTexDim: number;
  /** Sky & cloud canvas dimensions. */
  skyW: number;
  skyH: number;
  /** Horizon silhouette ring canvas dimensions. */
  horizonW: number;
  horizonH: number;
  /** Ground skirt procedural texture size. */
  groundSize: number;
  /** Distant Main St. corridor facade canvas size. */
  distantFacadeSize: number;
  /** Whether WebGL antialiasing is allowed. */
  antialias: boolean;
  /** Whether WebGL shadowMap is enabled. */
  shadowMapEnabled: boolean;
  /** Whether PMREM environment reflections are allowed. */
  allowPMREM: boolean;
  /** Whether to skip allocating secondary PBR bump/normal/roughness maps. */
  skipSecondaryMaps: boolean;
  /** Whether to release CPU-side HTMLCanvasElement backing stores after WebGL upload. */
  releaseCanvasAfterUpload: boolean;
}

const BUDGETS: Record<GraphicsTier, TierBudget> = {
  desktop: {
    procSize: 512,
    maxTexDim: 2048,
    signTexDim: 2048,
    windowTexDim: 2048,
    adTexDim: 2048,
    cutoutTexDim: 2048,
    flagTexDim: 2048,
    vehicleTexDim: 2048,
    peopleTexDim: 512,
    skyW: 2048,
    skyH: 1024,
    horizonW: 2048,
    horizonH: 512,
    groundSize: 512,
    distantFacadeSize: 256,
    antialias: true,
    shadowMapEnabled: true,
    allowPMREM: true,
    skipSecondaryMaps: false,
    releaseCanvasAfterUpload: false,
  },
  // Android stays 100% untouched at its previous LEAN_MOBILE behavior
  'android-mobile': {
    procSize: 256,
    maxTexDim: 256,
    signTexDim: 384,
    windowTexDim: 256,
    adTexDim: 256,
    cutoutTexDim: 512,
    flagTexDim: 1500,
    vehicleTexDim: 384,
    peopleTexDim: 256,
    skyW: 1024,
    skyH: 512,
    horizonW: 1024,
    horizonH: 256,
    groundSize: 512,
    distantFacadeSize: 256,
    antialias: true,
    shadowMapEnabled: true,
    allowPMREM: true,
    skipSecondaryMaps: true,
    releaseCanvasAfterUpload: false,
  },
  // Newer 3x OLED iPhones in full Safari: <= 110 MB GPU texture RAM
  'ios-lean': {
    procSize: 256,
    maxTexDim: 256,
    signTexDim: 384,
    windowTexDim: 256,
    adTexDim: 256,
    cutoutTexDim: 256,
    flagTexDim: 256,
    vehicleTexDim: 256,
    peopleTexDim: 256,
    skyW: 512,
    skyH: 256,
    horizonW: 512,
    horizonH: 128,
    groundSize: 256,
    distantFacadeSize: 128,
    antialias: false,
    shadowMapEnabled: false,
    allowPMREM: false,
    skipSecondaryMaps: true,
    releaseCanvasAfterUpload: true,
  },
  // Older 2x iPhones/iPads, <=375px screens, in-app WebViews, OOM fallback: <= 65 MB GPU texture RAM
  'ios-ultra': {
    procSize: 128,
    maxTexDim: 128,
    signTexDim: 256,
    windowTexDim: 128,
    adTexDim: 128,
    cutoutTexDim: 128,
    flagTexDim: 192,
    vehicleTexDim: 128,
    peopleTexDim: 128,
    skyW: 256,
    skyH: 128,
    horizonW: 512,
    horizonH: 128,
    groundSize: 128,
    distantFacadeSize: 128,
    antialias: false,
    shadowMapEnabled: false,
    allowPMREM: false,
    skipSecondaryMaps: true,
    releaseCanvasAfterUpload: true,
  },
};

export const TIER_BUDGET: TierBudget = BUDGETS[GRAPHICS_TIER];
