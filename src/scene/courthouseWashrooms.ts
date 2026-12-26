import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type V3 = [number, number, number];

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** 1920s Courthouse washrooms on the first floor. Dimensions are in feet. */
export function buildCourthouseWashrooms(side: -1 | 1): THREE.Group {
  const room = new THREE.Group();
  room.name = side < 0 ? 'west-washroom-1925' : 'east-washroom-1925';
  const rnd = seeded(1925);

  // Each wall-tile texture covers 2 ft x 2 ft: running-bond glazed subway tile.
  const wallTex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#a9a18d';
    ctx.fillRect(0, 0, w, h);
    const rows = 8, cols = 4;
    const th = h / rows, tw = w / cols;
    for (let r = 0; r < rows; r++) {
      for (let c = -1; c <= cols; c++) {
        const x = c * tw + (r % 2 ? tw / 2 : 0);
        const y = r * th;
        const n = Math.floor(rnd() * 10);
        const grad = ctx.createLinearGradient(0, y, 0, y + th);
        grad.addColorStop(0, `rgb(${246 - n},${241 - n},${224 - n})`);
        grad.addColorStop(0.5, `rgb(${235 - n},${229 - n},${209 - n})`);
        grad.addColorStop(1, `rgb(${218 - n},${211 - n},${190 - n})`);
        ctx.fillStyle = grad;
        ctx.fillRect(x + 2, y + 2, tw - 4, th - 4);
      }
    }
  });

  // Floor texture covers 4 ft x 4 ft of small black-and-white ceramic tile.
  const floorTex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#8d8778';
    ctx.fillRect(0, 0, w, h);
    const n = 8, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dark = (x + y) % 2 === 1;
      const v = Math.floor(rnd() * 12);
      ctx.fillStyle = dark ? `rgb(${48 + v},${52 + v},${48 + v})` : `rgb(${226 - v},${220 - v},${202 - v})`;
      ctx.fillRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3);
    }
  });

  const woodTex = canvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#79502e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const x = rnd() * w;
      ctx.strokeStyle = rnd() > 0.5 ? 'rgba(45,24,10,0.16)' : 'rgba(190,139,83,0.14)';
      ctx.lineWidth = 1 + rnd() * 3;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 5, h * 0.3, x - 5, h * 0.65, x + 2, h);
      ctx.stroke();
    }
  });

  const mirrorTex = canvasTexture(256, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#aeb9b5');
    g.addColorStop(0.35, '#dce1d8');
    g.addColorStop(0.48, '#b8c3bf');
    g.addColorStop(0.62, '#8f9e9b');
    g.addColorStop(1, '#c5cec7');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath();
    ctx.moveTo(w * 0.12, 0); ctx.lineTo(w * 0.32, 0);
    ctx.lineTo(w * 0.95, h); ctx.lineTo(w * 0.75, h);
    ctx.closePath(); ctx.fill();
  });

  const porcelain = new THREE.MeshStandardMaterial({ color: 0xf5f1e6, roughness: 0.2 });
  const porcelainShade = new THREE.MeshStandardMaterial({ color: 0xd8d5c9, roughness: 0.25 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc49a4c, roughness: 0.32, metalness: 0.48 });
  const oak = new THREE.MeshStandardMaterial({ map: woodTex, color: 0xffffff, roughness: 0.48 });
  const darkOak = new THREE.MeshStandardMaterial({ color: 0x4b2d19, roughness: 0.46 });
  const panelOak = new THREE.MeshStandardMaterial({ map: woodTex, color: 0xc9a989, roughness: 0.5 });
  const green = new THREE.MeshStandardMaterial({ color: 0x315b50, roughness: 0.32 });
  const darkTile = new THREE.MeshStandardMaterial({ color: 0x303a35, roughness: 0.4 });
  const wallTile = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.3 });
  const floorTile = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.38 });
  const upperWall = new THREE.MeshStandardMaterial({ color: 0xe8dfc8, roughness: 0.9 });
  const linen = new THREE.MeshStandardMaterial({ color: 0xeee5ce, roughness: 0.95 });
  const linenStripe = new THREE.MeshStandardMaterial({ color: 0x8c5b43, roughness: 0.95 });
  const water = new THREE.MeshStandardMaterial({ color: 0x718b86, roughness: 0.12, metalness: 0.1 });
  const drain = new THREE.MeshStandardMaterial({ color: 0x302e29, roughness: 0.5, metalness: 0.3 });
  const mirror = new THREE.MeshStandardMaterial({ map: mirrorTex, roughness: 0.16, metalness: 0.08, emissive: 0x252a28 });
  const soap = new THREE.MeshStandardMaterial({ color: 0xd9c79e, roughness: 0.65 });

  function add(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function box(parent: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh {
    return add(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  }
  function tube(parent: THREE.Object3D, mat: THREE.Material, points: V3[], radius: number, segments = 24): THREE.Mesh {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    return add(parent, new THREE.TubeGeometry(curve, segments, radius, 10, false), mat, 0, 0, 0);
  }
  function rod(parent: THREE.Object3D, mat: THREE.Material, a: V3, b: V3, radius: number, radial = 12): THREE.Mesh {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const mesh = add(parent, new THREE.CylinderGeometry(radius, radius, dir.length(), radial), mat, 0, 0, 0);
    mesh.position.copy(va).add(vb).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return mesh;
  }
  function lathe(parent: THREE.Object3D, mat: THREE.Material, profile: [number, number][], x: number, y: number, z: number, sx = 1, sz = 1): THREE.Mesh {
    const geo = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 40);
    const mesh = add(parent, geo, mat, x, y, z);
    mesh.scale.set(sx, 1, sz);
    return mesh;
  }
  function sphere(parent: THREE.Object3D, mat: THREE.Material, x: number, y: number, z: number, sx: number, sy = sx, sz = sx): THREE.Mesh {
    const mesh = add(parent, new THREE.SphereGeometry(1, 20, 14), mat, x, y, z);
    mesh.scale.set(sx, sy, sz);
    return mesh;
  }

  // u: outward distance from the hallway-side wall; 0 = hallway wall, 6.55 = outer wall.
  const X = (u: number): number => side * (7.55 + u);
  const north = -44.6, south = -31.8;

  function roomBox(mat: THREE.Material, u0: number, u1: number, y0: number, y1: number, z0: number, z1: number): THREE.Mesh {
    return box(room, mat, u1 - u0, y1 - y0, z1 - z0, X((u0 + u1) / 2), (y0 + y1) / 2, (z0 + z1) / 2);
  }

  // Floor: replace the visible surface with small checkered ceramic tiles.
  function floorPlane(mat: THREE.Material, u0: number, u1: number, z0: number, z1: number, y: number, tileFeet: number): void {
    const w = u1 - u0, d = z1 - z0;
    const geo = new THREE.PlaneGeometry(w, d);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tileFeet, uv.getY(i) * d / tileFeet);
    const mesh = add(room, geo, mat, X((u0 + u1) / 2), y, (z0 + z1) / 2);
    mesh.rotation.x = -Math.PI / 2;
  }
  floorPlane(darkTile, 0, 6.55, north, south, 0.018, 4);
  floorPlane(floorTile, 0.38, 6.17, north + 0.38, south - 0.38, 0.026, 4);

  // Wall lining. Each wall group faces into the room; local +Z points inward.
  function wall(length: number, x: number, z: number, rot: number, height: number, baseOffset: number): THREE.Group {
    const wg = new THREE.Group();
    wg.position.set(x, 0, z);
    wg.rotation.y = rot;
    room.add(wg);
    const depth = baseOffset + 0.06;
    box(wg, wallTile, length, height, depth, 0, height / 2, depth / 2);
    const tile = wg.children[wg.children.length - 1] as THREE.Mesh;
    // BoxGeometry groups: +x, -x, +y, -y, +z, -z; four vertices per face.
    const uv = tile.geometry.attributes.uv;
    for (let face = 0; face < 6; face++) {
      for (let k = 0; k < 4; k++) {
        const i = face * 4 + k;
        const fw = face < 2 ? depth : length;
        const fh = face === 2 || face === 3 ? depth : height;
        uv.setXY(i, uv.getX(i) * fw / 2, uv.getY(i) * fh / 2);
      }
    }
    box(wg, darkTile, length, 0.42, depth + 0.035, 0, 0.21, (depth + 0.035) / 2);
    box(wg, green, length, 0.20, depth + 0.025, 0, height - 0.10, (depth + 0.025) / 2);
    box(wg, green, length, 0.09, depth + 0.09, 0, height + 0.045, (depth + 0.09) / 2);
    return wg;
  }

  const H = 4.65;
  // North and south walls run the full width; long walls fit between their linings.
  wall(6.55, X(3.275), north, 0, H, 0.08);
  wall(6.55, X(3.275), south, Math.PI, H, 0.08);

  const zN = north + 0.14, zS = south - 0.14;
  const outerRot = side > 0 ? -Math.PI / 2 : Math.PI / 2;
  const innerRot = -outerRot;

  // Outer window wall: lower tile beneath the sill, full-height tile on either side.
  const outerX = side * 14.1;
  wall((-41.25) - zN, outerX, (zN - 41.25) / 2, outerRot, H, 0.07);
  wall(zS - (-36.75), outerX, (zS - 36.75) / 2, outerRot, H, 0.07);
  wall(4.5, outerX, -39.0, outerRot, 3.48, 0.07);

  // Hallway wall, split around the existing doorway and its projecting jambs.
  const hallX = side * 7.55;
  const doorN = -39.94, doorS = -35.06;
  wall(doorN - zN, hallX, (zN + doorN) / 2, innerRot, H, 0.07);
  wall(zS - doorS, hallX, (zS + doorS) / 2, innerRot, H, 0.07);

  // Warm painted upper walls, kept behind the window and clear of the doorway.
  function upper(length: number, x: number, z: number, rot: number, y0: number, y1: number): void {
    const p = add(room, new THREE.PlaneGeometry(length, y1 - y0), upperWall, x, (y0 + y1) / 2, z);
    p.rotation.y = rot;
  }
  upper(6.55, X(3.275), north + 0.025, 0, H, 13.30);
  upper(6.55, X(3.275), south - 0.025, Math.PI, H, 13.30);
  upper(-41.25 - north, side * 14.075, (north - 41.25) / 2, outerRot, H, 13.30);
  upper(south + 36.75, side * 14.075, (south - 36.75) / 2, outerRot, H, 13.30);
  upper(4.5, side * 14.075, -39, outerRot, 11.60, 13.30);
  upper(doorN - north, side * 7.575, (north + doorN) / 2, innerRot, H, 13.30);
  upper(south - doorS, side * 7.575, (south + doorS) / 2, innerRot, H, 13.30);
  upper(doorS - doorN, side * 7.575, -37.5, innerRot, 9.70, 13.30);

  // Crown molding.
  roomBox(darkOak, 0, 6.55, 12.95, 13.25, north, north + 0.16);
  roomBox(darkOak, 0, 6.55, 12.95, 13.25, south - 0.16, south);
  roomBox(darkOak, 6.39, 6.55, 12.95, 13.25, north + 0.16, south - 0.16);
  roomBox(darkOak, 0, 0.16, 12.95, 13.25, north + 0.16, south - 0.16);

  // ---- High-tank porcelain toilet against the north wall ----
  const toilet = new THREE.Group();
  toilet.name = 'porcelain-high-tank-toilet';
  toilet.position.set(X(3.30), 0.026, north + 0.14);
  room.add(toilet);

  // Profile travels up the outside, over the rim, and down into the bowl.
  lathe(toilet, porcelain, [
    [0, 0], [0.43, 0], [0.46, 0.06], [0.43, 0.14], [0.32, 0.22],
    [0.27, 0.48], [0.30, 0.72], [0.43, 0.94], [0.61, 1.15],
    [0.70, 1.32], [0.71, 1.40], [0.66, 1.44], [0.54, 1.43],
    [0.49, 1.34], [0.40, 1.16], [0.25, 1.02], [0, 0.98],
  ], 0, 0, 1.30, 1, 1.30);
  lathe(toilet, water, [[0, 0], [0.34, 0], [0.34, 0.015], [0, 0.015]], 0, 1.075, 1.30, 1, 1.30);

  // Dark varnished wooden seat, an open oval ring.
  const seat = add(toilet, new THREE.TorusGeometry(0.61, 0.105, 12, 48), oak, 0, 1.48, 1.32);
  seat.rotation.x = Math.PI / 2;
  seat.scale.set(1.08, 1.40, 0.48);

  // Raised wooden lid behind the seat.
  const lid = new THREE.Group();
  lid.position.set(0, 1.49, 0.48);
  lid.rotation.x = -0.12;
  toilet.add(lid);
  sphere(lid, darkOak, 0, 0.88, 0, 0.66, 0.91, 0.065);
  sphere(lid, oak, 0, 0.88, 0.045, 0.57, 0.80, 0.045);
  for (const sx of [-1, 1]) {
    box(toilet, brass, 0.16, 0.10, 0.24, sx * 0.34, 1.49, 0.50);
  }

  // Rear porcelain trap and supply connection.
  sphere(toilet, porcelain, 0, 0.92, 0.57, 0.30, 0.43, 0.40);

  // High wall-mounted cistern with molded lid and brass brackets.
  box(toilet, porcelain, 1.85, 1.12, 0.62, 0, 6.65, 0.39);
  box(toilet, porcelain, 1.98, 0.13, 0.72, 0, 7.27, 0.39);
  box(toilet, porcelainShade, 1.65, 0.12, 0.50, 0, 6.04, 0.39);
  box(toilet, porcelain, 1.91, 0.09, 0.66, 0, 6.15, 0.39);
  for (const sx of [-1, 1]) {
    box(toilet, brass, 0.10, 0.10, 0.72, sx * 0.65, 5.96, 0.36);
    rod(toilet, brass, [sx * 0.65, 5.96, 0.65], [sx * 0.65, 5.48, 0.04], 0.045);
  }
  // Brass flush pipe from cistern to the back of the bowl.
  tube(toilet, brass, [
    [0, 6.02, 0.39], [0, 5.65, 0.39], [0, 4.8, 0.34],
    [0, 2.1, 0.30], [0, 1.35, 0.32], [0, 1.05, 0.55],
  ], 0.075, 40);
  for (const y of [2.5, 4.2, 5.65]) {
    rod(toilet, brass, [0, y - 0.055, 0.34], [0, y + 0.055, 0.34], 0.115);
  }
  // Pull-chain lever beside the cistern.
  const cs = side < 0 ? 1 : -1;
  rod(toilet, brass, [cs * 0.55, 6.55, 0.70], [cs * 0.55, 6.55, 0.91], 0.10);
  rod(toilet, brass, [cs * 0.55, 6.55, 0.91], [cs * 1.18, 6.40, 0.91], 0.045);
  for (let i = 0; i < 22; i++) {
    const link = add(toilet, new THREE.TorusGeometry(0.035, 0.011, 6, 10), brass,
      cs * 1.18, 6.34 - i * 0.085, 0.91);
    link.scale.y = 1.35;
    if (i % 2) link.rotation.y = Math.PI / 2;
  }
  lathe(toilet, porcelain, [[0, 0], [0.055, 0.02], [0.085, 0.12], [0.065, 0.25], [0.035, 0.30], [0, 0.30]],
    cs * 1.18, 4.20, 0.91);

  // Water supply and shutoff valve beside the toilet.
  tube(toilet, brass, [[-cs * 0.95, 0.65, 0.02], [-cs * 0.95, 0.65, 0.22], [-cs * 0.95, 0.35, 0.30], [-cs * 0.30, 0.35, 0.65]], 0.045);
  rod(toilet, brass, [-cs * 0.95, 0.65, 0.20], [-cs * 0.95, 0.65, 0.38], 0.035);
  add(toilet, new THREE.TorusGeometry(0.10, 0.022, 8, 16), brass, -cs * 0.95, 0.65, 0.39);

  // ---- Oak stall partition across the north end ----
  const stallZ = -40.55;
  const stallBottom = 0.48, stallTop = 6.85;
  const open0 = 1.75, open1 = 4.85;

  function panel(parent: THREE.Object3D, width: number, height: number, cx: number, cy: number): void {
    box(parent, panelOak, width - 0.20, height - 0.20, 0.10, cx, cy, 0);
    for (const s of [-1, 1]) {
      box(parent, darkOak, 0.16, height, 0.17, cx + s * (width / 2 - 0.08), cy, 0);
      box(parent, darkOak, width - 0.30, 0.18, 0.17, cx, cy + s * (height / 2 - 0.09), 0);
    }
    box(parent, darkOak, width - 0.30, 0.13, 0.15, cx, cy - height * 0.08, 0);
    // Raised center panels on both faces.
    for (const face of [-1, 1]) {
      const lowerH = height * 0.42 - 0.38;
      const upperH = height * 0.58 - 0.38;
      box(parent, oak, width - 0.55, Math.max(0.2, lowerH), 0.045, cx, cy - height / 2 + 0.18 + lowerH / 2 + 0.06, face * 0.065);
      box(parent, oak, width - 0.55, Math.max(0.2, upperH), 0.045, cx, cy + height / 2 - 0.18 - upperH / 2 - 0.06, face * 0.065);
    }
  }

  const leftStart = 0.13, rightEnd = 6.42;
  for (const [a, b] of [[leftStart, open0], [open1, rightEnd]]) {
    const pg = new THREE.Group();
    pg.position.set(X((a + b) / 2), 0, stallZ);
    room.add(pg);
    panel(pg, b - a, stallTop - stallBottom, 0, (stallTop + stallBottom) / 2);
  }
  for (const u of [open0, open1]) {
    roomBox(darkOak, u - 0.10, u + 0.10, 0.16, 7.12, stallZ - 0.12, stallZ + 0.12);
    roomBox(brass, u - 0.12, u + 0.12, 0.03, 0.30, stallZ - 0.14, stallZ + 0.14);
  }
  roomBox(darkOak, leftStart, rightEnd, 7.02, 7.18, stallZ - 0.12, stallZ + 0.12);

  // Door hinged at the hallway-side post and swung inward, leaving the toilet visible.
  const door = new THREE.Group();
  door.name = 'oak-stall-door';
  door.position.set(X(open0 + 0.10), 0, stallZ);
  room.add(door);
  const doorWidth = open1 - open0 - 0.20;
  const doorBody = new THREE.Group();
  door.add(doorBody);
  // Build the door extending along local +X from the hinge.
  panel(doorBody, doorWidth, stallTop - stallBottom - 0.08, doorWidth / 2, (stallTop + stallBottom) / 2);
  for (const y of [1.35, 5.85]) {
    for (const f of [-1, 1]) {
      box(doorBody, brass, 0.48, 0.16, 0.035, 0.24, y, f * 0.105);
    }
    rod(doorBody, brass, [0, y - 0.16, 0], [0, y + 0.16, 0], 0.065);
  }
  for (const f of [-1, 1]) {
    box(doorBody, brass, 0.16, 0.48, 0.04, doorWidth - 0.28, 3.45, f * 0.11);
    sphere(doorBody, brass, doorWidth - 0.28, 3.45, f * 0.20, 0.09, 0.09, 0.09);
  }
  box(doorBody, brass, 0.42, 0.09, 0.06, doorWidth - 0.30, 3.85, -0.13);
  // Coat hook on the inside of the door.
  rod(doorBody, brass, [doorWidth / 2, 5.35, -0.09], [doorWidth / 2, 5.35, -0.30], 0.035);
  rod(doorBody, brass, [doorWidth / 2, 5.35, -0.30], [doorWidth / 2, 5.52, -0.34], 0.035);

  // East: +X goes outward. West: -X goes outward.
  // Rotate so the door extends outward and inward toward the north wall.
  const swing = THREE.MathUtils.degToRad(78);
  if (side > 0) {
    // local +X -> (cos, -sin) in (x,z); positive rotation takes +X toward -Z.
    door.rotation.y = swing;
  } else {
    // Start at PI so +X points west; rotate back toward -Z.
    door.rotation.y = Math.PI - swing;
  }

  // Brass toilet-paper holder with a linen/paper roll on the outer wall inside the stall.
  const paper = new THREE.Group();
  paper.position.set(side * 13.97, 2.35, -42.65);
  paper.rotation.y = outerRot;
  room.add(paper);
  box(paper, brass, 0.72, 0.30, 0.06, 0, 0, 0.03);
  for (const s of [-1, 1]) box(paper, brass, 0.06, 0.08, 0.36, s * 0.30, 0, 0.20);
  rod(paper, linen, [-0.25, 0, 0.29], [0.25, 0, 0.29], 0.18, 20);
  box(paper, linen, 0.46, 0.40, 0.025, 0, -0.20, 0.46);

  // ---- Pedestal sink on the outer wall, south of the window ----
  const sink = new THREE.Group();
  sink.name = 'porcelain-pedestal-sink';
  sink.position.set(side * 13.97, 0.026, -35.75);
  sink.rotation.y = outerRot;
  room.add(sink);

  lathe(sink, porcelain, [
    [0, 0], [0.43, 0], [0.46, 0.08], [0.40, 0.18], [0.29, 0.30],
    [0.22, 0.65], [0.20, 1.65], [0.25, 2.15], [0.40, 2.48], [0, 2.50],
  ], 0, 0, 0.77, 1, 0.85);

  lathe(sink, porcelain, [
    [0, 2.30], [0.35, 2.30], [0.62, 2.43], [0.88, 2.65],
    [1.02, 2.84], [1.04, 2.94], [0.98, 3.00], [0.84, 3.00],
    [0.77, 2.91], [0.64, 2.70], [0.40, 2.56], [0, 2.53],
  ], 0, 0, 0.91, 1.12, 0.79);
  rod(sink, drain, [0, 2.535, 0.91], [0, 2.555, 0.91], 0.09, 20);
  const drainRing = add(sink, new THREE.TorusGeometry(0.10, 0.022, 8, 20), brass, 0, 2.56, 0.91);
  drainRing.rotation.x = Math.PI / 2;

  // Porcelain backsplash.
  box(sink, porcelain, 2.20, 0.65, 0.12, 0, 3.20, 0.08);
  box(sink, porcelain, 2.28, 0.09, 0.18, 0, 3.55, 0.09);

  // Central curved brass spout and two cross-handle taps.
  rod(sink, brass, [0, 2.98, 0.30], [0, 3.10, 0.30], 0.13);
  tube(sink, brass, [[0, 3.05, 0.30], [0, 3.35, 0.30], [0, 3.48, 0.43], [0, 3.43, 0.65], [0, 3.30, 0.72]], 0.055);
  for (const s of [-1, 1]) {
    const x = s * 0.57;
    rod(sink, brass, [x, 2.97, 0.32], [x, 3.20, 0.32], 0.065);
    rod(sink, brass, [x - 0.15, 3.22, 0.32], [x + 0.15, 3.22, 0.32], 0.035);
    rod(sink, brass, [x, 3.22, 0.17], [x, 3.22, 0.47], 0.035);
    rod(sink, brass, [x, 3.20, 0.32], [x, 3.27, 0.32], 0.065);
    // Exposed supply pipes beneath the basin.
    tube(sink, brass, [[x * 0.65, 2.48, 0.48], [x * 0.65, 1.65, 0.48], [x * 0.65, 1.65, 0.03]], 0.045);
  }
  // Brass drain and P-trap returning into the wall.
  tube(sink, brass, [
    [0, 2.48, 1.10], [0.30, 2.30, 0.65], [0.43, 1.95, 0.48],
    [0.43, 1.25, 0.48], [0.43, 1.08, 0.35], [0.43, 1.20, 0.20],
    [0.43, 1.43, 0.16], [0.43, 1.43, 0.02],
  ], 0.065, 40);

  // Framed mirror above the sink.
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(0, 5.15, 0);
  sink.add(mirrorGroup);
  box(mirrorGroup, darkOak, 1.85, 2.30, 0.12, 0, 0, 0.07);
  box(mirrorGroup, oak, 1.70, 2.15, 0.10, 0, 0, 0.13);
  add(mirrorGroup, new THREE.PlaneGeometry(1.48, 1.93), mirror, 0, 0, 0.186);
  box(mirrorGroup, darkOak, 2.02, 0.12, 0.22, 0, 1.19, 0.10);
  box(mirrorGroup, brass, 0.30, 0.08, 0.04, 0, -1.08, 0.20);

  // Soap dish beside the sink.
  const soapDish = new THREE.Group();
  soapDish.position.set(0, 3.25, 0);
  sink.add(soapDish);
  const dishX = side > 0 ? 1.55 : -1.55;
  box(soapDish, porcelain, 0.62, 0.10, 0.38, dishX, 0, 0.20);
  box(soapDish, porcelain, 0.62, 0.30, 0.08, dishX, 0.10, 0.04);
  box(soapDish, porcelain, 0.62, 0.10, 0.06, dishX, 0.08, 0.37);
  sphere(soapDish, soap, dishX, 0.10, 0.20, 0.19, 0.065, 0.12);

  // Towel bar on the south wall, with a folded linen towel.
  const towel = new THREE.Group();
  towel.position.set(X(3.15), 3.65, south - 0.14);
  towel.rotation.y = Math.PI;
  room.add(towel);
  for (const s of [-1, 1]) {
    box(towel, brass, 0.16, 0.30, 0.06, s * 1.15, 0, 0.03);
    rod(towel, brass, [s * 1.15, 0, 0.05], [s * 1.15, 0, 0.34], 0.045);
  }
  rod(towel, brass, [-1.23, 0, 0.34], [1.23, 0, 0.34], 0.05);
  box(towel, linen, 1.15, 1.35, 0.055, -0.15, -0.64, 0.41);
  box(towel, linen, 1.15, 0.95, 0.055, -0.15, -0.44, 0.27);
  rod(towel, linen, [-0.725, 0, 0.34], [0.425, 0, 0.34], 0.085, 16);
  box(towel, linenStripe, 1.16, 0.09, 0.065, -0.15, -1.12, 0.415);
  box(towel, linenStripe, 1.16, 0.035, 0.065, -0.15, -0.99, 0.415);

  // Merge static details by material to keep draw calls low on classroom devices.
  room.updateMatrixWorld(true);
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  room.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mat = mesh.material as THREE.Material;
    let geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    geo.applyMatrix4(mesh.matrixWorld);
    for (const key of Object.keys(geo.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv') geo.deleteAttribute(key);
    }
    geo.clearGroups();
    geo.morphAttributes = {};
    const list = batches.get(mat) ?? [];
    list.push(geo);
    batches.set(mat, list);
    mesh.geometry.dispose();
  });
  const merged = new THREE.Group();
  merged.name = room.name;
  for (const [mat, geos] of batches) {
    const geo = mergeGeometries(geos, false);
    if (!geo) throw new Error('Unable to merge Courthouse washroom geometry');
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    merged.add(mesh);
    for (const g of geos) g.dispose();
  }
  return merged;
}
