import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Performance pass (Chromebook / integrated-GPU friendly), run once after the world is built.
 *
 * 1. Shadow diet: small trim, thin poles and tiny props stop casting shadows.
 * 2. Static batching: meshes that never move and share one material are merged into one mesh
 *    per material per spatial cell. Originals stay in the graph (so every reference the app keeps
 *    to them still works) but move to an unused layer, which both the renderer and the default
 *    raycaster skip. Clicking uses a raycaster that also tests that layer, so picking is unchanged.
 *    Hover picking raycasts only layer 0, so it skips the hidden sources entirely.
 */

/** Layer holding merged-away source meshes (raycast-only for clicks). */
export const SOURCE_LAYER = 1;

export interface OptimizeStats {
  shadowCastersBefore: number;
  shadowCastersAfter: number;
  mergedSources: number;
  mergedMeshes: number;
}

/** Mark an object (and its subtree) as animated so batching leaves it alone. */
export function markDynamic(obj: THREE.Object3D): void {
  obj.userData.dynamic = true;
}

function buildingIdOf(obj: THREE.Object3D | null): string | null {
  while (obj) {
    if (obj.userData.buildingId) return String(obj.userData.buildingId);
    obj = obj.parent;
  }
  return null;
}

function isEffectivelyVisible(obj: THREE.Object3D, root: THREE.Object3D): boolean {
  let p: THREE.Object3D | null = obj;
  while (p) {
    if (!p.visible) return false;
    if (p === root) break;
    p = p.parent;
  }
  return true;
}

function hasDynamicAncestor(obj: THREE.Object3D, root: THREE.Object3D): boolean {
  let p: THREE.Object3D | null = obj;
  while (p) {
    if (p.userData.dynamic) return true;
    if (p === root) break;
    p = p.parent;
  }
  return false;
}

function insideExcluded(obj: THREE.Object3D, root: THREE.Object3D, excluded: Set<THREE.Object3D>): boolean {
  let p: THREE.Object3D | null = obj;
  while (p) {
    if (excluded.has(p)) return true;
    if (p === root) break;
    p = p.parent;
  }
  return false;
}

const _size = new THREE.Vector3();
const _box = new THREE.Box3();

export function countShadowCasters(scene: THREE.Object3D): number {
  let n = 0;
  scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && o.castShadow) n++;
  });
  return n;
}

export function reduceShadowCasters(
  roots: THREE.Object3D[],
  excluded: Set<THREE.Object3D>,
): void {
  for (const root of roots) {
    root.updateWorldMatrix(true, true);
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.castShadow) return;
      if (insideExcluded(mesh, root, excluded)) return;
      if (hasDynamicAncestor(mesh, root)) return;
      const geo = mesh.geometry;
      if (!geo) return;
      if (!geo.boundingBox) geo.computeBoundingBox();
      if (!geo.boundingBox) return;
      _box.copy(geo.boundingBox).applyMatrix4(mesh.matrixWorld);
      _box.getSize(_size);
      const dims = [_size.x, _size.y, _size.z].sort((a, b) => a - b);
      const maxDim = dims[2];
      const midDim = dims[1];
      // Tiny details (bulbs, bolts, muntins, small props) and thin poles / rods / wires.
      const tiny = maxDim < 1.6;
      const thin = midDim < 0.38 && maxDim < 40;
      if (tiny || thin) mesh.castShadow = false;
    });
  }
}

function attributeSignature(geo: THREE.BufferGeometry): string | null {
  const names = Object.keys(geo.attributes).sort();
  const parts: string[] = [];
  for (const n of names) {
    const a = geo.attributes[n] as THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
    if ((a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute) return null;
    parts.push(`${n}:${a.itemSize}:${a.normalized ? 1 : 0}:${a.array.constructor.name}`);
  }
  if (Object.keys(geo.morphAttributes).length) return null;
  return parts.join(',');
}

function reverseWinding(g: THREE.BufferGeometry): void {
  for (const name of Object.keys(g.attributes)) {
    const attr = g.attributes[name] as THREE.BufferAttribute;
    const size = attr.itemSize;
    const arr = attr.array as unknown as Record<number, number>;
    for (let i = 0; i < attr.count; i += 3) {
      for (let k = 0; k < size; k++) {
        const a = (i + 1) * size + k;
        const b = (i + 2) * size + k;
        const tmp = arr[a];
        arr[a] = arr[b];
        arr[b] = tmp;
      }
    }
  }
}

export function batchStaticMeshes(
  roots: THREE.Object3D[],
  excluded: Set<THREE.Object3D>,
  cellSize = 80,
  opts: { anyCellBeyond?: number } = {},
): { sources: number; merged: number } {
  let sources = 0;
  let merged = 0;
  const invRoot = new THREE.Matrix4();
  const rel = new THREE.Matrix4();
  const center = new THREE.Vector3();

  for (const root of roots) {
    if (excluded.has(root)) continue;
    root.updateWorldMatrix(true, true);
    invRoot.copy(root.matrixWorld).invert();

    const buckets = new Map<string, THREE.Mesh[]>();
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      if ((mesh as THREE.InstancedMesh).isInstancedMesh || (mesh as THREE.SkinnedMesh).isSkinnedMesh) return;
      if ((mesh as THREE.BatchedMesh).isBatchedMesh) return;
      if (insideExcluded(mesh, root, excluded)) return;
      if (mesh.userData.noBatch || mesh.userData.courthouseDoor || mesh.userData.exitCourthouse) return;
      if (hasDynamicAncestor(mesh, root)) return;
      if (Array.isArray(mesh.material)) return;
      if (!isEffectivelyVisible(mesh, root)) return;
      if (mesh.customDepthMaterial || mesh.customDistanceMaterial) return;
      const geo = mesh.geometry;
      if (!geo || !geo.attributes.position) return;
      const sig = attributeSignature(geo);
      if (sig === null) return;
      if (!geo.boundingBox) geo.computeBoundingBox();
      if (!geo.boundingBox) return;
      _box.copy(geo.boundingBox).applyMatrix4(mesh.matrixWorld);
      _box.getCenter(center);
      // Distant scenery (outer blocks, horizon) is batched without spatial cells.
      const far = opts.anyCellBeyond !== undefined && Math.hypot(center.x, center.z) > opts.anyCellBeyond;
      const cell = far ? 'far' : `${Math.floor(center.x / cellSize)},${Math.floor(center.z / cellSize)}`;
      const bid = buildingIdOf(mesh) ?? '';
      const mat = mesh.material as THREE.Material;
      const key = [
        mat.uuid,
        sig,
        mesh.castShadow ? 1 : 0,
        mesh.receiveShadow ? 1 : 0,
        mesh.renderOrder,
        bid,
        cell,
        mesh.layers.mask,
      ].join('|');
      const list = buckets.get(key);
      if (list) list.push(mesh);
      else buckets.set(key, [mesh]);
    });

    for (const list of buckets.values()) {
      if (list.length < 2) continue;
      const geos: THREE.BufferGeometry[] = [];
      for (const mesh of list) {
        rel.multiplyMatrices(invRoot, mesh.matrixWorld);
        let g = mesh.geometry.clone();
        if (g.index) g = g.toNonIndexed();
        g.clearGroups();
        g.applyMatrix4(rel);
        if (rel.determinant() < 0) reverseWinding(g);
        geos.push(g);
      }
      const mergedGeo = mergeGeometries(geos, false);
      for (const g of geos) g.dispose();
      if (!mergedGeo) continue;
      const first = list[0];
      const out = new THREE.Mesh(mergedGeo, first.material);
      out.name = 'batched';
      out.castShadow = first.castShadow;
      out.receiveShadow = first.receiveShadow;
      out.renderOrder = first.renderOrder;
      out.layers.mask = first.layers.mask;
      const bid = buildingIdOf(first);
      if (bid) out.userData.buildingId = bid;
      out.userData.batched = true;
      out.matrixAutoUpdate = false;
      root.add(out);
      merged++;
      for (const mesh of list) {
        mesh.userData.batchedSource = true;
        mesh.layers.set(SOURCE_LAYER);
        sources++;
      }
    }
  }
  return { sources, merged };
}

/** Freeze local matrices of static objects so per-frame matrix updates are skipped. */
export function freezeStaticMatrices(scene: THREE.Scene, dynamicRoots: Set<THREE.Object3D>): void {
  scene.updateMatrixWorld(true);
  const visit = (o: THREE.Object3D, dynamic: boolean) => {
    const dyn = dynamic || dynamicRoots.has(o) || Boolean(o.userData.dynamic);
    if (!dyn) {
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    }
    for (const c of o.children) visit(c, dyn);
  };
  for (const c of scene.children) visit(c, false);
}

/**
 * Merge rigid (non-skinned) meshes inside one moving unit — a car, cart, horse or person —
 * relative to that unit's root. Skinned meshes and anything under a Bone are left untouched,
 * and hidden meshes (e.g. headlight beams toggled at night) are skipped so toggles keep working.
 */
export function batchDynamicUnit(unit: THREE.Object3D): { sources: number; merged: number } {
  let sources = 0;
  let merged = 0;
  unit.updateWorldMatrix(true, true);
  const invRoot = new THREE.Matrix4().copy(unit.matrixWorld).invert();
  const rel = new THREE.Matrix4();
  const buckets = new Map<string, THREE.Mesh[]>();
  const underBone = (o: THREE.Object3D) => {
    let p: THREE.Object3D | null = o.parent;
    while (p && p !== unit) {
      if ((p as unknown as { isBone?: boolean }).isBone) return true;
      p = p.parent;
    }
    return false;
  };
  unit.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh || (mesh as THREE.InstancedMesh).isInstancedMesh) return;
    if ((mesh as unknown as { isBone?: boolean }).isBone) return;
    if (underBone(mesh)) return;
    if (Array.isArray(mesh.material)) return;
    if (!isEffectivelyVisible(mesh, unit)) return;
    if (mesh.userData.noBatch) return;
    const geo = mesh.geometry;
    if (!geo || !geo.attributes.position) return;
    const sig = attributeSignature(geo);
    if (sig === null) return;
    const key = [
      (mesh.material as THREE.Material).uuid,
      sig,
      mesh.castShadow ? 1 : 0,
      mesh.receiveShadow ? 1 : 0,
      mesh.renderOrder,
      mesh.layers.mask,
    ].join('|');
    const list = buckets.get(key);
    if (list) list.push(mesh);
    else buckets.set(key, [mesh]);
  });
  for (const list of buckets.values()) {
    if (list.length < 2) continue;
    const geos: THREE.BufferGeometry[] = [];
    for (const mesh of list) {
      rel.multiplyMatrices(invRoot, mesh.matrixWorld);
      let g = mesh.geometry.clone();
      if (g.index) g = g.toNonIndexed();
      g.clearGroups();
      g.applyMatrix4(rel);
      if (rel.determinant() < 0) reverseWinding(g);
      geos.push(g);
    }
    const mergedGeo = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!mergedGeo) continue;
    const first = list[0];
    const out = new THREE.Mesh(mergedGeo, first.material);
    out.name = 'batched-unit';
    out.castShadow = first.castShadow;
    out.receiveShadow = first.receiveShadow;
    out.renderOrder = first.renderOrder;
    out.layers.mask = first.layers.mask;
    // Keep click tags (npcId / pedestrianId live on ancestors, so nothing to copy here).
    unit.add(out);
    merged++;
    for (const mesh of list) {
      mesh.userData.batchedSource = true;
      mesh.layers.set(SOURCE_LAYER);
      sources++;
    }
  }
  return { sources, merged };
}
