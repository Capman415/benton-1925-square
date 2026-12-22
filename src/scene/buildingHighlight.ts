import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

/**
 * Warm brass/gold hover + selection highlight for clickable 1925 buildings.
 *
 * Each building gets a crisp brass LineSegments2 frame around its footprint plus a
 * very faint warm wash. Nothing on the building's own materials is touched, so
 * daylight / golden-hour / evening transitions and the Evidence tint are unaffected.
 */

interface Frame {
  group: THREE.Group;
  lines: LineSegments2;
  wash: THREE.Mesh;
}

const HOVER_COLOR = 0xe6bf6a;
const SELECT_COLOR = 0xf2cd78;

function buildingIdOf(obj: THREE.Object3D | null): string | null {
  while (obj) {
    if (obj.userData.buildingId) return String(obj.userData.buildingId);
    obj = obj.parent;
  }
  return null;
}

function edgePositions(box: THREE.Box3): number[] {
  const { min, max } = box;
  const c = [
    [min.x, min.y, min.z], [max.x, min.y, min.z], [max.x, min.y, max.z], [min.x, min.y, max.z],
    [min.x, max.y, min.z], [max.x, max.y, min.z], [max.x, max.y, max.z], [min.x, max.y, max.z],
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  const out: number[] = [];
  for (const [a, b] of edges) out.push(...c[a], ...c[b]);
  return out;
}

export class BuildingHighlight {
  private frames = new Map<string, Frame>();
  private hoverId: string | null = null;
  private selectedId: string | null = null;
  private hoverMat: LineMaterial;
  private selectMat: LineMaterial;
  private washHoverMat: THREE.MeshBasicMaterial;
  private washSelectMat: THREE.MeshBasicMaterial;
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene, width: number, height: number, pixelRatio: number) {
    this.scene = scene;
    const mkLine = (color: number, linewidth: number) =>
      new LineMaterial({
        color,
        linewidth,
        transparent: true,
        opacity: 0.95,
        depthTest: true,
        depthWrite: false,
        toneMapped: false,
      });
    this.hoverMat = mkLine(HOVER_COLOR, 2.4);
    this.selectMat = mkLine(SELECT_COLOR, 3.2);
    const mkWash = (opacity: number) =>
      new THREE.MeshBasicMaterial({
        color: 0xe8b75a,
        transparent: true,
        opacity,
        depthWrite: false,
        toneMapped: false,
        side: THREE.FrontSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
    this.washHoverMat = mkWash(0.07);
    this.washSelectMat = mkWash(0.11);
    this.setSize(width, height, pixelRatio);
  }

  /** Collect world-space bounds of every mesh tagged with a buildingId (including children). */
  buildFrom(roots: THREE.Object3D[]): void {
    const boxes = new Map<string, THREE.Box3>();
    const tmp = new THREE.Box3();
    for (const root of roots) {
      root.updateWorldMatrix(true, true);
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh || !mesh.geometry) return;
        const id = buildingIdOf(mesh);
        if (!id) return;
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        if (!mesh.geometry.boundingBox) return;
        tmp.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
        const box = boxes.get(id);
        if (box) box.union(tmp);
        else boxes.set(id, tmp.clone());
      });
    }
    for (const [id, box] of boxes) {
      if (box.isEmpty()) continue;
      box.expandByVector(new THREE.Vector3(0.45, 0, 0.45));
      box.min.y = Math.max(box.min.y, 0.08);
      box.max.y += 0.35;
      const group = new THREE.Group();
      group.name = 'highlight-' + id;
      group.visible = false;

      const geo = new LineSegmentsGeometry();
      geo.setPositions(edgePositions(box));
      const lines = new LineSegments2(geo, this.hoverMat);
      lines.renderOrder = 5;
      lines.frustumCulled = false;
      group.add(lines);

      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const wash = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), this.washHoverMat);
      wash.position.copy(center);
      wash.renderOrder = 4;
      group.add(wash);

      this.scene.add(group);
      this.frames.set(id, { group, lines, wash });
    }
  }

  has(id: string): boolean {
    return this.frames.has(id);
  }

  get hover(): string | null {
    return this.hoverId;
  }

  get selected(): string | null {
    return this.selectedId;
  }

  setHover(id: string | null): void {
    if (id && !this.frames.has(id)) id = null;
    if (id === this.hoverId) return;
    this.hoverId = id;
    this.refresh();
  }

  setSelected(id: string | null): void {
    if (id && !this.frames.has(id)) id = null;
    if (id === this.selectedId) return;
    this.selectedId = id;
    this.refresh();
  }

  private refresh(): void {
    for (const [id, f] of this.frames) {
      if (id === this.selectedId) {
        f.group.visible = true;
        f.lines.material = this.selectMat;
        f.wash.material = this.washSelectMat;
      } else if (id === this.hoverId) {
        f.group.visible = true;
        f.lines.material = this.hoverMat;
        f.wash.material = this.washHoverMat;
      } else {
        f.group.visible = false;
      }
    }
  }

  setSize(width: number, height: number, pixelRatio: number): void {
    this.hoverMat.resolution.set(width * pixelRatio, height * pixelRatio);
    this.selectMat.resolution.set(width * pixelRatio, height * pixelRatio);
  }
}
