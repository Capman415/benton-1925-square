import * as THREE from "three";
import { BUILDINGS } from "../data/buildings";
import { LAYOUT } from "../data/layout";
import { hitsCourthouseStairs } from "../data/courthouseStairs";
import type { BuiltNpc, CrowdSystem, Pedestrian } from "./people";

/** Personal space between people who are not walking together as a couple (feet). */
const PERSONAL_SPACE = 4.5;
const COUPLE_MIN = 2.6;
const COUPLE_MAX = 3.2;

type Kind = "crowd" | "proprietor" | "couple" | "stationary";
type Actor = BuiltNpc | Pedestrian;

interface Side {
  axis: "x" | "z";
  front: number;
  /** Direction from the storefront toward the street. */
  out: number;
}
const NORTH: Side = { axis: "z", front: LAYOUT.northFront, out: 1 };
const SOUTH: Side = { axis: "z", front: LAYOUT.southFront, out: -1 };
const EAST: Side = { axis: "x", front: LAYOUT.eastFront, out: -1 };
const WEST: Side = { axis: "x", front: LAYOUT.westFront, out: 1 };

function sidewalk(x: number, z: number, y: number): Side | null {
  if (y < 0.46) return null;
  if (
    z <= LAYOUT.northFront + LAYOUT.sidewalk &&
    z >= LAYOUT.northFront &&
    Math.abs(x) < 149
  )
    return NORTH;
  if (
    z >= LAYOUT.southFront - LAYOUT.sidewalk &&
    z <= LAYOUT.southFront &&
    x > -149 &&
    x < 230
  )
    return SOUTH;
  if (
    x >= LAYOUT.eastFront - LAYOUT.sidewalk &&
    x <= LAYOUT.eastFront &&
    z > -140 &&
    z < 154
  )
    return EAST;
  if (
    x <= LAYOUT.westFront + LAYOUT.sidewalk &&
    x >= LAYOUT.westFront &&
    z > -140 &&
    z < 154
  )
    return WEST;
  return null;
}

interface State {
  ox: number;
  oz: number;
  shownX: number;
  shownZ: number;
  dirX: number;
  dirZ: number;
  applied: boolean;
  initialized: boolean;
}
const states = new WeakMap<Actor, State>();

function stateFor(a: Actor): State {
  let s = states.get(a);
  if (!s) {
    s = {
      ox: 0,
      oz: 0,
      shownX: a.x,
      shownZ: a.z,
      dirX: 0,
      dirZ: 0,
      applied: false,
      initialized: false,
    };
    states.set(a, s);
  }
  return s;
}

interface Obstacle {
  x: number;
  z: number;
  r: number;
}

/** Canopy posts and curb furniture, used to keep widened walking lanes clear. */
const OBSTACLES: Obstacle[] = (() => {
  const list: Obstacle[] = [];
  for (const b of BUILDINGS) {
    if (!b.canopy) continue;
    const horizontal = b.side === "north" || b.side === "south";
    const lo = horizontal ? b.x0 : b.z0;
    const hi = horizontal ? b.x1 : b.z1;
    const width = hi - lo;
    const canW = b.id === "s807" || b.id === "w506" ? width + 0.2 : width - 0.4;
    const count = Math.max(2, Math.round(canW / 10.5) + 1);
    for (let i = 0; i < count; i++) {
      const along =
        (lo + hi) / 2 - canW / 2 + 1.1 + ((canW - 2.2) * i) / (count - 1);
      const depth = 8.8 - 0.55;
      if (b.side === "north") list.push({ x: along, z: b.z1 + depth, r: 0.95 });
      else if (b.side === "south")
        list.push({ x: along, z: b.z0 - depth, r: 0.95 });
      else if (b.side === "east")
        list.push({ x: b.x0 - depth, z: along, r: 0.95 });
      else if (b.side === "west")
        list.push({ x: b.x1 + depth, z: along, r: 0.95 });
    }
  }
  const n = LAYOUT.northFront + LAYOUT.sidewalk - 2.6;
  const s = LAYOUT.southFront - LAYOUT.sidewalk + 2.6;
  const w = LAYOUT.westFront + LAYOUT.sidewalk - 2.6;
  const e = LAYOUT.eastFront - LAYOUT.sidewalk + 2.6;
  const lamps: Array<[number, number]> = [
    [w, LAYOUT.wMainNorth - 2.5],
    [w, LAYOUT.wMainSouth + 2.5],
    [w, -88],
    [w, 95],
    [e, LAYOUT.eMainNorth - 2.5],
    [e, LAYOUT.eMainSouth + 2.5],
    [e, -88],
    [e, 95],
    [-82, n],
    [50, n],
    [110, n],
    [-82, s],
    [52, s],
    [w, n],
    [e, n],
    [w, s],
    [e, s],
    [-34, 158.9],
    [151.8, -72],
    [-142, -143.8],
    [141.5, -143.8],
    [-142, 157.6],
    [136, 157.6],
  ];
  for (const [x, z] of lamps) list.push({ x, z, r: 1.45 });
  return list;
})();

interface Entry {
  id: string;
  actor: Actor;
  group: THREE.Object3D;
  kind: Kind;
  state: State;
  bx: number;
  bz: number;
  x: number;
  z: number;
  y: number;
  weight: number;
  side: Side | null;
  moving: boolean;
}

function restore(a: Actor, group: THREE.Object3D): void {
  const s = states.get(a);
  if (!s || !s.applied) return;
  if (Math.abs(a.x - s.shownX) < 1e-5 && Math.abs(a.z - s.shownZ) < 1e-5) {
    a.x -= s.ox;
    a.z -= s.oz;
    group.position.x = a.x;
    group.position.z = a.z;
  } else {
    s.ox = 0;
    s.oz = 0;
    s.initialized = false;
  }
  s.applied = false;
}

/** Restore underlying route positions before the simulation advances another frame. */
export function restoreNpcSpacing(
  npcs: readonly BuiltNpc[],
  crowd: CrowdSystem,
): void {
  for (const n of npcs) restore(n, n.group);
  for (const p of crowd.pedestrians) restore(p, p.rig.group);
}

const clamp = THREE.MathUtils.clamp;

function cross(s: Side, x: number, z: number): number {
  return ((s.axis === "x" ? x : z) - s.front) * s.out;
}
function crossOf(a: Entry): number {
  return a.side ? cross(a.side, a.x, a.z) : 0;
}
function setCross(a: Entry, distance: number): void {
  const s = a.side!;
  const v = s.front + distance * s.out;
  if (s.axis === "x") a.x = v;
  else a.z = v;
}
function alongOf(a: Entry): number {
  return a.side?.axis === "x" ? a.z : a.x;
}
function addAlong(a: Entry, delta: number): void {
  if (a.side?.axis === "x") a.z += delta;
  else a.x += delta;
}

function constrain(a: Entry): void {
  if (a.weight === 0) {
    a.x = a.bx + a.state.ox;
    a.z = a.bz + a.state.oz;
    return;
  }
  const s = a.side;
  if (s) {
    const base = cross(s, a.bx, a.bz);
    let lo: number;
    let hi: number;
    let alongLimit: number;
    if (a.kind === "crowd") {
      lo = 4.15;
      hi = 8.2;
      alongLimit = 4.5;
    } else if (a.kind === "couple") {
      lo = 4.0;
      hi = 8.2;
      alongLimit = 3.5;
    } else if (a.kind === "proprietor") {
      lo = 1.35;
      hi = 3.5;
      alongLimit = 3.0;
    } else {
      lo = base - 1.5;
      hi = base + 1.5;
      alongLimit = 2.5;
    }
    lo = Math.max(1.1, Math.min(lo, base));
    hi = Math.min(10.2, Math.max(hi, base));
    setCross(a, clamp(crossOf(a), lo, hi));

    const baseAlong = s.axis === "x" ? a.bz : a.bx;
    const along = clamp(
      alongOf(a),
      baseAlong - alongLimit,
      baseAlong + alongLimit,
    );
    addAlong(a, along - alongOf(a));

    for (const o of OBSTACLES) {
      const dx = a.x - o.x;
      const dz = a.z - o.z;
      if (Math.abs(dx) > o.r || Math.abs(dz) > o.r) continue;
      const d = Math.hypot(dx, dz);
      if (d >= o.r) continue;
      const oc = cross(s, o.x, o.z);
      const oa = s.axis === "x" ? o.z : o.x;
      const diff = alongOf(a) - oa;
      const room = Math.sqrt(Math.max(0, o.r * o.r - diff * diff));
      // Stay on the storefront side of canopy posts and curb lamps.
      const candidate = oc - room;
      if (candidate >= lo) setCross(a, candidate);
    }
  } else {
    const limit = a.kind === "crowd" ? 3.6 : a.kind === "couple" ? 3.6 : 2.0;
    const dx = a.x - a.bx;
    const dz = a.z - a.bz;
    const d = Math.hypot(dx, dz);
    if (d > limit) {
      a.x = a.bx + (dx / d) * limit;
      a.z = a.bz + (dz / d) * limit;
    }
  }
  if (
    hitsCourthouseStairs(a.x, a.z, 1.0) &&
    !hitsCourthouseStairs(a.bx, a.bz, 1.0)
  ) {
    a.x = a.bx;
    a.z = a.bz;
  }
}

function movePair(
  a: Entry,
  b: Entry,
  ux: number,
  uz: number,
  amount: number,
): void {
  const total = a.weight + b.weight;
  if (total <= 0 || amount <= 0) return;
  const wa = a.weight / total;
  const wb = b.weight / total;
  a.x += ux * amount * wa;
  a.z += uz * amount * wa;
  b.x -= ux * amount * wb;
  b.z -= uz * amount * wb;
  constrain(a);
  constrain(b);
}

/** Move the more mobile person by any correction left after the other person hit a sidewalk edge. */
function finishCorrection(
  a: Entry,
  b: Entry,
  ux: number,
  uz: number,
  remaining: number,
): void {
  if (remaining <= 0.001) return;
  if (a.weight >= b.weight && a.weight > 0) {
    a.x += ux * remaining;
    a.z += uz * remaining;
    constrain(a);
  } else if (b.weight > 0) {
    b.x -= ux * remaining;
    b.z -= uz * remaining;
    constrain(b);
  }
}

function stableSign(a: Entry, b: Entry): number {
  return a.id < b.id ? 1 : -1;
}

function separate(a: Entry, b: Entry): void {
  if (a.weight + b.weight <= 0) return;
  if (Math.abs(a.y - b.y) > 1.5) return;

  if (a.kind === "couple" && b.kind === "couple") {
    const dx = a.x - b.x;
    const dz = a.z - b.z;
    const d = Math.hypot(dx, dz);
    if (d < 1e-5) return;
    if (d < COUPLE_MIN) movePair(a, b, dx / d, dz / d, COUPLE_MIN - d);
    else if (d > COUPLE_MAX) movePair(a, b, -dx / d, -dz / d, d - COUPLE_MAX);
    return;
  }

  const dx = a.x - b.x;
  const dz = a.z - b.z;
  if (Math.abs(dx) > 11 || Math.abs(dz) > 11) return;

  if (a.side && a.side === b.side) {
    const s = a.side;
    const lon = alongOf(a) - alongOf(b);
    const lat = crossOf(a) - crossOf(b);
    const ad = s.axis === "x" ? a.state.dirZ : a.state.dirX;
    const bd = s.axis === "x" ? b.state.dirZ : b.state.dirX;
    const opposing = a.moving && b.moving && ad * bd < -0.3;

    // Begin stepping aside before two oncoming walkers reach each other.
    const approaching = lon * ad < 0 || lon * bd > 0;
    let anticipate = false;
    if (
      opposing &&
      approaching &&
      Math.abs(lon) < 10 &&
      Math.abs(lon) >= PERSONAL_SPACE
    ) {
      anticipate = true;
    }
    if (!anticipate && Math.hypot(lon, lat) >= PERSONAL_SPACE) return;

    let sign: number;
    if (Math.abs(lat) > 0.2) sign = Math.sign(lat);
    else if (a.kind === "proprietor" || a.kind === "stationary") sign = -1;
    else if (b.kind === "proprietor" || b.kind === "stationary") sign = 1;
    else sign = stableSign(a, b);

    let required = PERSONAL_SPACE;
    if (anticipate) {
      // Gradually align toward separate passing lanes over the approach.
      const t = clamp((10 - Math.abs(lon)) / (10 - PERSONAL_SPACE), 0, 1);
      required = Math.sqrt(
        Math.max(
          0,
          PERSONAL_SPACE * PERSONAL_SPACE -
            Math.min(PERSONAL_SPACE, Math.abs(lon)) ** 2,
        ),
      );
      required = Math.max(required, 3.6 * t);
    } else {
      required = Math.sqrt(
        Math.max(0, PERSONAL_SPACE * PERSONAL_SPACE - lon * lon),
      );
    }

    // A passing pair on a narrow sidewalk should not shove each other backward.
    // If the lateral gap cannot be fully achieved, allow a brief closer pass and separate again afterward.
    let lateralRequest = required - lat * sign;

    if (!opposing && !anticipate && Math.abs(lon) > 2.4) {
      // Natural radial pushback when one person is ahead or behind another.
      const d = Math.hypot(dx, dz);
      if (d > 1e-5) {
        movePair(a, b, dx / d, dz / d, PERSONAL_SPACE - d);
        return;
      }
    }

    if (lateralRequest > 0) {
      const ux = s.axis === "x" ? s.out * sign : 0;
      const uz = s.axis === "z" ? s.out * sign : 0;
      movePair(a, b, ux, uz, lateralRequest);

      let newLon = alongOf(a) - alongOf(b);
      let newLat = crossOf(a) - crossOf(b);
      if (!anticipate) {
        const need = Math.sqrt(
          Math.max(0, PERSONAL_SPACE * PERSONAL_SPACE - newLon * newLon),
        );
        lateralRequest = need - newLat * sign;
        finishCorrection(a, b, ux, uz, lateralRequest);
        newLon = alongOf(a) - alongOf(b);
        newLat = crossOf(a) - crossOf(b);
        const remaining = Math.hypot(newLon, newLat);
        if (!opposing && remaining < PERSONAL_SPACE - 0.05) {
          const ls =
            Math.abs(newLon) > 0.15 ? Math.sign(newLon) : stableSign(a, b);
          const needLon = Math.sqrt(
            Math.max(0, PERSONAL_SPACE * PERSONAL_SPACE - newLat * newLat),
          );
          const lx = s.axis === "x" ? 0 : ls;
          const lz = s.axis === "x" ? ls : 0;
          movePair(a, b, lx, lz, Math.max(0, needLon - newLon * ls));
        } else if (opposing && remaining < 2.5) {
          // Keep at least a body-width gap if the sidewalk edge limits the sidestep.
          const ls =
            Math.abs(newLon) > 0.15 ? Math.sign(newLon) : stableSign(a, b);
          const needLon = Math.sqrt(Math.max(0, 2.5 * 2.5 - newLat * newLat));
          const lx = s.axis === "x" ? 0 : ls;
          const lz = s.axis === "x" ? ls : 0;
          movePair(a, b, lx, lz, Math.max(0, needLon - newLon * ls));
        }
      }
    }
    return;
  }

  const d = Math.hypot(dx, dz);
  if (d >= PERSONAL_SPACE) return;
  let ux: number;
  let uz: number;
  if (
    a.y < 0.46 &&
    b.y < 0.46 &&
    Math.abs(a.state.dirX) > 0.75 &&
    (a.kind === "crowd" || b.kind === "crowd")
  ) {
    // Step sideways across the lawn walk rather than pushing an oncoming walker backward.
    const sign = Math.abs(dz) > 0.15 ? Math.sign(dz) : stableSign(a, b);
    const need = Math.sqrt(Math.max(0, PERSONAL_SPACE * PERSONAL_SPACE - dx * dx));
    movePair(a, b, 0, sign, Math.max(0, need - dz * sign));
    const remain = Math.hypot(a.x - b.x, a.z - b.z);
    if (remain >= PERSONAL_SPACE - 0.05) return;
    const rx = a.x - b.x;
    const rz = a.z - b.z;
    const rd = Math.hypot(rx, rz);
    if (rd > 1e-4) movePair(a, b, rx / rd, rz / rd, PERSONAL_SPACE - remain);
    return;
  }
  if (d > 1e-4) {
    ux = dx / d;
    uz = dz / d;
  } else {
    const sign = stableSign(a, b);
    const hx = a.state.dirX || 1;
    const hz = a.state.dirZ;
    ux = -hz * sign;
    uz = hx * sign;
  }
  movePair(a, b, ux, uz, PERSONAL_SPACE - d);
  const after = Math.hypot(a.x - b.x, a.z - b.z);
  if (after < PERSONAL_SPACE - 0.05)
    finishCorrection(a, b, ux, uz, PERSONAL_SPACE - after);
}

/**
 * Apply smooth personal-space offsets to walking, paused and stationary outdoor characters.
 * Offsets are separate from route coordinates so paths never drift and waypoints remain reachable.
 */
export function applyNpcSpacing(
  npcs: readonly BuiltNpc[],
  crowd: CrowdSystem,
  dt: number,
  activeNpc: string | null,
  activePed: string | null,
): void {
  const list: Entry[] = [];
  const add = (
    id: string,
    actor: Actor,
    group: THREE.Object3D,
    kind: Kind,
    weight: number,
    moving: boolean,
  ): void => {
    const state = stateFor(actor);
    if (!group.visible) {
      state.ox = 0;
      state.oz = 0;
      state.initialized = false;
      return;
    }
    const y = group.position.y;
    list.push({
      id,
      actor,
      group,
      kind,
      state,
      bx: actor.x,
      bz: actor.z,
      x: actor.x,
      z: actor.z,
      y,
      weight,
      side: sidewalk(actor.x, actor.z, y),
      moving,
    });
  };

  const coupleHeld =
    activeNpc === "august_cavalli" || activeNpc === "netta_cavalli";
  for (const n of npcs) {
    const id = n.spec.id;
    const couple = id === "august_cavalli" || id === "netta_cavalli";
    const kind: Kind = couple ? "couple" : n.life ? "proprietor" : "stationary";
    let weight = couple ? 0.55 : n.life ? (n.life.broom ? 0 : 0.45) : 0.3;
    if (activeNpc === id || (couple && coupleHeld)) weight = 0;
    add(
      "npc:" + id,
      n,
      n.group,
      kind,
      weight,
      Boolean(n.life && n.life.speed > 0.2),
    );
  }
  for (const p of crowd.pedestrians) {
    add(
      p.id,
      p,
      p.rig.group,
      "crowd",
      activePed === p.id ? 0 : 1,
      p.pauseTimer <= 0,
    );
  }

  for (const a of list) {
    const s = a.state;
    if (a.kind === "crowd") {
      const p = a.actor as Pedestrian;
      const [tx, tz] = p.path[p.segIdx];
      const dx = tx - a.bx;
      const dz = tz - a.bz;
      const d = Math.hypot(dx, dz);
      if (d > 0.6) {
        s.dirX = dx / d;
        s.dirZ = dz / d;
      }
    } else {
      const n = a.actor as BuiltNpc;
      if (Math.hypot(n.vx, n.vz) > 0.1) {
        const d = Math.hypot(n.vx, n.vz);
        s.dirX = n.vx / d;
        s.dirZ = n.vz / d;
      } else if (!s.dirX && !s.dirZ && n.life) {
        const [p0, p1] = n.life.route;
        const d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
        s.dirX = (p1[0] - p0[0]) / d;
        s.dirZ = (p1[1] - p0[1]) / d;
      }
    }

    if (a.weight === 0) {
      a.x = a.bx + s.ox;
      a.z = a.bz + s.oz;
      continue;
    }

    // Opposing sidewalk walkers keep to their own right-hand side.
    if (
      a.kind === "crowd" &&
      a.side &&
      (Math.abs(s.dirX) > 0.75 || Math.abs(s.dirZ) > 0.75)
    ) {
      const side = a.side;
      const rx = -s.dirZ;
      const rz = s.dirX;
      const alongDirection =
        side.axis === "x" ? Math.abs(s.dirZ) : Math.abs(s.dirX);
      if (alongDirection > 0.75) {
        const rightOut = (side.axis === "x" ? rx : rz) * side.out;
        setCross(a, rightOut >= 0 ? 8.05 : 4.45);
      }
    }
    // Courthouse perimeter walkers also keep to separate directional lanes.
    if (a.kind === "crowd" && !a.side && a.y < 0.46 && Math.abs(s.dirX) > 0.75) {
      const rightZ = s.dirX; // right-hand vector for a mostly east/west heading
      if (a.bz > 0) {
        // South lawn: eastbound walkers stay toward the street; westbound pass on the courthouse side.
        a.z = a.bz + (rightZ >= 0 ? 0.4 : -3.2);
      } else {
        a.z = a.bz + (rightZ >= 0 ? 3.2 : -0.4);
      }
    }
    constrain(a);
  }

  for (let iter = 0; iter < 5; iter++) {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) separate(list[i], list[j]);
    }
  }

  const alpha = 1 - Math.exp(-Math.max(0, dt) * 5.5);
  for (const a of list) {
    const s = a.state;
    const tx = a.x - a.bx;
    const tz = a.z - a.bz;
    if (!s.initialized) {
      s.ox = tx;
      s.oz = tz;
      s.initialized = true;
    } else if (a.weight > 0) {
      let mx = (tx - s.ox) * alpha;
      let mz = (tz - s.oz) * alpha;
      const m = Math.hypot(mx, mz);
      const maxMove = 5.0 * dt;
      if (m > maxMove && m > 0) {
        mx *= maxMove / m;
        mz *= maxMove / m;
      }
      s.ox += mx;
      s.oz += mz;
    }
    // Offsets from a previous straight section must not carry a character off the sidewalk at a corner.
    a.x = a.bx + s.ox;
    a.z = a.bz + s.oz;
    if (a.weight > 0) constrain(a);
    s.ox = a.x - a.bx;
    s.oz = a.z - a.bz;
    a.actor.x = a.x;
    a.actor.z = a.z;
    a.group.position.x = a.x;
    a.group.position.z = a.z;
    s.shownX = a.x;
    s.shownZ = a.z;
    s.applied = true;
  }

  // Preserve the married couple's formation after smoothing and sidewalk constraints.
  const couple = list.filter((a) => a.kind === "couple");
  if (couple.length === 2) {
    const [a, b] = couple;
    const dx = a.x - b.x;
    const dz = a.z - b.z;
    const d = Math.hypot(dx, dz);
    const wanted = clamp(d, COUPLE_MIN, COUPLE_MAX);
    if (Math.abs(wanted - d) > 1e-5) {
      const bx = a.bx - b.bx;
      const bz = a.bz - b.bz;
      const bd = Math.hypot(bx, bz) || 1;
      const ux = d > 0.1 ? dx / d : bx / bd;
      const uz = d > 0.1 ? dz / d : bz / bd;
      const correction = wanted - d;
      const total = a.weight + b.weight;
      if (total > 0) {
        for (const [person, share] of [[a, a.weight / total], [b, -b.weight / total]] as const) {
          person.x += ux * correction * share;
          person.z += uz * correction * share;
          const s = person.state;
          s.ox = person.x - person.bx;
          s.oz = person.z - person.bz;
          person.actor.x = person.x;
          person.actor.z = person.z;
          person.group.position.x = person.x;
          person.group.position.z = person.z;
          s.shownX = person.x;
          s.shownZ = person.z;
        }
      }
    }
  }
}
