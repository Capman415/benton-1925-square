import * as THREE from 'three';
import { BUILDINGS } from '../data/buildings';
import { LAYOUT, type BuildingSpec } from '../data/layout';
import type { TextureBank } from './textures';

const WALK_TOP = 0.5;
const GUTTER_TOP = 0.025;
const CW = 0.9;

function makeStripMat(tex: THREE.Texture, opacity: number): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color: 0x140f0a,
    map: tex,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });
}

export function createContactBlobMat(
  bank: TextureBank,
  opacity = 0.36,
): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color: 0x120d09,
    map: bank.contactBlob,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });
}

export function addContactBlob(
  parent: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  sizeX: number,
  sizeZ = sizeX,
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(sizeX, sizeZ);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.renderOrder = 1;
  parent.add(m);
  return m;
}

/**
 * Adds a horizontal AO strip whose dark edge (v=0) lies along the specified line
 * and fades outward in (dirX, dirZ) over `depth` feet.
 */
function addAoStrip(
  parent: THREE.Group,
  mat: THREE.Material,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  y: number,
  outDir: 'north' | 'south' | 'east' | 'west',
): void {
  const w = Math.abs(x1 - x0);
  const d = Math.abs(z1 - z0);
  if (w < 0.2 || d < 0.2) return;
  const isEW = outDir === 'east' || outDir === 'west';
  const geo = new THREE.PlaneGeometry(isEW ? d : w, isEW ? w : d);
  geo.rotateX(-Math.PI / 2);
  // After rotateX(-PI/2): v=0 (dark edge) sits at +Z, v=1 (transparent) at -Z -> fades north (-Z).
  if (outDir === 'south') geo.rotateY(Math.PI);
  else if (outDir === 'west') geo.rotateY(Math.PI / 2);
  else if (outDir === 'east') geo.rotateY(-Math.PI / 2);

  const m = new THREE.Mesh(geo, mat);
  m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  m.renderOrder = 1;
  parent.add(m);
}

function addBuildingContactAO(
  group: THREE.Group,
  spec: BuildingSpec,
  baseMat: THREE.Material,
  awningMat: THREE.Material,
): void {
  if (spec.id === 'courthouse') return;
  const baseDepth = 2.8;
  const shadeDepth = spec.canopy ? 9.2 : spec.awning ? 6.8 : 0;
  const yBase = WALK_TOP + 0.024;
  const yShade = WALK_TOP + 0.018;

  if (spec.side === 'north') {
    // Front faces south (+Z)
    addAoStrip(group, baseMat, spec.x0, spec.x1, spec.z1, spec.z1 + baseDepth, yBase, 'south');
    if (shadeDepth > 0) {
      addAoStrip(group, awningMat, spec.x0, spec.x1, spec.z1, spec.z1 + shadeDepth, yShade, 'south');
    }
  } else if (spec.side === 'south') {
    // Front faces north (-Z)
    addAoStrip(group, baseMat, spec.x0, spec.x1, spec.z0 - baseDepth, spec.z0, yBase, 'north');
    if (shadeDepth > 0) {
      addAoStrip(group, awningMat, spec.x0, spec.x1, spec.z0 - shadeDepth, spec.z0, yShade, 'north');
    }
  } else if (spec.side === 'west') {
    // Front faces east (+X)
    addAoStrip(group, baseMat, spec.x1, spec.x1 + baseDepth, spec.z0, spec.z1, yBase, 'east');
    if (shadeDepth > 0) {
      addAoStrip(group, awningMat, spec.x1, spec.x1 + shadeDepth, spec.z0, spec.z1, yShade, 'east');
    }
  } else if (spec.side === 'east') {
    // Front faces west (-X)
    addAoStrip(group, baseMat, spec.x0 - baseDepth, spec.x0, spec.z0, spec.z1, yBase, 'west');
    if (shadeDepth > 0) {
      addAoStrip(group, awningMat, spec.x0 - shadeDepth, spec.x0, spec.z0, spec.z1, yShade, 'west');
    }
  }
}

/**
 * Builds GPU-cheap baked contact shadows / ambient occlusion strips across the Square:
 * - Building-to-sidewalk grounding strips
 * - Soft awning & metal canopy shade bands on the sidewalk
 * - Crisp curb-to-brick-gutter AO along all Square & Courthouse lawn curbs
 * Shared materials let batchStaticMeshes() collapse these into ~2 draw calls.
 */
export function buildSquareContactShadows(bank: TextureBank): THREE.Group {
  const group = new THREE.Group();
  group.name = 'square-contact-shadows';

  const baseMat = makeStripMat(bank.contactStrip, 0.34);
  const awningMat = makeStripMat(bank.contactStrip, 0.20);
  const curbAoMat = makeStripMat(bank.contactStrip, 0.30);

  // 1. Building-to-sidewalk contact shadows + awning/canopy grounding shade
  for (const spec of BUILDINGS) {
    addBuildingContactAO(group, spec, baseMat, awningMat);
  }

  // 2. Curb-to-gutter contact shadows around outer Square sidewalks
  const NF = LAYOUT.northFront;
  const SF = LAYOUT.southFront;
  const WF = LAYOUT.westFront;
  const EF = LAYOUT.eastFront;
  const SW = LAYOUT.sidewalk;
  const nWalkS = NF + SW;
  const sWalkN = SF - SW;
  const wWalkE = WF + SW;
  const eWalkW = EF - SW;
  const X0 = WF - 24;
  const X1 = EF + 70;
  const yCurb = GUTTER_TOP + 0.022;
  const curbDepth = 2.4;

  for (const [a, b] of [[X0, LAYOUT.nMainWest], [LAYOUT.nMainEast, X1]] as const) {
    addAoStrip(group, curbAoMat, a, b, nWalkS, nWalkS + curbDepth, yCurb, 'south');
  }
  for (const [a, b] of [[X0, LAYOUT.sMainWest], [LAYOUT.sMainEast, X1]] as const) {
    addAoStrip(group, curbAoMat, a, b, sWalkN - curbDepth, sWalkN, yCurb, 'north');
  }
  for (const [a, b] of [[nWalkS, LAYOUT.wMainNorth], [LAYOUT.wMainSouth, sWalkN]] as const) {
    addAoStrip(group, curbAoMat, wWalkE + CW, wWalkE + CW + curbDepth, a, b, yCurb, 'east');
  }
  for (const [a, b] of [[nWalkS, LAYOUT.eMainNorth], [LAYOUT.eMainSouth, sWalkN]] as const) {
    addAoStrip(group, curbAoMat, eWalkW - CW - curbDepth, eWalkW - CW, a, b, yCurb, 'west');
  }

  // 3. Courthouse lawn perimeter curb-to-gutter AO
  const lW = LAYOUT.lawnWest;
  const lE = LAYOUT.lawnEast;
  const lN = LAYOUT.lawnNorth;
  const lS = LAYOUT.lawnSouth;
  for (const [a, b] of [[lW - CW, -6.5], [6.5, lE + CW]] as const) {
    addAoStrip(group, curbAoMat, a, b, lN - CW - curbDepth, lN - CW, yCurb, 'north');
    addAoStrip(group, curbAoMat, a, b, lS + CW, lS + CW + curbDepth, yCurb, 'south');
  }
  addAoStrip(group, curbAoMat, lW - CW - curbDepth, lW - CW, lN, lS, yCurb, 'west');
  addAoStrip(group, curbAoMat, lE + CW, lE + CW + curbDepth, lN, lS, yCurb, 'east');

  return group;
}
