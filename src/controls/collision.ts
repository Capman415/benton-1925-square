import { BUILDINGS } from '../data/buildings';
import { COURTHOUSE_OUTLINE, LAYOUT } from '../data/layout';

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
  const nMain = x > -34 && x < 8 && z > -250 && z < -140;
  const sMain = x > -34 && x < 34 && z > 150 && z < 395;
  const wMain = z > -28 && z < 42 && x > -250 && x < -145;
  const eMain = z > -28 && z < 42 && x > 145 && x < 250;
  const capitol = x > 150 && x < 260 && z > 150 && z < 200;
  return square || nMain || sMain || wMain || eMain || capitol;
}

function hitsBuilding(x: number, z: number): boolean {
  if (pointInPoly(x, z, COURTHOUSE_OUTLINE)) return true;
  for (const b of BUILDINGS) {
    if (b.id === 'courthouse') continue;
    // Allow stepping slightly into the 3D recessed storefront entry vestibule on commercial fronts
    let x0 = b.x0 - RADIUS;
    let x1 = b.x1 + RADIUS;
    let z0 = b.z0 - RADIUS;
    let z1 = b.z1 + RADIUS;
    const isShop = b.id !== 'bank' && b.id !== 'capitol' && b.id !== 'cap-shops' && b.id !== 'cap-west';
    if (isShop) {
      const recessAllow = 1.6;
      if (b.side === 'north' && x > b.x0 + 3 && x < b.x1 - 3) z1 -= recessAllow;
      else if (b.side === 'south' && x > b.x0 + 3 && x < b.x1 - 3) z0 += recessAllow;
      else if (b.side === 'west' && z > b.z0 + 3 && z < b.z1 - 3) x1 -= recessAllow;
      else if (b.side === 'east' && z > b.z0 + 3 && z < b.z1 - 3) x0 += recessAllow;
    }
    if (x > x0 && x < x1 && z > z0 && z < z1) {
      return true;
    }
  }
  // Keep visitors off the theatre mass even if they slip behind the shops.
  if (x > 166 && x < 250 && z > 174 && z < 254) return true;
  // 807 Public Square long South Main wing extension (z = 246..295) & 1922 First Baptist Church (z = 307..384)
  if (x > -48.5 && x < -23.6 && z > 246 && z < 296) return true;
  if (x > -104 && x < -24.0 && z > 307 && z < 384) return true;
  return false;
}

export function canStand(x: number, z: number): boolean {
  if (!inPlayable(x, z)) return false;
  if (hitsBuilding(x, z)) return false;
  // Stay off the outer void; lawn is walkable.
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
  if (canStand(nx, z)) return { x: nx, z };
  if (canStand(x, nz)) return { x, z: nz };
  return { x, z };
}
