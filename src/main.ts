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
import { LANDMARKS } from './data/landmarks';
import { buildingById } from './data/buildings';
import { NPCS } from './data/npcs';
import { LocalHistoricalDialogue } from './dialogue/provider';
import { nextTime, timeLabel } from './scene/atmosphere';
import { Soundscape } from './audio/soundscape';

const canvas = document.getElementById('scene') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.2, 4200);
const world = new World();
const interior = new CourthouseInterior();
const hud = new Hud();
const player = new PlayerRig(camera, canvas);
const dialogue = new LocalHistoricalDialogue();
const soundscape = new Soundscape();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

hud.setLoading('Raising the courthouse…');
world.build(renderer);
interior.build();
hud.mountLandmarks();
hud.bindChrome();
hud.onCloseDialogue = () => { world.activeDialogueNpcId = null; };

let inInterior = false;
let savedExterior = { x: 0, z: 58, yaw: Math.PI, pitch: -0.02 };

function jumpInteriorView(viewId: InteriorViewId): void {
  const v = INTERIOR_VIEWS.find((iv) => iv.id === viewId) ?? INTERIOR_VIEWS[0];
  player.jumpTo3D(v.x, v.y, v.z, v.yaw, v.pitch);
}

function enterCourthouse(viewId: InteriorViewId = 'hallway'): void {
  if (!inInterior) {
    savedExterior = { x: player.x, z: player.z, yaw: player.yaw, pitch: player.pitch };
  }
  inInterior = true;
  hud.closeDialogue();
  hud.closeInspect();
  player.moveResolver = (x, y, z, nx, nz) => interior.resolveMove(x, y, z, nx, nz);
  hud.setInteriorMode(true);
  jumpInteriorView(viewId);
}

function exitCourthouse(): void {
  if (!inInterior) return;
  inInterior = false;
  hud.closeInspect();
  player.moveResolver = null;
  hud.setInteriorMode(false);
  player.jumpTo3D(savedExterior.x, 0, savedExterior.z, savedExterior.yaw, savedExterior.pitch);
  hud.setModeLabel(false);
}

function nearCourthouseEntrance(): boolean {
  const nearSouth = Math.abs(player.x) < 15 && player.z > 35 && player.z < 55;
  const nearNorth = Math.abs(player.x) < 15 && player.z < -35 && player.z > -55;
  return nearSouth || nearNorth;
}

function nearInteriorExit(): boolean {
  return player.y < 3 && Math.abs(player.x) < 9 && player.z > 18;
}

hud.onLandmark = (id) => {
  if (inInterior) exitCourthouse();
  const mark = LANDMARKS.find((l) => l.id === id);
  if (!mark) return;
  player.jumpTo(mark.x, mark.z, mark.yaw);
  hud.setModeLabel(false);
};

hud.onInteriorView = (id) => {
  if (!inInterior) enterCourthouse(id);
  else jumpInteriorView(id);
};

hud.onToggleInterior = () => {
  if (inInterior) exitCourthouse();
  else enterCourthouse('hallway');
};

hud.onOpenCourthouseNotes = () => {
  const spec = buildingById('courthouse');
  if (spec) hud.openInspect(spec);
};

document.getElementById('btn-interior')?.addEventListener('click', () => {
  hud.onToggleInterior();
});
document.getElementById('btn-mode')?.addEventListener('click', () => {
  if (inInterior) return;
  const next = player.mode === 'walk' ? 'orbit' : 'walk';
  player.setMode(next);
  hud.setModeLabel(next === 'orbit');
});
document.getElementById('btn-tod')?.addEventListener('click', () => {
  const tod = nextTime(world.tod);
  world.setTime(tod, renderer);
  hud.setTimeLabel(timeLabel(tod));
});
document.getElementById('btn-evidence')?.addEventListener('click', () => {
  world.setEvidence(!world.evidenceOn);
  hud.setEvidenceLabel(world.evidenceOn);
});
const soundBtn = document.getElementById('btn-sound');
if (soundBtn && !soundscape.supported) soundBtn.classList.add('hidden');
soundBtn?.addEventListener('click', () => {
  void soundscape.toggle().then((on) => hud.setSoundLabel(on));
});
document.getElementById('btn-lock')?.addEventListener('click', () => {
  player.toggleLock();
});
document.getElementById('btn-help')?.addEventListener('click', () => hud.toggleHelp());

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyE') {
    if (!inInterior && nearCourthouseEntrance()) {
      enterCourthouse('hallway');
    } else if (inInterior && nearInteriorExit()) {
      exitCourthouse();
    }
  }
});

const pad = document.getElementById('touch-pad');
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
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  if (inInterior) {
    const hits = raycaster.intersectObjects(interior.pickables, true);
    for (const hit of hits) {
      let obj: THREE.Object3D | null = hit.object;
      while (obj) {
        if (obj.userData.exitCourthouse) {
          exitCourthouse();
          return;
        }
        obj = obj.parent;
      }
    }
    return;
  }

  const hits = raycaster.intersectObjects(world.pickables, true);
  for (const hit of hits) {
    let obj: THREE.Object3D | null = hit.object;
    while (obj) {
      if (obj.userData.courthouseDoor) {
        enterCourthouse('hallway');
        return;
      }
      if (obj.userData.npcId) {
        const npc = NPCS.find((n) => n.id === obj?.userData.npcId);
        if (npc) {
          world.activeDialogueNpcId = npc.id;
          hud.openDialogue(npc, dialogue);
        }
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
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

hud.hideLoading();
hud.showChrome();
hud.setTimeLabel(timeLabel(world.tod));

const timer = new THREE.Timer();
const soundDir = new THREE.Vector3();
let soundMoving = false;
let soundPrev = { x: player.x, z: player.z };
function trackSoundMotion(): void {
  const moved = Math.hypot(player.x - soundPrev.x, player.z - soundPrev.z);
  soundPrev = { x: player.x, z: player.z };
  if (moved > 0.002 && moved < 4 && (inInterior || player.mode === 'walk')) soundMoving = true;
}
function frame(): void {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const t = timer.getElapsed();
  player.update(dt);
  trackSoundMotion();
  hud.setLockLabel(player.locked);

  if (inInterior) {
    hud.setPrompt(nearInteriorExit() ? 'Press E or click doors to exit to Public Square' : null);
    renderer.render(interior.scene, camera);
  } else {
    world.update(dt, t, player.x, player.z);
    hud.drawMinimap(
      player.mode === 'walk' ? player.x : camera.position.x,
      player.mode === 'walk' ? player.z : camera.position.z,
      player.yaw,
    );
    const nearNpc = world.npcs.find((n) => Math.hypot(n.x - player.x, n.z - player.z) < 16);
    if (player.mode === 'walk' && nearCourthouseEntrance()) {
      hud.setPrompt('Press E or click doors to enter Franklin County Courthouse');
    } else if (player.mode === 'walk' && nearNpc) {
      hud.setPrompt(`Press E or click to speak with ${nearNpc.spec.name}`);
    } else {
      hud.setPrompt(null);
    }
    renderer.render(world.scene, camera);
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
      jumpPos: (x: number, z: number, yaw: number) => void;
      enterCourthouse: (view?: InteriorViewId) => void;
      exitCourthouse: () => void;
      openDialogue: (npcId: string) => void;
      getNpcPos: (npcId: string) => { x: number; z: number } | null;
      soundStatus: () => Record<string, unknown>;
    };
  }
}

window.__benton = {
  setTime: (tod) => {
    world.setTime(tod, renderer);
    hud.setTimeLabel(timeLabel(tod));
  },
  jump: (id) => hud.onLandmark(id),
  overview: () => {
    if (inInterior) exitCourthouse();
    player.setMode('orbit');
    hud.setModeLabel(true);
  },
  jumpPos: (x, z, yaw) => {
    if (inInterior) exitCourthouse();
    player.jumpTo(x, z, yaw);
    hud.setModeLabel(false);
  },
  enterCourthouse: (view = 'hallway') => enterCourthouse(view),
  exitCourthouse: () => exitCourthouse(),
  openDialogue: (npcId) => {
    const npc = NPCS.find((n) => n.id === npcId);
    if (npc) {
      world.activeDialogueNpcId = npc.id;
      hud.openDialogue(npc, dialogue);
    }
  },
  getNpcPos: (npcId) => {
    const found = world.npcs.find((n) => n.spec.id === npcId);
    return found ? { x: found.x, z: found.z } : null;
  },
  soundStatus: () => soundscape.status(),
};
