import * as THREE from 'three';
import { assetUrl } from '../assetUrl';
import { downscaleTextureForMobile, IS_IOS, IS_IOS_ULTRA, TIER_BUDGET } from './deviceProfile';

/**
 * Two period flagpoles on the south (front) courthouse lawn, flanking the main entrance walk:
 *  - 48-star U.S. flag (1912–1959, 6 rows x 8 columns of stars), on the west side, which is the
 *    viewer's left when facing the courthouse from the south (the U.S. flag's own right / position of honour).
 *  - 1925 Illinois state flag (1915 Lucy Derwent design: Great Seal on white, WITHOUT the word
 *    "ILLINOIS", which was only added in 1969), on the east side.
 * Both cloths are subdivided planes pinned at the hoist and rippled with layered sine waves.
 */

const LAWN_Y = 0.06;

export interface LawnFlags {
  group: THREE.Group;
  update: (t: number) => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.381966;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

/** 48-star flag, official proportions 1 : 1.9 (hoist : fly). */
export function usFlag48Texture(): THREE.CanvasTexture {
  const H = IS_IOS ? (IS_IOS_ULTRA ? 100 : 136) : 420;
  const W = Math.round(H * 1.9); // 798
  const [c, ctx] = makeCanvas(W, H);
  const stripeH = H / 13;
  for (let i = 0; i < 13; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#b22234' : '#ffffff';
    ctx.fillRect(0, i * stripeH, W, stripeH + 0.6);
  }
  // Canton: 0.76 of hoist wide, 7 stripes tall.
  const cw = H * 0.76;
  const ch = stripeH * 7;
  ctx.fillStyle = '#3c3b6e';
  ctx.fillRect(0, 0, cw, ch);
  // 48 stars: 6 rows x 8 columns, equally spaced (1912–1959 layout).
  ctx.fillStyle = '#ffffff';
  const starR = stripeH * 0.4 * 1.05;
  for (let r = 0; r < 6; r++) {
    for (let col = 0; col < 8; col++) {
      const sx = ((col + 1) * cw) / 9;
      const sy = ((r + 1) * ch) / 7;
      drawStar(ctx, sx, sy, starR);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

function illinoisFlag1925Texture(): THREE.Texture {
  const t = new THREE.TextureLoader().load(assetUrl('flags/illinois-1925.png'), (loaded) => {
    if (IS_IOS) downscaleTextureForMobile(loaded, TIER_BUDGET.flagTexDim);
  });
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

interface Cloth {
  mesh: THREE.Mesh;
  base: Float32Array;
  w: number;
  h: number;
  phase: number;
}

function buildCloth(w: number, h: number, map: THREE.Texture, phase: number): Cloth {
  const geo = new THREE.PlaneGeometry(w, h, 28, 12);
  geo.translate(w / 2, 0, 0); // hoist edge at local x = 0
  const mat = new THREE.MeshStandardMaterial({
    map,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0.0,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  return { mesh, base: new Float32Array(pos.array as Float32Array), w, h, phase };
}

function waveCloth(cloth: Cloth, t: number): void {
  const pos = cloth.mesh.geometry.attributes.position as THREE.BufferAttribute;
  const arr = pos.array as Float32Array;
  const b = cloth.base;
  const tt = t + cloth.phase;
  // gentle gusting: overall wind strength breathes slowly
  const gust = 0.78 + 0.22 * Math.sin(tt * 0.53) * Math.sin(tt * 0.21 + 1.3);
  for (let i = 0; i < arr.length; i += 3) {
    const x = b[i];
    const y = b[i + 1];
    const u = Math.max(0, x / cloth.w); // 0 at hoist, 1 at fly
    const v = y / cloth.h + 0.5;
    const pin = Math.pow(u, 1.25); // pinned to the pole at the hoist
    const z =
      pin *
      gust *
      (Math.sin(u * 7.2 - tt * 5.4) * cloth.w * 0.075 +
        Math.sin(u * 13.5 - tt * 8.1 + v * 2.4) * cloth.w * 0.028 +
        Math.sin(v * 5.0 + u * 3.0 - tt * 6.3) * cloth.w * 0.014);
    const dy =
      pin * gust * (Math.sin(u * 5.5 - tt * 4.6 + 0.8) * cloth.h * 0.035 + Math.sin(u * 11.0 - tt * 7.4 + v * 3.0) * cloth.h * 0.012);
    // cloth shortens slightly in x as it billows, and droops a touch toward the fly
    const dx = -pin * Math.abs(z) * 0.35;
    arr[i] = x + dx;
    arr[i + 1] = y + dy - pin * cloth.h * 0.05;
    arr[i + 2] = z;
  }
  pos.needsUpdate = true;
  cloth.mesh.geometry.computeVertexNormals();
}

function buildFlagpole(
  group: THREE.Group,
  x: number,
  z: number,
  height: number,
  mats: { white: THREE.Material; brass: THREE.Material; stone: THREE.Material; rope: THREE.Material; cleat: THREE.Material },
): void {
  const pole = new THREE.Group();
  pole.position.set(x, LAWN_Y, z);

  // stepped stone / concrete plinth
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 3.2), mats.stone);
  plinth1.position.y = 0.275;
  plinth1.castShadow = true;
  plinth1.receiveShadow = true;
  pole.add(plinth1);
  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.7, 2.3), mats.stone);
  plinth2.position.y = 0.9;
  plinth2.castShadow = true;
  pole.add(plinth2);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 0.7, 16), mats.white);
  collar.position.y = 1.6;
  pole.add(collar);

  // white-painted tapered wooden pole
  const shaftH = height - 1.9;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.42, shaftH, 16), mats.white);
  shaft.position.y = 1.9 + shaftH / 2;
  shaft.castShadow = true;
  pole.add(shaft);

  // brass ball finial
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.35, 12), mats.brass);
  neck.position.y = height + 0.1;
  pole.add(neck);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 14), mats.brass);
  ball.position.y = height + 0.7;
  ball.castShadow = true;
  pole.add(ball);

  // truck / pulley just under the finial
  const truck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 12), mats.brass);
  truck.position.y = height - 0.15;
  pole.add(truck);

  // halyard: two thin rope lines on the south face of the pole, down to a cleat
  for (const dx of [-0.07, 0.07]) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, height - 4.6, 5), mats.rope);
    rope.position.set(dx, 4.2 + (height - 4.6) / 2, 0.36 - Math.abs(dx) * 0.2);
    pole.add(rope);
  }
  const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.1), mats.cleat);
  cleat.position.set(0, 4.1, 0.42);
  pole.add(cleat);

  group.add(pole);
}

export function buildLawnFlags(): LawnFlags {
  const group = new THREE.Group();
  group.name = 'lawn-flags';

  const mats = {
    white: new THREE.MeshStandardMaterial({ color: 0xf3f0e8, roughness: 0.55, metalness: 0.02 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd4a93a, roughness: 0.28, metalness: 0.85 }),
    stone: new THREE.MeshStandardMaterial({ color: 0xb9b3a6, roughness: 0.9 }),
    rope: new THREE.MeshStandardMaterial({ color: 0xd8cfb4, roughness: 0.95 }),
    cleat: new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: 0.5, metalness: 0.5 }),
  };

  // Tall white U.S. 48-star flagpole right (east) of the South entrance, matching the
  // 1912 South Main Street paving photograph (p. 36) where the white pole rises prominently
  // above the courthouse cornice just east of the south walk; companion 1925 Illinois pole west.
  const US_X = 10.5;
  const IL_X = -10.5;
  const US_Z = 50.5;
  const IL_Z = 55.0;
  const US_H = 42.5;
  const IL_H = 33.5;
  buildFlagpole(group, US_X, US_Z, US_H, mats);
  buildFlagpole(group, IL_X, IL_Z, IL_H, mats);

  const cloths: Cloth[] = [];

  // U.S. flag: 6.4 ft hoist x 12.2 ft fly, flying east (toward the walk) in the breeze.
  const usW = 12.2;
  const usH = usW / 1.9;
  const us = buildCloth(usW, usH, usFlag48Texture(), 0);
  us.mesh.position.set(US_X + 0.24, US_H - 0.9 - usH / 2, US_Z);
  group.add(us.mesh);
  cloths.push(us);

  // Illinois flag: 3:5 proportions, slightly smaller on the slightly shorter pole.
  const ilW = 11.2;
  const ilH = ilW * 0.6;
  const il = buildCloth(ilW, ilH, illinoisFlag1925Texture(), 1.7);
  il.mesh.position.set(IL_X + 0.24, IL_H - 0.9 - ilH / 2, IL_Z);
  group.add(il.mesh);
  cloths.push(il);

  // small brass clips at the hoist corners
  for (const c of cloths) {
    const topY = c.mesh.position.y + c.h / 2;
    const poleZ = c.mesh.position.z;
    for (const yy of [topY - 0.15, topY - c.h + 0.15]) {
      const clip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mats.brass);
      clip.position.set(c.mesh.position.x - 0.02, yy, poleZ + 0.2);
      group.add(clip);
    }
  }

  // slight yaw so the flags angle toward the prevailing breeze and read well from the walk
  for (const c of cloths) c.mesh.rotation.y = -0.18;

  return {
    group,
    update: (t: number) => {
      for (const c of cloths) waveCloth(c, t);
    },
  };
}
