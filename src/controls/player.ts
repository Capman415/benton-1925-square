import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { resolveMove } from './collision';
import { LAYOUT } from '../data/layout';

export type CameraMode = 'walk' | 'orbit';

export class PlayerRig {
  readonly camera: THREE.PerspectiveCamera;
  readonly orbit: OrbitControls;
  mode: CameraMode = 'walk';
  yaw = Math.PI;
  pitch = 0.12;
  x = 0;
  y = 0;
  z = LAYOUT.southFront - LAYOUT.sidewalk / 2;
  moveResolver: ((x: number, y: number, z: number, nx: number, nz: number) => { x: number; y: number; z: number }) | null = null;
  locked = false;
  private keys = new Set<string>();
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private touch = { f: false, b: false, l: false, r: false };
  private canvas: HTMLCanvasElement;

  constructor(camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement) {
    this.camera = camera;
    this.canvas = canvas;
    this.orbit = new OrbitControls(camera, canvas);
    this.orbit.enableDamping = true;
    this.orbit.maxPolarAngle = Math.PI * 0.48;
    this.orbit.minDistance = 80;
    this.orbit.maxDistance = 420;
    this.orbit.target.set(0, 10, 10);
    this.orbit.enabled = false;
    this.bind();
    this.applyWalkCamera();
  }

  setMode(mode: CameraMode): void {
    this.mode = mode;
    this.orbit.enabled = mode === 'orbit';
    if (mode === 'orbit') {
      this.exitLock();
      this.camera.position.set(155, 270, 215);
      this.orbit.target.set(0, 0, 7);
      this.orbit.update();
    } else {
      this.applyWalkCamera();
    }
  }

  jumpTo(x: number, z: number, yaw: number): void {
    this.jumpTo3D(x, 0, z, yaw, -0.02);
  }

  jumpTo3D(x: number, y: number, z: number, yaw: number, pitch = -0.02): void {
    this.mode = 'walk';
    this.orbit.enabled = false;
    this.x = x;
    this.y = y;
    this.z = z;
    this.yaw = yaw;
    this.pitch = pitch;
    this.applyWalkCamera();
  }

  setTouch(dir: 'forward' | 'back' | 'left' | 'right', on: boolean): void {
    if (dir === 'forward') this.touch.f = on;
    if (dir === 'back') this.touch.b = on;
    if (dir === 'left') this.touch.l = on;
    if (dir === 'right') this.touch.r = on;
  }

  toggleLock(): void {
    if (this.locked) this.exitLock();
    else void this.canvas.requestPointerLock();
  }

  exitLock(): void {
    if (document.pointerLockElement) document.exitPointerLock();
    this.locked = false;
  }

  update(dt: number): void {
    if (this.mode === 'orbit') {
      this.orbit.update();
      return;
    }
    const speed = 28;
    let mx = 0;
    let mz = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.touch.f) mz += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.touch.b) mz -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.touch.l) mx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.touch.r) mx += 1;
    if (mx || mz) {
      const len = Math.hypot(mx, mz);
      mx /= len;
      mz /= len;
      const sin = Math.sin(this.yaw);
      const cos = Math.cos(this.yaw);
      const dx = (-mx * cos + mz * sin) * speed * dt;
      const dz = (mx * sin + mz * cos) * speed * dt;
      const speedScale = this.moveResolver ? 0.55 : 1.0;
      const sdx = dx * speedScale;
      const sdz = dz * speedScale;
      if (this.moveResolver) {
        const next = this.moveResolver(this.x, this.y, this.z, this.x + sdx, this.z + sdz);
        this.x = next.x;
        this.y = next.y;
        this.z = next.z;
      } else {
        const next = resolveMove(this.x, this.z, this.x + sdx, this.z + sdz);
        this.x = next.x;
        this.y = 0;
        this.z = next.z;
      }
    }
    this.applyWalkCamera();
  }

  private applyWalkCamera(): void {
    const eyeY = this.y + 5.6;
    this.camera.position.set(this.x, eyeY, this.z);
    const look = new THREE.Vector3(
      this.x + Math.sin(this.yaw) * Math.cos(this.pitch),
      eyeY + Math.sin(this.pitch),
      this.z + Math.cos(this.yaw) * Math.cos(this.pitch),
    );
    this.camera.lookAt(look);
  }

  private bind(): void {
    window.addEventListener('keydown', (e) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      this.keys.add(e.code);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.mode !== 'walk') return;
      this.dragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });
    window.addEventListener('pointerup', () => {
      this.dragging = false;
    });
    window.addEventListener('pointermove', (e) => {
      if (this.mode !== 'walk') return;
      if (this.locked) {
        this.yaw -= e.movementX * 0.0022;
        this.pitch -= e.movementY * 0.0022;
        this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch));
        return;
      }
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.yaw -= dx * 0.005;
      this.pitch -= dy * 0.005;
      this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch));
    });
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === this.canvas;
    });
  }
}
