import * as THREE from 'three';
import type { HatStyle } from '../data/npcs';

const smooth = (a: number, b: number, v: number): number => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Tuck existing hair beneath a hat. Only vertices above the hat's lower edge
 * are moved; visible hair below the brim keeps its original shape.
 */
export function tuckHairUnderHat(
  root: THREE.Object3D,
  anchor: THREE.Group,
  style: HatStyle,
  dims: { rx: number; rz: number; crownTop: number },
): void {
  if (style === 'none') return;
  const hat = anchor.children.find((c) => c.name === 'period-hat');
  if (!hat) return;
  root.updateMatrixWorld(true);
  anchor.updateMatrixWorld(true);
  const toHat = hat.matrixWorld.clone().invert();
  const fromHat = hat.matrixWorld.clone();

  // Conservative inner envelope of each hat, in hat-local coordinates.
  const top = dims.crownTop - hat.position.y;
  const envelope = (y: number): number => {
    const f = Math.max(0, y / Math.max(0.2, top + 0.035));
    switch (style) {
      case 'cloche': return y < 0.015 ? 1.04 : 1.04 * Math.sqrt(Math.max(0.05, 1 - Math.min(0.95, ((y - 0.015) / Math.max(0.27, top + 0.02)) ** 2)));
      case 'cap': return 1.02 * Math.sqrt(Math.max(0.08, 1 - Math.min(0.92, (Math.max(0, y - 0.01) / Math.max(0.185, top + 0.06)) ** 2)));
      case 'ushercap': return 0.88;
      case 'boater': return 1.02;
      case 'sodacap': return 1.02;
      default: return Math.max(0.72, 1.02 - 0.24 * f);
    }
  };

  root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh || Array.isArray(mesh.material)) return;
    const name = mesh.material.name.toLowerCase();
    const cards = name.includes('opacity') || name.includes('hair');
    if (!cards && !name.includes('head')) return;
    const original = mesh.geometry.attributes.position;
    if (!original) return;

    const changes = new Map<number, THREE.Vector3>();
    const world = new THREE.Vector3();
    const lower = style === 'cloche' ? -0.075 : style === 'cap' ? -0.015 : -0.005;
    for (let i = 0; i < original.count; i++) {
      mesh.getVertexPosition(i, world).applyMatrix4(mesh.matrixWorld);
      const p = world.clone().applyMatrix4(toHat);
      if (p.y < lower - 0.055) continue;
      const weight = smooth(lower - 0.055, lower + 0.025, p.y);
      const rx = dims.rx * envelope(Math.max(0, p.y));
      const rz = dims.rz * envelope(Math.max(0, p.y)) * (style === 'cloche' ? 1.03 : 1);
      const radial = Math.sqrt((p.x / rx) ** 2 + (p.z / rz) ** 2);
      const q = p.clone();
      if (radial > 1) {
        q.x /= radial;
        q.z /= radial;
      }
      const maxY = top + 0.015;
      if (q.y > maxY) q.y = maxY;
      if (q.distanceToSquared(p) < 1e-10) continue;
      p.lerp(q, weight);
      changes.set(i, p.applyMatrix4(fromHat));
    }
    if (!changes.size) return;

    mesh.geometry = mesh.geometry.clone();
    const values = new Float32Array(original.count * 3);
    for (let i = 0; i < original.count; i++) {
      values[i * 3] = original.getX(i);
      values[i * 3 + 1] = original.getY(i);
      values[i * 3 + 2] = original.getZ(i);
    }
    const pos = new THREE.Float32BufferAttribute(values, 3);
    mesh.geometry.setAttribute('position', pos);

    const sample = (i: number): THREE.Vector3 =>
      mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);

    for (const [i, target] of changes) {
      const base = new THREE.Vector3(values[i * 3], values[i * 3 + 1], values[i * 3 + 2]);
      const w0 = sample(i);
      const eps = 0.001;
      const axes: THREE.Vector3[] = [];
      for (let k = 0; k < 3; k++) {
        const v = base.clone();
        v.setComponent(k, v.getComponent(k) + eps);
        pos.setXYZ(i, v.x, v.y, v.z);
        axes.push(sample(i).sub(w0).divideScalar(eps));
      }
      const m = new THREE.Matrix4().makeBasis(axes[0], axes[1], axes[2]);
      const delta = target.clone().sub(w0);
      if (Math.abs(m.determinant()) > 1e-12) {
        delta.applyMatrix4(m.invert());
        base.add(delta);
      }
      pos.setXYZ(i, base.x, base.y, base.z);
    }
    pos.needsUpdate = true;
    mesh.geometry.computeBoundingBox();
    mesh.geometry.computeBoundingSphere();
  });
}
