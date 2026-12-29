import './style.css';
import * as THREE from 'three';
import { World } from './scene/world';
import {
  CourthouseInterior,
  INTERIOR_VIEWS,
  type InteriorViewId,
} from './scene/courthouseInterior';
import { PlayerRig } from './controls/player';
import { Hud } from './ui/hud';
import { ARCHIVAL_STATIONS, type ArchivalStationId } from './scene/archivalStations';
import { MAPS_ARCHIVE_POSITION } from './scene/courthouseMapsArchive';
import { LANDMARKS } from './data/landmarks';
import { buildingById } from './data/buildings';
import { INTERIOR_NPCS, NPCS, type NpcSpec } from './data/npcs';
import { pickTownsfolkRemark } from './data/townsfolkRemarks';
import { suppressNpcSpeechIcons, type Pedestrian } from './scene/people';
import { LocalHistoricalDialogue } from './dialogue/provider';
import { nextTime } from './scene/atmosphere';
import { Soundscape } from './audio/soundscape';
import { NpcVoicePlayer } from './audio/npcVoice';
import { BuildingHighlight } from './scene/buildingHighlight';
import {
  GFX_KEY,
  GRAPHICS_TIER,
  IOS_IN_APP_WEBVIEW,
  IOS_OOM_FALLBACK,
  IOS_TIER,
  IS_IOS,
  IS_IOS_ULTRA,
  LEAN_MOBILE,
  TIER_BUDGET,
  loadSavedGfxMode,
  markIOSBootSucceeded,
  markIOSContextLost,
  type GfxMode,
  type GraphicsTier,
  type IOSTier,
} from './scene/graphicsTier';
import type { BuildingSpec } from './data/layout';

const canvas = document.getElementById('scene') as HTMLCanvasElement;
// Graphics quality: 'auto' keeps phones crisp but caps high-DPI laptop/Chromebook screens,
// 'high' is the original full-resolution look, 'medium' caps resolution a little lower,
// 'low' (formerly 'smooth') lowers resolution + shadows for slower GPUs.
let gfxMode: GfxMode = loadSavedGfxMode();
function pixelRatioFor(mode: GfxMode): number {
  const dpr = window.devicePixelRatio || 1;
  if (IS_IOS) {
    if (IS_IOS_ULTRA || mode === 'ultra-lean' || mode === 'low' || mode === 'medium' || mode === 'auto') {
      return 1; // prevents iOS WebKit Jetsam GPU framebuffer OOM
    }
    return Math.min(dpr, 1.25);
  }
  if (mode === 'high') return Math.min(dpr, 2);
  if (mode === 'medium') return Math.min(dpr, 1.5);
  if (mode === 'low' || mode === 'ultra-lean') return Math.min(dpr, 1);
  const coarse = window.matchMedia('(pointer: coarse)').matches || LEAN_MOBILE;
  if (coarse) return Math.min(dpr, 1.25);
  const wide = Math.max(window.innerWidth, window.innerHeight) > 1400;
  if (wide) return Math.min(dpr, 1.25);
  return Math.min(dpr, 1.5);
}
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: IS_IOS ? TIER_BUDGET.antialias : gfxMode !== 'low' && gfxMode !== 'ultra-lean',
  alpha: false,
  powerPreference: IS_IOS ? 'default' : 'high-performance',
});
renderer.setPixelRatio(pixelRatioFor(gfxMode));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = IS_IOS ? TIER_BUDGET.shadowMapEnabled : true;
renderer.shadowMap.type = THREE.PCFShadowMap;
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  markIOSContextLost();
  console.warn('WebGL context lost — waiting for restore');
});
canvas.addEventListener('webglcontextrestored', () => {
  applyGraphics(gfxMode);
});

const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.2, 4200);
const world = new World();
const interior = new CourthouseInterior();
const hud = new Hud();
const player = new PlayerRig(camera, canvas);
// Minimap arrow heading from the camera's actual world look direction:
// +x is East (right on the map), -z is North (up on the map).
const _minimapDir = new THREE.Vector3();
function minimapHeading(): number {
  camera.getWorldDirection(_minimapDir);
  return Math.atan2(_minimapDir.x, -_minimapDir.z);
}
const dialogue = new LocalHistoricalDialogue();
const soundscape = new Soundscape();
const npcVoice = new NpcVoicePlayer({
  isMuted: () => soundUserMuted,
  setDuck: (ducked) => soundscape.setVoiceDuck(ducked),
});

const raycaster = new THREE.Raycaster();
// Hover picking tests only the drawn layer: merged-away source meshes sit on layer 1, so a
// trackpad hover skips ~11,000 hidden detail meshes while hitting exactly what a click would.
const hoverRaycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

hud.setLoading('Raising the courthouse…');
world.build(renderer);
let interiorBuilt = false;
function ensureInteriorBuilt(): void {
  if (interiorBuilt) return;
  interiorBuilt = true;
  interior.build();
  if (interiorBuilt) interior.setTime(world.tod);
}
hud.mountLandmarks();
hud.bindChrome();
hud.onDialogueLine = (npcId, nodeId) => npcVoice.showLine(npcId, nodeId);
hud.onVoiceReplay = () => npcVoice.replay();
hud.onDialogueOther = () => npcVoice.stop();
hud.onCloseDialogue = () => {
  suppressNpcSpeechIcons(false);
  npcVoice.stop();
  world.activeDialogueNpcId = null;
  world.activeDialoguePedestrianId = null;
};

let inInterior = false;

const highlight = new BuildingHighlight(
  world.scene,
  window.innerWidth,
  window.innerHeight,
  renderer.getPixelRatio(),
);
highlight.buildFrom([world.scene]);

let selectedBuildingId: string | null = null;

hud.onInspectOpen = (id) => {
  selectedBuildingId = id;
  highlight.setSelected(id);
  highlight.setHover(null);
  hud.setHoverPill(null);
  setCursorKind(null);
};
hud.onInspectClose = () => {
  selectedBuildingId = null;
  highlight.setSelected(null);
};

function buildingLabel(spec: BuildingSpec): string {
  const generic = /^(unnamed|.*storefront$|bank$|alley shops|southwest corner store|hart block store)/i;
  const name = spec.business && !generic.test(spec.business.trim()) ? spec.business : spec.title;
  return name;
}

type PickTarget =
  | { kind: 'door' }
  | { kind: 'npc'; id: string }
  | { kind: 'pedestrian'; id: string }
  | { kind: 'building'; id: string };

/** True only when an object AND every ancestor up to the scene root is visible. */
function isEffectivelyVisible(obj: THREE.Object3D | null): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

/** Hover pick with click-identical accuracy, skipping hidden objects (e.g. dusk-only NPCs in Daylight). */
function pickHoverTarget(): PickTarget | null {
  const hits = hoverRaycaster.intersectObjects(world.pickables, true);
  for (const hit of hits) {
    if (!isEffectivelyVisible(hit.object)) continue;
    let obj: THREE.Object3D | null = hit.object;
    while (obj) {
      if (obj.userData.courthouseDoor) return { kind: 'door' };
      if (obj.userData.npcId) return { kind: 'npc', id: String(obj.userData.npcId) };
      if (obj.userData.pedestrianId) return { kind: 'pedestrian', id: String(obj.userData.pedestrianId) };
      if (obj.userData.buildingId) return { kind: 'building', id: String(obj.userData.buildingId) };
      obj = obj.parent;
    }
  }
  return null;
}

let hoverDirty = false;
let hoverX = 0;
let hoverY = 0;
let pointerHeld = false;
let lastHoverCheck = 0;
let hoverBuildingId: string | null = null;
let hoverOverNpc = false;
let focusedPerson: { name: string; role: string; group: THREE.Object3D } | null = null;

/** Context-sensitive 1920s cursor shown over interactive targets (null = default arrow). */
type CursorKind = 'door' | 'talk' | 'inspect' | null;
let cursorKind: CursorKind = null;
let lookDragging = false;
let dragStartX = 0;
let dragStartY = 0;

/** Swap the canvas cursor class only when the hovered category actually changes (no flicker). */
function setCursorKind(kind: CursorKind): void {
  if (kind === cursorKind) return;
  cursorKind = kind;
  canvas.classList.toggle('cursor-door', kind === 'door');
  canvas.classList.toggle('cursor-talk', kind === 'talk');
  canvas.classList.toggle('cursor-inspect', kind === 'inspect');
}

function setLookDragging(on: boolean): void {
  if (on === lookDragging) return;
  lookDragging = on;
  canvas.classList.toggle('cursor-grabbing', on);
}

let lastMoveX = -1e9;
let lastMoveY = -1e9;
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  hoverX = e.clientX;
  hoverY = e.clientY;
  if (Math.hypot(hoverX - lastMoveX, hoverY - lastMoveY) < 3) return;
  lastMoveX = hoverX;
  lastMoveY = hoverY;
  hoverDirty = true;
});
canvas.addEventListener('pointerleave', () => {
  hoverDirty = false;
  clearHover();
});
window.addEventListener('pointerdown', (e) => {
  pointerHeld = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  // Drag-to-look: show the grabbing cursor once the held pointer actually moves.
  if (pointerHeld && !lookDragging && Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 6) {
    setLookDragging(true);
  }
});
window.addEventListener('pointerup', () => {
  pointerHeld = false;
  setLookDragging(false);
  hoverDirty = true;
});
window.addEventListener('pointercancel', () => {
  pointerHeld = false;
  setLookDragging(false);
  hoverDirty = true;
});

function setMapsArchiveHighlight(on: boolean): void {
  const highlightTrim = interior.scene.getObjectByName('archival-station-maps-highlight');
  if (highlightTrim) highlightTrim.visible = on;
}

function nearMapsArchive(): boolean {
  if (!inInterior || player.y >= 3) return false;
  // Only inside the County Clerk's Office, not through the wall in the vaults or hallway.
  if (player.x > -7.2 || player.z > -11.0 || player.z < -30.2) return false;
  const d = Math.hypot(player.x - MAPS_ARCHIVE_POSITION.x, player.z - MAPS_ARCHIVE_POSITION.z);
  if (d > 8) return false;
  const npc = findNearestInteriorNpc(14);
  if (npc) {
    const npcDistance = Math.hypot(npc.x - player.x, npc.z - player.z);
    if (npcDistance < 3 && npcDistance < d) return false;
  }
  return true;
}

function openMapsArchive(): void {
  player.exitLock();
  clearHover();
  hud.closeDialogue();
  hud.closeInspect();
  hud.toggleHelp(false);
  hud.toggleSettings(false);
  hud.archivalStations.maps.open();
}

function clearHover(): void {
  focusedPerson = null;
  setMapsArchiveHighlight(false);
  hoverBuildingId = null;
  hoverOverNpc = false;
  highlight.setHover(null);
  hud.setHoverPill(null);
  setCursorKind(null);
}

function updateHover(now: number): void {
  const locked = player.locked && player.mode === 'walk';
  if (inInterior) {
    highlight.setSelected(null);
    hud.setCrosshair(false, false);
    if (!locked && hoverDirty && !pointerHeld && now - lastHoverCheck >= 50) {
      lastHoverCheck = now;
      hoverDirty = false;
      pointer.x = (hoverX / window.innerWidth) * 2 - 1;
      pointer.y = -(hoverY / window.innerHeight) * 2 + 1;
      hoverRaycaster.setFromCamera(pointer, camera);
      const hits = hoverRaycaster.intersectObjects(interior.pickables, true);
      let interiorKind: CursorKind = null;
      let interiorNpcId: string | null = null;
      let interiorStation: ArchivalStationId | 'maps' | null = null;
      for (const hit of hits) {
        if (!isEffectivelyVisible(hit.object)) continue;
        let obj: THREE.Object3D | null = hit.object;
        let found = false;
        while (obj) {
          if (obj.userData.archivalStation) {
            interiorKind = 'inspect';
            interiorStation = obj.userData.archivalStation as ArchivalStationId | 'maps';
            found = true;
            break;
          }
          if (obj.userData.familyLineages) {
            interiorKind = 'inspect';
            found = true;
            break;
          }
          if (obj.userData.exitCourthouse) {
            interiorKind = 'door';
            found = true;
            break;
          }
          if (obj.userData.npcId) {
            interiorKind = 'talk';
            interiorNpcId = String(obj.userData.npcId);
            found = true;
            break;
          }
          obj = obj.parent;
        }
        if (found) break;
      }
      hoverOverNpc = interiorKind !== null;
      setCursorKind(interiorKind);
      setMapsArchiveHighlight(interiorStation === 'maps');
      const coarseInterior = window.matchMedia('(pointer: coarse)').matches;
      const interiorBuiltNpc = interiorNpcId ? interior.npcs.find((n) => n.spec.id === interiorNpcId) : undefined;
      focusedPerson = interiorKind === 'talk' && interiorBuiltNpc
        ? { name: interiorBuiltNpc.spec.name, role: interiorBuiltNpc.spec.role, group: interiorBuiltNpc.group }
        : null;
      hud.setHoverPill(
        interiorStation === 'maps'
          ? (coarseInterior ? 'Courthouse Maps Archive — Tap to browse Historical Maps' : 'Courthouse Maps Archive — Click or press E to browse Historical Maps')
          : interiorKind === 'inspect'
          ? `${interiorStation ? ARCHIVAL_STATIONS[interiorStation].title : 'Benton Family Lineages'} — ${coarseInterior ? 'Tap' : 'Click'} to view`
          : interiorKind === 'door'
          ? `Exit to Public Square — ${coarseInterior ? 'Tap' : 'Click'} the doors`
          : null,
      );
    }
    return;
  }
  highlight.setSelected(selectedBuildingId);
  if (locked) {
    if (now - lastHoverCheck < 60) {
      hud.setCrosshair(true, hoverBuildingId !== null);
      return;
    }
    lastHoverCheck = now;
    pointer.set(0, 0);
  } else {
    hud.setCrosshair(false, false);
    if (!hoverDirty || pointerHeld) return;
    if (now - lastHoverCheck < 50) return;
    lastHoverCheck = now;
    hoverDirty = false;
    pointer.x = (hoverX / window.innerWidth) * 2 - 1;
    pointer.y = -(hoverY / window.innerHeight) * 2 + 1;
  }
  hoverRaycaster.setFromCamera(pointer, camera);
  const target = pickHoverTarget();
  focusedPerson = null;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  if (target?.kind === 'building') {
    const spec = buildingById(target.id);
    hoverBuildingId = spec ? target.id : null;
    hoverOverNpc = false;
    highlight.setHover(hoverBuildingId && hoverBuildingId !== selectedBuildingId ? hoverBuildingId : null);
    if (spec && !hud.inspectOpen) {
      const verb = coarse ? 'Tap to inspect' : 'Click to inspect';
      hud.setHoverPill(`${buildingLabel(spec)} — ${verb}`, locked);
    } else {
      hud.setHoverPill(null);
    }
    setCursorKind(locked ? null : 'inspect');
  } else if (target?.kind === 'door') {
    hoverBuildingId = null;
    hoverOverNpc = true;
    highlight.setHover(null);
    const verb = coarse ? 'Tap' : 'Click';
    hud.setHoverPill(`Enter Franklin County Courthouse — ${verb} the doors`, locked);
    setCursorKind(locked ? null : 'door');
  } else if (target?.kind === 'npc' || target?.kind === 'pedestrian') {
    if (target.kind === 'npc') {
      const n = world.npcs.find((npc) => npc.spec.id === target.id);
      focusedPerson = n ? { name: n.spec.name, role: n.spec.role, group: n.group } : null;
    } else {
      const p = world.crowd.pedestrians.find((ped) => ped.id === target.id);
      focusedPerson = p ? { name: p.displayName, role: p.role, group: p.rig.group } : null;
    }
    hoverBuildingId = null;
    hoverOverNpc = true;
    highlight.setHover(null);
    hud.setHoverPill(null);
    setCursorKind(locked ? null : 'talk');
  } else {
    if (hoverBuildingId || hoverOverNpc) clearHover();
  }
  if (locked) hud.setCrosshair(true, hoverBuildingId !== null);
}

type CourthouseSide = 'north' | 'south';

// Exterior door planes sit at z = ±46; the entrance steps reach about 5 ft out from there.
const NORTH_DOOR_Z = -46;
const SOUTH_DOOR_Z = 46;
// Just beyond the bottom step, on the straight entry walk.
const OUTSIDE_STEPS_Z = 57;
// Inside the corresponding vestibule, on the 1st-floor N–S hall.
const INSIDE_VESTIBULE_Z = 36.5;

/** Which exterior Courthouse door the player is nearest to (south when tied / far away). */
function nearestExteriorSide(): CourthouseSide {
  const dNorth = Math.hypot(player.x, player.z - NORTH_DOOR_Z);
  const dSouth = Math.hypot(player.x, player.z - SOUTH_DOOR_Z);
  return dNorth < dSouth ? 'north' : 'south';
}

/** Which interior exit door the player is nearest to (south when tied). */
function nearestInteriorExitSide(): CourthouseSide {
  return player.z < 0 ? 'north' : 'south';
}

function jumpInteriorView(viewId: InteriorViewId): void {
  const v = INTERIOR_VIEWS.find((iv) => iv.id === viewId) ?? INTERIOR_VIEWS[0];
  player.jumpTo3D(v.x, v.y, v.z, v.yaw, v.pitch);
}

/**
 * Enter the Courthouse through the given exterior door, spawning inside the matching
 * vestibule facing inward down the 1st-floor N–S hall:
 *  - north door -> inside north end, facing south (+Z)
 *  - south door -> inside south end, facing north (−Z)
 */
function enterCourthouse(viewId: InteriorViewId = 'hallway', side?: CourthouseSide): void {
  ensureInteriorBuilt();
  inInterior = true;
  clearHover();
  camera.near = 0.35;
  camera.far = 350;
  camera.updateProjectionMatrix();
  hud.closeDialogue();
  hud.closeInspect();
  player.moveResolver = (x, y, z, nx, nz) => interior.resolveMove(x, y, z, nx, nz);
  hud.setInteriorMode(true);
  if (viewId !== 'hallway') {
    jumpInteriorView(viewId);
  } else if (side === 'north') {
    player.jumpTo3D(0, 0, -INSIDE_VESTIBULE_Z, 0, -0.02);
  } else {
    jumpInteriorView('hallway');
  }
}

/**
 * Leave the Courthouse through the given exit, spawning outside the matching steps
 * and facing away from the building down Main Street:
 *  - north exit -> outside north steps, facing north down North Main
 *  - south exit -> outside south steps, facing south down South Main
 */
function exitCourthouse(side: CourthouseSide = nearestInteriorExitSide()): void {
  if (!inInterior) return;
  inInterior = false;
  hud.familyLineages.close();
  hud.archivalStations.photos.close();
  hud.archivalStations.records.close();
  hud.archivalStations.maps.close();
  clearHover();
  camera.near = 0.25;
  camera.far = 4200;
  camera.updateProjectionMatrix();
  hud.closeDialogue();
  hud.closeInspect();
  player.moveResolver = null;
  hud.setInteriorMode(false);
  if (side === 'north') player.jumpTo3D(0, 0, -OUTSIDE_STEPS_Z, Math.PI, -0.02);
  else player.jumpTo3D(0, 0, OUTSIDE_STEPS_Z, 0, -0.02);
  hud.setModeLabel(false);
}

/** Drop out of the interior without moving the player (callers reposition afterwards). */
function leaveInterior(): void {
  if (!inInterior) return;
  inInterior = false;
  hud.familyLineages.close();
  hud.archivalStations.photos.close();
  hud.archivalStations.records.close();
  hud.archivalStations.maps.close();
  clearHover();
  camera.near = 0.25;
  camera.far = 4200;
  camera.updateProjectionMatrix();
  hud.closeDialogue();
  hud.closeInspect();
  player.moveResolver = null;
  hud.setInteriorMode(false);
}

function nearCourthouseEntrance(): CourthouseSide | null {
  if (Math.abs(player.x) >= 15) return null;
  if (player.z > 43 && player.z < 62) return 'south';
  if (player.z < -43 && player.z > -62) return 'north';
  return null;
}

function nearInteriorExit(): boolean {
  return player.y < 3 && Math.abs(player.x) < 9 && (player.z > 38.5 || player.z < -38.5);
}

hud.onLandmark = (id) => {
  if (inInterior) leaveInterior();

  const mark = LANDMARKS.find((l) => l.id === id);
  if (!mark) return;
  player.jumpTo(mark.x, mark.z, mark.yaw);
  if (typeof mark.pitch === 'number') player.jumpTo3D(mark.x, 0, mark.z, mark.yaw, mark.pitch);
  hud.setModeLabel(false);
};

hud.onInteriorView = (id) => {
  if (!inInterior) enterCourthouse(id, nearestExteriorSide());
  else jumpInteriorView(id);
};

hud.onToggleInterior = () => {
  if (inInterior) exitCourthouse(nearestInteriorExitSide());
  else enterCourthouse('hallway', nearestExteriorSide());
};

hud.onOpenCourthouseNotes = () => {
  const spec = buildingById('courthouse');
  if (spec) hud.openInspect(spec);
};

document.getElementById('btn-overview')?.addEventListener('click', () => {
  if (inInterior) return;
  const next = player.mode === 'walk' ? 'orbit' : 'walk';
  player.setMode(next);
  hud.setModeLabel(next === 'orbit');
});
document.getElementById('btn-tod')?.addEventListener('click', () => {
  const tod = nextTime(world.tod);
  world.setTime(tod, renderer);
  interior.setTime(tod);
  hud.setTimeLabel(tod);
});
document.getElementById('btn-evidence')?.addEventListener('click', () => {
  world.setEvidence(!world.evidenceOn);
  hud.setEvidenceLabel(world.evidenceOn);
});
const soundBtn = document.getElementById('btn-sound');
let soundUserMuted = false;
if (soundBtn && !soundscape.supported) {
  soundBtn.classList.add('hidden');
} else if (soundscape.supported) {
  // Default sound to ON: reflect unmuted state immediately and auto-unlock on first user gesture
  hud.setSoundLabel(true);
  const tryStartSound = () => {
    if (soundUserMuted || soundscape.enabled) return;
    void soundscape.toggle().then((on) => {
      if (!soundUserMuted) hud.setSoundLabel(on || true);
    }).catch(() => { /* wait for gesture */ });
  };
  tryStartSound();
  const unlockOnGesture = (ev: Event) => {
    if (soundUserMuted || soundscape.enabled) return;
    if (soundBtn && ev.target instanceof Node && soundBtn.contains(ev.target)) return;
    tryStartSound();
  };
  window.addEventListener('pointerdown', unlockOnGesture, { capture: true, passive: true });
  window.addEventListener('keydown', unlockOnGesture, { capture: true, passive: true });
}
soundBtn?.addEventListener('click', () => {
  if (!soundUserMuted) {
    soundUserMuted = true;
    hud.setSoundLabel(false);
    npcVoice.onMuteChanged(true);
    if (soundscape.enabled) void soundscape.toggle();
  } else {
    soundUserMuted = false;
    hud.setSoundLabel(true);
    npcVoice.onMuteChanged(false);
    if (!soundscape.enabled) void soundscape.toggle();
  }
});
// Settings gear popover: Graphics quality + Look Mode.
const settingsBtn = document.getElementById('btn-settings');
settingsBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  hud.toggleSettings();
});
document.getElementById('settings-popover')?.addEventListener('click', (e) => {
  e.stopPropagation();
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-look], [data-gfx]');
  if (!el) return;
  if (el.dataset.look) {
    const wantLock = el.dataset.look === 'lock';
    if (wantLock !== player.locked) player.toggleLock();
    return;
  }
  if (el.dataset.gfx) applyGraphics(el.dataset.gfx as GfxMode);
});
document.addEventListener('click', () => {
  if (hud.settingsOpen()) hud.toggleSettings(false);
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && hud.settingsOpen()) hud.toggleSettings(false);
});
// Reflect pointer-lock changes in the Settings Look Mode selector right away (the frame loop also syncs it).
document.addEventListener('pointerlockchange', () => {
  hud.setLockLabel(document.pointerLockElement === canvas);
});
document.getElementById('btn-help')?.addEventListener('click', () => hud.toggleHelp());

function applyGraphics(mode: GfxMode): void {
  gfxMode = mode;
  renderer.setPixelRatio(pixelRatioFor(mode));
  renderer.setSize(window.innerWidth, window.innerHeight);
  world.setGraphicsMode(mode, renderer);
  highlight.setSize(window.innerWidth, window.innerHeight, renderer.getPixelRatio());
  hud.setGraphicsChoice(mode);
  try {
    localStorage.setItem(GFX_KEY, mode);
  } catch {
    /* ignore */
  }
}
applyGraphics(gfxMode);

function openNpcChat(npc: NpcSpec): void {
  world.activeDialoguePedestrianId = null;
  world.activeDialogueNpcId = npc.id;
  if (npc.id === 'town_chronicler') {
    hud.openChronicler(npc);
    suppressNpcSpeechIcons(true);
    return;
  }
  hud.openDialogue(npc, dialogue, world.tod);
  suppressNpcSpeechIcons(true);
}

function openPedestrianChat(ped: Pedestrian): string {
  world.activeDialogueNpcId = null;
  world.activeDialoguePedestrianId = ped.id;
  const remark = pickTownsfolkRemark(ped.isStudent, ped.gender);
  hud.openTownsfolkRemark(ped.displayName, ped.role, remark);
  suppressNpcSpeechIcons(true);
  return remark;
}

function findNearestNpc(maxDist: number) {
  let best = null;
  let bestD = maxDist;
  for (const n of world.npcs) {
    if (!n.group.visible) continue;
    const d = Math.hypot(n.x - player.x, n.z - player.z);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return best;
}

function findNearestInteriorNpc(maxDist: number) {
  let best = null;
  let bestD = maxDist;
  for (const n of interior.npcs) {
    if (!n.group.visible) continue;
    const ny = n.spec.y ?? 0;
    if (Math.abs(ny - player.y) > 6) continue;
    const d = Math.hypot(n.x - player.x, n.z - player.z);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return best;
}

function findNearestPedestrian(maxDist: number): Pedestrian | null {
  let best: Pedestrian | null = null;
  let bestD = maxDist;
  for (const p of world.crowd.pedestrians) {
    if (!p.rig.group.visible) continue;
    const d = Math.hypot(p.x - player.x, p.z - player.z);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

window.addEventListener('keydown', (e) => {
  for (const station of Object.values(hud.archivalStations)) {
    if (station.isOpen) {
      if (e.code === 'Escape') station.escape();
      return;
    }
  }
  if (hud.familyLineages.isOpen) {
    if (e.code === 'Escape') hud.familyLineages.close();
    return;
  }
  if (e.code === 'Escape') {
    hud.closeDialogue();
    hud.closeInspect();
    return;
  }
  if (e.code === 'KeyE') {
    if (inInterior) {
      if (nearInteriorExit()) {
        exitCourthouse(player.z < 0 ? 'north' : 'south');
        return;
      }
      if (nearMapsArchive()) {
        openMapsArchive();
        return;
      }
      const nearIntNpc = findNearestInteriorNpc(14);
      if (nearIntNpc) openNpcChat(nearIntNpc.spec);
      return;
    }
    const entranceSide = nearCourthouseEntrance();
    if (entranceSide) {
      enterCourthouse('hallway', entranceSide);
      return;
    }
    const nearNpc = findNearestNpc(16);
    if (nearNpc) {
      openNpcChat(nearNpc.spec);
      return;
    }
    const nearPed = findNearestPedestrian(14);
    if (nearPed) {
      openPedestrianChat(nearPed);
    }
  }
});

const pad = document.getElementById('touch-pad');
pad?.addEventListener('contextmenu', (e) => e.preventDefault());
pad?.querySelectorAll('button').forEach((btn) => {
  const dir = btn.dataset.dir as 'forward' | 'back' | 'left' | 'right';
  const on = (v: boolean) => player.setTouch(dir, v);
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    on(true);
  });
  btn.addEventListener('pointerup', () => on(false));
  btn.addEventListener('pointerleave', () => on(false));
});

let downX = 0;
let downY = 0;
canvas.addEventListener('pointerdown', (e) => {
  downX = e.clientX;
  downY = e.clientY;
});
canvas.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
  if (player.locked && player.mode === 'walk') {
    pointer.set(0, 0);
  } else {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }
  raycaster.setFromCamera(pointer, camera);

  if (inInterior) {
    const hits = raycaster.intersectObjects(interior.pickables, true);
    for (const hit of hits) {
      if (!isEffectivelyVisible(hit.object)) continue;
      let obj: THREE.Object3D | null = hit.object;
      while (obj) {
        if (obj.userData.archivalStation) {
          player.exitLock();
          clearHover();
          hud.closeDialogue();
          hud.closeInspect();
          hud.toggleHelp(false);
          hud.toggleSettings(false);
          hud.archivalStations[obj.userData.archivalStation as ArchivalStationId].open();
          return;
        }
        if (obj.userData.familyLineages) {
          player.exitLock();
          clearHover();
          hud.closeDialogue();
          hud.closeInspect();
          hud.toggleHelp(false);
          hud.toggleSettings(false);
          hud.familyLineages.open();
          return;
        }
        if (obj.userData.exitCourthouse) {
          let side: CourthouseSide | undefined;
          let probe: THREE.Object3D | null = obj;
          while (probe && !side) {
            if (probe.userData.exitSide) side = probe.userData.exitSide as CourthouseSide;
            probe = probe.parent;
          }
          exitCourthouse(side ?? nearestInteriorExitSide());
          return;
        }
        if (obj.userData.npcId) {
          const npc = INTERIOR_NPCS.find((n) => n.id === obj?.userData.npcId);
          if (npc) openNpcChat(npc);
          return;
        }
        obj = obj.parent;
      }
    }
    return;
  }

  const hits = raycaster.intersectObjects(world.pickables, true);
  for (const hit of hits) {
    if (!isEffectivelyVisible(hit.object)) continue;
    let obj: THREE.Object3D | null = hit.object;
    while (obj) {
      if (obj.userData.courthouseDoor) {
        const side = (obj.userData.courthouseDoorSide as CourthouseSide | undefined) ?? nearestExteriorSide();
        enterCourthouse('hallway', side);
        return;
      }
      if (obj.userData.npcId) {
        const npc = NPCS.find((n) => n.id === obj?.userData.npcId);
        if (npc) openNpcChat(npc);
        return;
      }
      if (obj.userData.pedestrianId) {
        const ped = world.crowd.pedestrians.find(
          (p) => p.id === obj?.userData.pedestrianId && p.rig.group.visible,
        );
        if (ped) openPedestrianChat(ped);
        return;
      }
      if (obj.userData.buildingId) {
        const spec = buildingById(String(obj.userData.buildingId));
        if (spec) hud.openInspect(spec);
        return;
      }
      obj = obj.parent;
    }
  }
  // Clicked / tapped away from any building or neighbor: close the info card.
  if (hud.inspectOpen) hud.closeInspect();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(pixelRatioFor(gfxMode));
  renderer.setSize(window.innerWidth, window.innerHeight);
  highlight.setSize(window.innerWidth, window.innerHeight, renderer.getPixelRatio());
});

hud.hideLoading();
hud.showChrome();
hud.setTimeLabel(world.tod);

const timer = new THREE.Timer();
const soundDir = new THREE.Vector3();
let soundMoving = false;
let soundPrev = { x: player.x, z: player.z };
function trackSoundMotion(): void {
  const moved = Math.hypot(player.x - soundPrev.x, player.z - soundPrev.z);
  soundPrev = { x: player.x, z: player.z };
  if (moved > 0.002 && moved < 4 && (inInterior || player.mode === 'walk')) soundMoving = true;
}
let iosRenderedFrames = 0;
function frame(): void {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  updateHover(performance.now());
  const t = timer.getElapsed();
  player.update(dt);
  trackSoundMotion();
  hud.setLockLabel(player.locked);

  const isTouchPrompt = window.matchMedia('(pointer: coarse)').matches;
  suppressNpcSpeechIcons(hud.dialogueOpen);
  const talkVerb = isTouchPrompt ? 'Tap to speak with' : 'Press E or click to speak with';
  const focused = focusedPerson && isEffectivelyVisible(focusedPerson.group) ? focusedPerson : null;
  const focusVerb = isTouchPrompt ? 'Tap to speak with' : 'Click to speak with';
  if (inInterior) {
    interior.update(dt, player.x, player.y, player.z, world.activeDialogueNpcId);
    const nearIntNpc = findNearestInteriorNpc(14);
    if (nearInteriorExit()) {
      hud.setPrompt(isTouchPrompt ? 'Tap doors to exit to Public Square' : 'Press E or click doors to exit to Public Square');
    } else if (focused) {
      const isNearest = nearIntNpc && nearIntNpc.group === focused.group;
      hud.setNpcPrompt(isNearest ? talkVerb : focusVerb, focused.name, focused.role);
    } else if (nearMapsArchive()) {
      hud.setPrompt(
        isTouchPrompt
          ? 'Tap to browse Courthouse Maps Archive'
          : 'Press E or click to browse Courthouse Maps Archive',
      );
    } else if (nearIntNpc) {
      hud.setNpcPrompt(talkVerb, nearIntNpc.spec.name, nearIntNpc.spec.role);
    } else {
      hud.setPrompt(null);
    }
    renderer.render(interior.scene, camera);
  } else {
    world.update(dt, t, player.x, player.z, camera);
    hud.drawMinimap(
      player.mode === 'walk' ? player.x : camera.position.x,
      player.mode === 'walk' ? player.z : camera.position.z,
      minimapHeading(),
    );
    const nearNpc = findNearestNpc(16);
    const nearPed = nearNpc ? null : findNearestPedestrian(14);
    if (player.mode === 'walk' && nearCourthouseEntrance()) {
      hud.setPrompt(isTouchPrompt ? 'Tap doors to enter Franklin County Courthouse' : 'Press E or click doors to enter Franklin County Courthouse');
    } else if (focused) {
      const isNearest = (nearNpc && nearNpc.group === focused.group) || (nearPed && nearPed.rig.group === focused.group);
      hud.setNpcPrompt(isNearest && player.mode === 'walk' ? talkVerb : focusVerb, focused.name, focused.role);
    } else if (player.mode === 'walk' && nearNpc) {
      hud.setNpcPrompt(talkVerb, nearNpc.spec.name, nearNpc.spec.role);
    } else if (player.mode === 'walk' && nearPed) {
      hud.setNpcPrompt(talkVerb, nearPed.displayName, nearPed.role);
    } else {
      hud.setPrompt(null);
    }
    renderer.render(world.scene, camera);
  }
  if (IS_IOS && ++iosRenderedFrames === 2) {
    markIOSBootSucceeded();
  }
  camera.getWorldDirection(soundDir);
  const listenerYaw =
    player.mode === 'walk' && !inInterior ? player.yaw : Math.atan2(soundDir.x, soundDir.z);
  soundscape.update(dt, {
    x: camera.position.x,
    y: camera.position.y,
    z: camera.position.z,
    yaw: listenerYaw,
    inside: inInterior,
    tod: world.tod,
    moving: soundMoving,
    cars: inInterior
      ? []
      : world.vehicles.cruising.map((c) => ({
          x: c.vehicle.group.position.x,
          z: c.vehicle.group.position.z,
        })),
    overview: !inInterior && player.mode === 'orbit',
  });
  soundMoving = false;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

declare global {
  interface Window {
    __benton?: {
      setTime: (tod: 'day' | 'golden' | 'evening') => void;
      jump: (id: string) => void;
      overview: () => void;
      jumpPos: (x: number, z: number, yaw: number, pitch?: number) => void;
      enterCourthouse: (view?: InteriorViewId) => void;
      exitCourthouse: () => void;
      openDialogue: (npcId: string) => void;
      openInspect: (buildingId: string) => void;
      openPedestrianRemark: (index?: number) => { id: string; name: string; role: string; remark: string; isStudent: boolean } | null;
      getNpcPos: (npcId: string) => { x: number; z: number } | null;
      getNpcBehaviorSnapshot: () => {
        npcs: Array<{ id: string; x: number; z: number; yaw: number; specYaw: number; speed: number; pause: number; conversing: boolean; glanceYaw: number }>;
        pedestrians: Array<{ id: string; x: number; z: number; yaw: number; speed: number; curSpeed: number; pause: number; conversing: boolean; glanceYaw: number }>;
      };
      getNpcVisible: (npcId: string) => boolean | null;
      getInteriorNpcVisible: (npcId: string) => boolean | null;
      jumpInteriorPos: (x: number, y: number, z: number, yaw: number, pitch?: number) => void;
      highlightState: () => { hover: string | null; selected: string | null };
      getPedestrianPos: (index: number) => { x: number; z: number; yaw: number; visible: boolean; isStudent: boolean; displayName: string } | null;
      getCruisingCarPos: (index: number) => { x: number; z: number; yaw: number } | null;
      getParkedCarPos: (index: number) => { x: number; z: number; yaw: number } | null;
      getRenderStats: () => {
        calls: number;
        triangles: number;
        textures: number;
        geometries: number;
        estimatedTextureMB: number;
        gfxMode: GfxMode;
        graphicsTier: GraphicsTier;
        iosTier: IOSTier | null;
        oomFallback: boolean;
        inAppWebView: boolean;
        pixelRatio: number;
        shadowMapEnabled: boolean;
        shadowMapSize: number;
        hasEnvironment: boolean;
        leanMobile: boolean;
        soundActive: boolean;
      };
      getTextureAudit: () => {
        totalSeen: number;
        totalMB: number;
        top: Array<{ w: number; h: number; mipmaps: boolean; mb: number }>;
      };
      getSpeechIconAudit: () => Record<string, unknown>;
  soundStatus: () => Record<string, unknown>;
      voiceStatus: () => Record<string, unknown>;
      soundZonesAt: (x: number, z: number) => Record<string, number>;
      archivalStationsScreen: () => Record<string, { x: number; y: number; left: number; right: number; top: number; bottom: number; visible: boolean } | null>;
      familyChartScreen: () => { x: number; y: number; corners: { x: number; y: number }[]; visible: boolean } | null;
    };
  }
}

window.__benton = {
  setTime: (tod) => {
    world.setTime(tod, renderer);
    interior.setTime(tod);
    hud.setTimeLabel(tod);
  },
  jump: (id) => hud.onLandmark(id),
  overview: () => {
    if (inInterior) leaveInterior();
    player.setMode('orbit');
    hud.setModeLabel(true);
  },
  jumpPos: (x, z, yaw, pitch) => {
    if (inInterior) leaveInterior();
    player.jumpTo(x, z, yaw);
    if (typeof pitch === 'number') player.jumpTo3D(x, 0, z, yaw, pitch);
    hud.setModeLabel(false);
  },
  enterCourthouse: (view = 'hallway') => enterCourthouse(view),
  exitCourthouse: () => exitCourthouse(),
  openInspect: (buildingId) => {
    const b = buildingById(buildingId);
    if (b) hud.openInspect(b);
  },
  openDialogue: (npcId) => {
    const npc = (inInterior ? INTERIOR_NPCS : NPCS).find((n) => n.id === npcId)
      ?? NPCS.find((n) => n.id === npcId)
      ?? INTERIOR_NPCS.find((n) => n.id === npcId);
    if (npc) openNpcChat(npc);
  },
  openPedestrianRemark: (index = 0) => {
    const ped = world.crowd.pedestrians[index];
    if (!ped || !ped.rig.group.visible) return null;
    const remark = openPedestrianChat(ped);
    return {
      id: ped.id,
      name: ped.displayName,
      role: ped.role,
      remark,
      isStudent: ped.isStudent,
    };
  },
  getNpcPos: (npcId) => {
    const found = world.npcs.find((n) => n.spec.id === npcId);
    return found ? { x: found.x, z: found.z } : null;
  },
  getNpcBehaviorSnapshot: () => ({
    npcs: world.npcs
      .filter((n) => n.group.visible)
      .map((n) => ({
        id: n.spec.id,
        x: n.x,
        z: n.z,
        yaw: n.yaw,
        specYaw: n.spec.yaw,
        speed: n.life ? n.life.speed : Math.hypot(n.vx, n.vz),
        pause: n.life ? n.life.pause : 0,
        conversing: n.life ? n.life.conversing : false,
        glanceYaw: n.life ? n.life.pose.glanceYaw : 0,
      })),
    pedestrians: world.crowd.pedestrians
      .filter((p) => p.rig.group.visible)
      .map((p) => ({
        id: p.id,
        x: p.x,
        z: p.z,
        yaw: p.yaw,
        speed: p.speed,
        curSpeed: p.curSpeed,
        pause: p.pauseTimer,
        conversing: p.conversing,
        glanceYaw: p.idlePose.glanceYaw,
      })),
  }),
  getNpcVisible: (npcId) => {
    const found = world.npcs.find((n) => n.spec.id === npcId);
    return found ? found.group.visible : null;
  },
  getInteriorNpcVisible: (npcId) => {
    const found = interior.npcs.find((n) => n.spec.id === npcId);
    return found ? found.group.visible : null;
  },
  jumpInteriorPos: (x, y, z, yaw, pitch = -0.04) => {
    if (!inInterior) enterCourthouse('hallway', 'south');
    player.jumpTo3D(x, y, z, yaw, pitch);
  },
  highlightState: () => ({ hover: highlight.hover, selected: highlight.selected }),
  getPedestrianPos: (index) => {
    const p = world.crowd.pedestrians[index];
    if (!p) return null;
    return {
      x: p.x,
      z: p.z,
      yaw: p.yaw,
      visible: p.rig.group.visible,
      isStudent: p.isStudent,
      displayName: p.displayName,
    };
  },
  getCruisingCarPos: (index) => {
    const c = world.vehicles.cruising[index];
    if (!c) return null;
    const g = c.vehicle.group;
    return { x: g.position.x, z: g.position.z, yaw: g.rotation.y };
  },
  getParkedCarPos: (index) => {
    const v = world.vehicles.parked[index];
    if (!v) return null;
    const g = v.group;
    return { x: g.position.x, z: g.position.z, yaw: g.rotation.y };
  },
  getRenderStats: () => {
    const seen = new Set<THREE.Texture>();
    const addMatTex = (m: THREE.Material | null | undefined) => {
      if (!m) return;
      const rec = m as unknown as Record<string, unknown>;
      for (const k of ['map', 'normalMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap']) {
        const t = rec[k];
        if (t && (t as THREE.Texture).isTexture) seen.add(t as THREE.Texture);
      }
    };
    world.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      if (Array.isArray(m)) m.forEach(addMatTex);
      else addMatTex(m);
    });
    let bytes = 0;
    for (const t of seen) {
      const img = t.image as { width?: number; height?: number } | undefined;
      const w = (t.userData?.__gpuWidth as number | undefined) || img?.width || 0;
      const h = (t.userData?.__gpuHeight as number | undefined) || img?.height || 0;
      if (w > 0 && h > 0) bytes += w * h * 4 * (t.generateMipmaps ? 1.333 : 1);
    }
    return {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
      geometries: renderer.info.memory.geometries,
      estimatedTextureMB: Math.round((bytes / (1024 * 1024)) * 10) / 10,
      gfxMode,
      graphicsTier: GRAPHICS_TIER,
      iosTier: IOS_TIER,
      oomFallback: IOS_OOM_FALLBACK,
      inAppWebView: IOS_IN_APP_WEBVIEW,
      pixelRatio: renderer.getPixelRatio(),
      shadowMapEnabled: renderer.shadowMap.enabled,
      shadowMapSize: renderer.shadowMap.enabled ? world.atmosphere.sun.shadow.mapSize.x : 0,
      hasEnvironment: Boolean(world.scene.environment),
      leanMobile: LEAN_MOBILE,
      soundActive: soundBtn?.dataset.sound === 'on',
    };
  },
  getTextureAudit: () => {
    const seen = new Set<THREE.Texture>();
    const addMatTex = (m: THREE.Material | null | undefined) => {
      if (!m) return;
      const rec = m as unknown as Record<string, unknown>;
      for (const k of ['map', 'normalMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap']) {
        const t = rec[k];
        if (t && (t as THREE.Texture).isTexture) seen.add(t as THREE.Texture);
      }
    };
    world.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      if (Array.isArray(m)) m.forEach(addMatTex);
      else addMatTex(m);
    });
    const rows: Array<{ w: number; h: number; mipmaps: boolean; mb: number }> = [];
    let bytes = 0;
    for (const t of seen) {
      const img = t.image as { width?: number; height?: number } | undefined;
      const w = (t.userData?.__gpuWidth as number | undefined) || img?.width || 0;
      const h = (t.userData?.__gpuHeight as number | undefined) || img?.height || 0;
      const b = w > 0 && h > 0 ? w * h * 4 * (t.generateMipmaps ? 1.333 : 1) : 0;
      bytes += b;
      if (b > 0) rows.push({ w, h, mipmaps: t.generateMipmaps, mb: Math.round((b / (1024 * 1024)) * 100) / 100 });
    }
    rows.sort((a, b) => b.mb - a.mb);
    return {
      totalSeen: seen.size,
      totalMB: Math.round((bytes / (1024 * 1024)) * 10) / 10,
      top: rows.slice(0, 25),
    };
  },
  familyChartScreen: () => {
    const chart = interior.scene.getObjectByName('benton-family-lineages-chart');
    const face = interior.scene.getObjectByName('benton-family-lineages-face') as THREE.Mesh | undefined;
    if (!chart || !face) return null;
    chart.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    const project = (x: number, y: number) => {
      const v = face.localToWorld(new THREE.Vector3(x, y, 0)).project(camera);
      return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight };
    };
    const c = project(0, 0);
    return {
      ...c,
      corners: [project(-3.3, 2.475), project(3.3, 2.475), project(3.3, -2.475), project(-3.3, -2.475)],
      visible: inInterior && isEffectivelyVisible(face),
    };
  },
  archivalStationsScreen: () => {
    const out: Record<string, { x: number; y: number; left: number; right: number; top: number; bottom: number; visible: boolean } | null> = {};
    camera.updateMatrixWorld(true);
    for (const id of ['photos', 'records', 'maps', 'chronicler']) {
      let obj: THREE.Object3D | undefined;
      if (id === 'chronicler') {
        interior.scene.traverse((o) => {
          if (!obj && o.userData.npcId === 'town_chronicler') obj = o;
        });
      } else {
        obj = interior.scene.getObjectByName('archival-station-' + id);
      }
      if (!obj) {
        out[id] = null;
        continue;
      }
      obj.updateMatrixWorld(true);
      const box = new THREE.Box3();
      obj.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh && !(o as THREE.Sprite).isSprite && isEffectivelyVisible(o)) {
          mesh.geometry.computeBoundingBox();
          if (mesh.geometry.boundingBox) box.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
        }
      });
      const pts: THREE.Vector3[] = [];
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
        pts.push(new THREE.Vector3(x, y, z).project(camera));
      }
      const xs = pts.map((p) => (p.x + 1) / 2 * window.innerWidth);
      const ys = pts.map((p) => (1 - p.y) / 2 * window.innerHeight);
      const c = new THREE.Vector3();
      const plaque = obj.getObjectByName('archival-station-' + id + '-plaque');
      if (plaque) plaque.getWorldPosition(c);
      else box.getCenter(c);
      c.project(camera);
      out[id] = {
        x: (c.x + 1) / 2 * window.innerWidth,
        y: (1 - c.y) / 2 * window.innerHeight,
        left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys),
        visible: inInterior && isEffectivelyVisible(obj),
      };
    }
    return out;
  },
  getSpeechIconAudit: () => {
    camera.updateMatrixWorld(true);
    const textures = new Set<THREE.Texture>();
    const allTextures = new Set<THREE.Texture>();
    let sprites = 0;
    for (const scene of [world.scene, interior.scene]) {
      scene.traverse((o) => {
        const mat = (o as THREE.Mesh).material;
        const mats = Array.isArray(mat) ? mat : mat ? [mat] : [];
        for (const material of mats) {
          const rec = material as unknown as Record<string, unknown>;
          for (const k of ['map', 'normalMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap']) {
            const t = rec[k] as THREE.Texture | undefined;
            if (t?.isTexture) allTextures.add(t);
          }
        }
      });
    }
    const list = (items: typeof world.npcs) => items.map((n) => {
      const mat = n.label.material as THREE.SpriteMaterial;
      if (mat.map) textures.add(mat.map);
      n.label.updateWorldMatrix(true, false);
      const worldPos = n.label.getWorldPosition(new THREE.Vector3());
      const projected = worldPos.clone().project(camera);
      return {
        id: n.spec.id,
        visible: isEffectivelyVisible(n.label),
        npcVisible: isEffectivelyVisible(n.group),
        width: n.label.scale.x,
        height: n.label.scale.y,
        y: n.label.position.y,
        texture: mat.map?.uuid,
        textureWidth: mat.map?.userData.__gpuWidth || (mat.map?.image as HTMLCanvasElement | undefined)?.width,
        textureHeight: mat.map?.userData.__gpuHeight || (mat.map?.image as HTMLCanvasElement | undefined)?.height,
        xScreen: (projected.x + 1) / 2 * window.innerWidth,
        yScreen: (1 - projected.y) / 2 * window.innerHeight,
      };
    });
    const outdoor = list(world.npcs);
    const indoor = list(interior.npcs);
    for (const scene of [world.scene, interior.scene]) {
      scene.traverse((o) => { if ((o as THREE.Sprite).isSprite) sprites++; });
    }
    const size = (t: THREE.Texture) => {
      const img = t.image as { width?: number; height?: number } | undefined;
      const w = (t.userData?.__gpuWidth as number | undefined) || img?.width || 0;
      const h = (t.userData?.__gpuHeight as number | undefined) || img?.height || 0;
      return w * h * 4 * (t.generateMipmaps ? 1.333 : 1);
    };
    return {
      pedestrians: world.crowd.pedestrians.map((p) => {
        const mat = p.label?.material as THREE.SpriteMaterial | undefined;
        return { id: p.id, visible: !!p.label && isEffectivelyVisible(p.label), texture: mat?.map?.uuid };
      }),
      outdoor, indoor, sprites,
      uniqueLabelTextures: textures.size,
      labelBytes: [...textures].reduce((sum, t) => sum + size(t), 0),
      combinedBytes: [...allTextures].reduce((sum, t) => sum + size(t), 0),
      combinedTextures: allTextures.size,
    };
  },
  soundStatus: () => soundscape.status(),
  voiceStatus: () => npcVoice.status(),
  soundZonesAt: (x, z) => soundscape.zoneGainsAt(x, z) as unknown as Record<string, number>,
};
