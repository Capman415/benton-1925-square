import './style.css';
import * as THREE from 'three';
import { World } from './scene/world';
import { PlayerRig } from './controls/player';
import { Hud } from './ui/hud';
import { LANDMARKS } from './data/landmarks';
import { buildingById } from './data/buildings';
import { NPCS } from './data/npcs';
import { LocalHistoricalDialogue } from './dialogue/provider';
import { nextTime, timeLabel } from './scene/atmosphere';

const canvas = document.getElementById('scene') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.2, 1200);
const world = new World();
const hud = new Hud();
const player = new PlayerRig(camera, canvas);
const dialogue = new LocalHistoricalDialogue();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

hud.setLoading('Raising the courthouse…');
world.build(renderer);
hud.mountLandmarks();
hud.bindChrome();

hud.onLandmark = (id) => {
  const mark = LANDMARKS.find((l) => l.id === id);
  if (!mark) return;
  player.jumpTo(mark.x, mark.z, mark.yaw);
  hud.setModeLabel(false);
};

document.getElementById('btn-mode')?.addEventListener('click', () => {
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
document.getElementById('btn-lock')?.addEventListener('click', () => {
  player.toggleLock();
});
document.getElementById('btn-help')?.addEventListener('click', () => hud.toggleHelp());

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
  const hits = raycaster.intersectObjects(world.pickables, true);
  for (const hit of hits) {
    let obj: THREE.Object3D | null = hit.object;
    while (obj) {
      if (obj.userData.npcId) {
        const npc = NPCS.find((n) => n.id === obj?.userData.npcId);
        if (npc) hud.openDialogue(npc, dialogue);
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
function frame(): void {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const t = timer.getElapsed();
  player.update(dt);
  world.update(t, player.x, player.z);
  hud.setLockLabel(player.locked);
  hud.drawMinimap(player.mode === 'walk' ? player.x : camera.position.x, player.mode === 'walk' ? player.z : camera.position.z, player.yaw);
  const near = world.npcs.find((n) => Math.hypot(n.spec.x - player.x, n.spec.z - player.z) < 16);
  hud.setPrompt(near && player.mode === 'walk' ? `Click to speak with ${near.spec.name}` : null);
  renderer.render(world.scene, camera);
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
    player.setMode('orbit');
    hud.setModeLabel(true);
  },
  jumpPos: (x, z, yaw) => {
    player.jumpTo(x, z, yaw);
    hud.setModeLabel(false);
  },
};
