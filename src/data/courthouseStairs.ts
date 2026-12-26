/** Shared geometry for the north and south Courthouse entrance steps (feet). */
export const COURTHOUSE_STEPS = [0, 1, 2, 3].map((i) => ({
  width: 12.0 + i * 0.6,
  height: 0.8,
  depth: 1.45,
  y: 2.9 - i * 0.8,
  offset: 1.0 + i * 1.15,
}));

export interface StairBounds {
  side: 'north' | 'south';
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  top: number;
}

export const COURTHOUSE_STAIR_BOUNDS: readonly StairBounds[] = (['north', 'south'] as const).flatMap((side) =>
  COURTHOUSE_STEPS.map((s, i) => {
    // Extend the upper step back to the door and include the iron handrails.
    const inner = i === 0 ? 0 : s.offset - s.depth / 2;
    const outer = s.offset + s.depth / 2;
    const half = Math.max(s.width / 2, 6.09);
    return {
      side,
      x0: -half,
      x1: half,
      z0: side === 'south' ? 46 + inner : -46 - outer,
      z1: side === 'south' ? 46 + outer : -46 - inner,
      top: s.y + s.height / 2,
    };
  }),
);

export function hitsCourthouseStairs(x: number, z: number, radius: number): boolean {
  const az = Math.abs(z);
  if (az < 44 || az > 52 + radius || Math.abs(x) > 7 + radius) return false;
  for (const b of COURTHOUSE_STAIR_BOUNDS) {
    const dx = Math.max(b.x0 - x, 0, x - b.x1);
    const dz = Math.max(b.z0 - z, 0, z - b.z1);
    if (dx * dx + dz * dz < radius * radius) return true;
  }
  return false;
}
