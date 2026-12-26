import { BUILDINGS } from '../data/buildings';
import { COURTHOUSE_OUTLINE, LAYOUT } from '../data/layout';
import { hitsCourthouseStairs } from '../data/courthouseStairs';
import { CAVALLI_STORE } from '../data/cavalliStore';

const RADIUS = 1.7;

function pointInPoly(x: number, z: number, poly: ReadonlyArray<readonly [number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const zi = poly[i][1];
    const xj = poly[j][0];
    const zj = poly[j][1];
    const intersect = zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 0.00001) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function inPlayable(x: number, z: number): boolean {
  const square = x > -188 && x < 188 && z > -188 && z < 188;
  const nMain = x > -34 && x < 34 && z > -250 && z < -140;
  const sMain = x > -34 && x < 34 && z > 150 && z < 395;
  const wMain = z > -28 && z < 42 && x > -250 && x < -145;
  const eMain = z > -28 && z < 42 && x > 145 && x < 250;
  const capitol = x > 145 && x < 252 && z > 150 && z < 176;
  return square || nMain || sMain || wMain || eMain || capitol;
}

function hitsBuilding(x: number, z: number): boolean {
  if (pointInPoly(x, z, COURTHOUSE_OUTLINE)) return true;
  for (const b of BUILDINGS) {
    if (b.id === 'courthouse') continue;
    const x0 = b.x0 - RADIUS;
    const x1 = b.x1 + RADIUS;
    const z0 = b.z0 - RADIUS;
    const z1 = b.z1 + RADIUS;
    if (x > x0 && x < x1 && z > z0 && z < z1) {
      return true;
    }
  }
  if (
    x > CAVALLI_STORE.frontX - RADIUS && x < CAVALLI_STORE.backX + RADIUS &&
    z > CAVALLI_STORE.northZ - RADIUS && z < CAVALLI_STORE.southZ + RADIUS
  ) return true;
  // Keep visitors on the Capitol Theatre sidewalk and out of any rear service pockets.
  if (x > 159.5 && x < 255 && z > 174.2 && z < 255) return true;
  // 807 Public Square long South Main wing extension (z = 246..295) & 1922 First Baptist Church (z = 307..384)
  if (x > -48.5 && x < -23.6 && z > 246 && z < 296) return true;
  if (x > -104 && x < -24.0 && z > 307 && z < 384) return true;
  return false;
}

export function canStand(x: number, z: number): boolean {
  if (!inPlayable(x, z)) return false;
  if (hitsBuilding(x, z)) return false;
  // Solid perimeter around both stone stairways. The entrance trigger begins farther
  // out on the approach walk, so visitors can still enter without stepping into the stone.
  if (hitsCourthouseStairs(x, z, 1.0)) return false;
  const onLawn =
    x > LAYOUT.lawnWest + 1 &&
    x < LAYOUT.lawnEast - 1 &&
    z > LAYOUT.lawnNorth + 1 &&
    z < LAYOUT.lawnSouth - 1;
  if (onLawn && pointInPoly(x, z, COURTHOUSE_OUTLINE)) return false;
  return true;
}

export function resolveMove(x: number, z: number, nx: number, nz: number): { x: number; z: number } {
  if (canStand(nx, nz)) return { x: nx, z: nz };

  // Stop right at the stone stair perimeter instead of a whole movement step away.
  if (hitsCourthouseStairs(nx, nz, 1.0) && canStand(x, z)) {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      if (canStand(x + (nx - x) * mid, z + (nz - z) * mid)) lo = mid;
      else hi = mid;
    }
    const sx = x + (nx - x) * lo;
    const sz = z + (nz - z) * lo;
    // Slide along the perimeter when approaching diagonally.
    const remain = 1 - lo;
    const slideX = sx + (nx - x) * remain;
    const slideZ = sz + (nz - z) * remain;
    if (canStand(slideX, sz)) return { x: slideX, z: sz };
    if (canStand(sx, slideZ)) return { x: sx, z: slideZ };
    return { x: sx, z: sz };
  }

  if (canStand(nx, z)) return { x: nx, z };
  if (canStand(x, nz)) return { x, z: nz };
  return { x, z };
}
