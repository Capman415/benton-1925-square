import * as THREE from 'three';
import { signTexture } from './textures';

export type InteriorViewId = 'hallway' | 'staircase' | 'courtroom';

export interface InteriorViewpoint {
  id: InteriorViewId;
  label: string;
  x: number;
  y: number; // floor height (camera sits at y + EYE_H)
  z: number;
  yaw: number;
  pitch: number;
}

export const INTERIOR_EYE_H = 5.6;

export const INTERIOR_VIEWS: InteriorViewpoint[] = [
  {
    id: 'hallway',
    label: '1st Floor Hallway',
    x: 0.4,
    y: 0,
    z: 21.5,
    yaw: Math.PI, // looking north (-Z) toward Court Docket, Vault doorway & Spiral Staircase
    pitch: -0.02,
  },
  {
    id: 'staircase',
    label: 'Spiral Walnut Staircase',
    x: 5.5,
    y: 0,
    z: -10.5,
    yaw: Math.PI + 0.52, // looking into the curving walnut spiral
    pitch: 0.28,
  },
  {
    id: 'courtroom',
    label: '2nd Floor Courtroom',
    x: 0,
    y: 14,
    z: 3.5,
    yaw: 0, // looking south (+Z) toward Judge's Bench, Jury Box, Pews & Arched Windows
    pitch: 0.04,
  },
];

// ---- Procedural interior textures ----

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function makeTex(c: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

function periodTileTexture(): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#ddd3be';
  ctx.fillRect(0, 0, S, S);
  const cells = 8;
  const step = S / cells;
  for (let r = 0; r < cells; r++) {
    for (let col = 0; col < cells; col++) {
      const x = col * step;
      const y = r * step;
      ctx.fillStyle = (r + col) % 2 === 0 ? '#e2d8c3' : '#cfc2a6';
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      // Small dark corner diamond accent
      ctx.fillStyle = '#4e463a';
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x + 6, y);
      ctx.lineTo(x, y + 6);
      ctx.lineTo(x - 6, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Subtle grout lines
  ctx.strokeStyle = 'rgba(70,60,46,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= cells; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, S);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(S, i * step);
    ctx.stroke();
  }
  return makeTex(c, 5, 9);
}

function woodPlankTexture(baseHex: string, grainHex: string, rx = 4, ry = 6): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, S, S);
  const planks = 8;
  const pw = S / planks;
  for (let i = 0; i < planks; i++) {
    const x = i * pw;
    const shade = (i % 3 - 1) * 8;
    ctx.fillStyle = shade > 0 ? 'rgba(255,235,205,0.06)' : 'rgba(20,10,5,0.08)';
    ctx.fillRect(x, 0, pw, S);
    ctx.strokeStyle = grainHex;
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 12; g++) {
      const gx = x + (g + 0.5) * (pw / 12);
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(gx + 3, S * 0.33, gx - 3, S * 0.66, gx, S);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(18,10,5,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, S);
    ctx.stroke();
  }
  return makeTex(c, rx, ry);
}

function plasterTexture(): THREE.CanvasTexture {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#ebe3d0';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 1800; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const px = Math.abs(x) * S;
    const py = Math.abs(y) * S;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,244,0.16)' : 'rgba(130,115,92,0.08)';
    ctx.fillRect(px, py, 3, 2);
  }
  return makeTex(c, 4, 3);
}

function flag48Texture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 280);
  const stripeH = 280 / 13;
  for (let i = 0; i < 13; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#9e2626' : '#f1ead8';
    ctx.fillRect(0, i * stripeH, 512, stripeH + 1);
  }
  // Union canton (48 stars: 6 rows x 8 cols)
  const cw = 210;
  const ch = stripeH * 7;
  ctx.fillStyle = '#1d3258';
  ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = '#f5f0e2';
  for (let r = 0; r < 6; r++) {
    for (let col = 0; col < 8; col++) {
      const sx = 14 + col * ((cw - 28) / 7);
      const sy = 13 + r * ((ch - 26) / 5);
      ctx.beginPath();
      ctx.arc(sx, sy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

// ---- Spiral staircase math (shared between geometry and walking physics) ----

const STAIR_CX = 0;
const STAIR_CZ = -18;
const STAIR_R_INNER = 2.4;
const STAIR_R_OUTER = 9.0;
const STAIR_FLOOR1_Y = 0;
const STAIR_FLOOR2_Y = 14;
// Angle 0 = +X (east); we start at south-east (angle = 0.25*PI) and sweep CCW
// around the north curved wall to south-west (angle = 1.55*PI) at Floor 2.
// Wait: in Three.js XZ, x = cx + r*cos(a), z = cz + r*sin(a).
// South is +Z (a = PI/2). North is -Z (a = -PI/2).
// Let's start at SE (a = 0.32*PI -> x=+4.8, z=-18+7.6=-10.4, right at the hallway north mouth!)
// and sweep CCW (decreasing a) through East (0), North (-PI/2), West (-PI), ending at SW (a = -1.28*PI -> x=-5.8, z=-18+7.0=-11.0)
// Actually let's check:
// At aStart = 0.30 * Math.PI: cos = 0.588, sin = 0.809 -> at r=6, x = +3.5, z = -13.1 (opens right to hallway!)
// Decreasing a by 1.38 * Math.PI -> aEnd = -1.08 * Math.PI: cos = -0.968, sin = 0.249 -> at r=6, x = -5.8, z = -16.5.
// Let's sweep 1.30 * Math.PI from aStart = 0.34 * Math.PI to aEnd = -0.96 * Math.PI:
// At aStart = 0.34*PI: cos=+0.48, sin=+0.88 -> r=6 => x=+2.9, z=-12.7 (entry from hallway)
// At aEnd = -0.96*PI: cos=-0.99, sin=-0.125 -> r=6 => x=-6.0, z=-18.8 (west side)
// Better yet, let's end at aEnd = -1.28*PI (= +0.72*PI): cos=-0.637, sin=+0.77 -> r=6 => x=-3.8, z=-13.4!
// That puts the top of the stairs at (-3.8, 14, -13.4), stepping directly SOUTH (+Z) onto the 2nd floor landing at z = -10..-4!
const STAIR_A_START = 0.32 * Math.PI; // ~57.6 deg (SE, right off the hallway)
const STAIR_A_SWEEP = -1.58 * Math.PI; // sweeps CCW through E, N, W to SW (-1.26*PI = 0.74*PI)
const STAIR_STEPS = 28;

function stairAngleToProgress(angle: number): number {
  // Map world angle atan2(z - STAIR_CZ, x - STAIR_CX) into [0, 1] along the CCW sweep
  let delta = angle - STAIR_A_START;
  while (delta > 0.35 * Math.PI) delta -= Math.PI * 2;
  while (delta < -1.85 * Math.PI) delta += Math.PI * 2;
  return delta / STAIR_A_SWEEP; // since STAIR_A_SWEEP < 0, negative delta gives positive progress
}

export class CourthouseInterior {
  readonly scene = new THREE.Scene();
  readonly pickables: THREE.Object3D[] = [];
  private built = false;

  build(): void {
    if (this.built) return;
    this.built = true;

    this.scene.background = new THREE.Color(0x1e1812);
    this.scene.fog = new THREE.Fog(0x28211a, 55, 130);

    // ---- Shared Materials ----
    const plasterMap = plasterTexture();
    const plasterMat = new THREE.MeshStandardMaterial({
      map: plasterMap,
      color: 0xf0e8d6,
      roughness: 0.88,
    });
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0xeae2d0,
      roughness: 0.9,
    });
    const walnutMap = woodPlankTexture('#7b4e2e', 'rgba(38,18,8,0.42)', 2, 3);
    const walnutMat = new THREE.MeshStandardMaterial({
      map: walnutMap,
      color: 0xd4a67e,
      roughness: 0.42,
      metalness: 0.04,
    });
    const darkWalnutMat = new THREE.MeshStandardMaterial({
      map: walnutMap,
      color: 0x9b6b45,
      roughness: 0.38,
      metalness: 0.05,
    });
    const floorWoodMat = new THREE.MeshStandardMaterial({
      map: woodPlankTexture('#6b4628', 'rgba(38,20,8,0.32)', 6, 8),
      roughness: 0.56,
    });
    const tileMat = new THREE.MeshStandardMaterial({
      map: periodTileTexture(),
      roughness: 0.52,
    });
    const vaultFloorMat = new THREE.MeshStandardMaterial({
      color: 0x8d887c,
      roughness: 0.86,
    });
    const oliveMetalMat = new THREE.MeshStandardMaterial({
      color: 0x42513d,
      roughness: 0.52,
      metalness: 0.38,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xc9a24b,
      roughness: 0.32,
      metalness: 0.72,
    });
    const globeMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e6,
      emissive: 0xffd996,
      emissiveIntensity: 1.15,
      roughness: 0.25,
    });
    const windowGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfff4d8,
      emissive: 0xffe8b8,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    const blindMat = new THREE.MeshStandardMaterial({
      color: 0x9b6b38,
      roughness: 0.58,
    });
    const greenLampMat = new THREE.MeshStandardMaterial({
      color: 0x1e6b3a,
      emissive: 0x1b5c30,
      emissiveIntensity: 0.45,
      roughness: 0.28,
    });
    const carpetMat = new THREE.MeshStandardMaterial({
      color: 0x6b2622,
      roughness: 0.92,
    });

    // ---- Base Lighting ----
    const hemi = new THREE.HemisphereLight(0xfff1d8, 0x5c4a38, 0.95);
    this.scene.add(hemi);

    const amb = new THREE.AmbientLight(0xffe9c8, 0.35);
    this.scene.add(amb);

    // ---- Build Sections ----
    this.buildFirstFloorHallway(plasterMat, ceilingMat, walnutMat, darkWalnutMat, tileMat, brassMat, globeMat, greenLampMat);
    this.buildRecordsVault(plasterMat, ceilingMat, walnutMat, vaultFloorMat, oliveMetalMat, brassMat, globeMat);
    this.buildSpiralStaircase(plasterMat, walnutMat, darkWalnutMat, brassMat, globeMat, windowGlowMat);
    this.buildSecondFloorCourtroom(
      plasterMat,
      ceilingMat,
      walnutMat,
      darkWalnutMat,
      floorWoodMat,
      brassMat,
      globeMat,
      windowGlowMat,
      blindMat,
      greenLampMat,
      carpetMat,
    );
  }

  private addBox(
    parent: THREE.Object3D,
    mat: THREE.Material,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
  ): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  private addHangingGlobe(
    parent: THREE.Object3D,
    brassMat: THREE.Material,
    globeMat: THREE.Material,
    x: number,
    ceilingY: number,
    z: number,
    drop = 2.6,
    addLight = true,
    lightIntensity = 18,
    lightDist = 32,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, ceilingY, z);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.25, 12), brassMat);
    canopy.position.y = -0.12;
    g.add(canopy);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, drop, 8), brassMat);
    rod.position.y = -drop / 2;
    g.add(rod);
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.35, 12), brassMat);
    holder.position.y = -drop;
    g.add(holder);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12), globeMat);
    globe.scale.set(1.08, 0.88, 1.08);
    globe.position.y = -drop - 0.65;
    g.add(globe);
    if (addLight) {
      const pt = new THREE.PointLight(0xffe0a6, lightIntensity, lightDist, 1.5);
      pt.position.y = -drop - 0.9;
      g.add(pt);
    }
    parent.add(g);
  }

  private buildFirstFloorHallway(
    plasterMat: THREE.Material,
    ceilingMat: THREE.Material,
    walnutMat: THREE.Material,
    darkWalnutMat: THREE.Material,
    tileMat: THREE.Material,
    brassMat: THREE.Material,
    globeMat: THREE.Material,
    greenLampMat: THREE.Material,
  ): void {
    const g = new THREE.Group();
    g.name = 'courthouse-hallway';

    // Period tile floor (x: -10..10, z: -12..26)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 38), tileMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 7);
    floor.receiveShadow = true;
    g.add(floor);

    // Ceiling (y = 13.4, leaving a solid 0.6 ft structural slab below the y = 14 courtroom floor)
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(20, 38), ceilingMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, 13.4, 7);
    g.add(ceil);

    // Ceiling trim beams
    for (const bz of [-6, 2, 10, 18]) {
      this.addBox(g, walnutMat, 20, 0.55, 0.7, 0, 13.12, bz);
    }

    // West wall (x = -10, z = -10..26)
    this.addBox(g, plasterMat, 0.6, 14, 36, -10.3, 7, 8);
    // Wainscoting + chair rail + baseboard on West wall
    this.addBox(g, walnutMat, 0.25, 4.4, 36, -9.95, 2.2, 8);
    this.addBox(g, darkWalnutMat, 0.38, 0.28, 36, -9.9, 4.45, 8);
    this.addBox(g, darkWalnutMat, 0.34, 0.55, 36, -9.9, 0.28, 8);

    // East wall (x = +10) with open doorway to Records Vault at z = -1..5
    this.addBox(g, plasterMat, 0.6, 14, 9, 10.3, 7, -5.5); // z: -10..-1
    this.addBox(g, plasterMat, 0.6, 14, 21, 10.3, 7, 15.5); // z: 5..26
    this.addBox(g, plasterMat, 0.6, 4.2, 6, 10.3, 11.9, 2); // header above vault doorway (y: 9.8..14)
    // East wainscoting segments
    this.addBox(g, walnutMat, 0.25, 4.4, 9, 9.95, 2.2, -5.5);
    this.addBox(g, darkWalnutMat, 0.38, 0.28, 9, 9.9, 4.45, -5.5);
    this.addBox(g, walnutMat, 0.25, 4.4, 21, 9.95, 2.2, 15.5);
    this.addBox(g, darkWalnutMat, 0.38, 0.28, 21, 9.9, 4.45, 15.5);

    // Vault doorway casing & plaque
    this.addBox(g, darkWalnutMat, 0.7, 9.8, 0.5, 10.0, 4.9, -1.0);
    this.addBox(g, darkWalnutMat, 0.7, 9.8, 0.5, 10.0, 4.9, 5.0);
    this.addBox(g, darkWalnutMat, 0.8, 0.65, 6.8, 10.0, 9.9, 2.0);
    const vaultSign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 0.95),
      new THREE.MeshStandardMaterial({
        map: signTexture('RECORDS VAULT', '#24180f', '#e7cf8e'),
        roughness: 0.45,
      }),
    );
    vaultSign.rotation.y = -Math.PI / 2;
    vaultSign.position.set(9.58, 10.75, 2.0);
    g.add(vaultSign);

    // South entrance wall (z = 26) with clickable double exit doors
    this.addBox(g, plasterMat, 20.6, 14, 0.6, 0, 7, 26.3);
    this.addBox(g, walnutMat, 20, 4.4, 0.25, 0, 2.2, 25.95);

    const exitDoorGroup = new THREE.Group();
    exitDoorGroup.userData.exitCourthouse = true;
    this.addBox(exitDoorGroup, darkWalnutMat, 8.8, 10.2, 0.45, 0, 5.1, 25.85);
    for (const dx of [-1.9, 1.9]) {
      const leaf = this.addBox(exitDoorGroup, walnutMat, 3.6, 9.2, 0.35, dx, 4.6, 25.68);
      leaf.userData.exitCourthouse = true;
      const pane = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 4.0),
        new THREE.MeshStandardMaterial({
          color: 0xeaf2f6,
          emissive: 0xffeacc,
          emissiveIntensity: 0.55,
          roughness: 0.2,
        }),
      );
      pane.rotation.y = Math.PI;
      pane.position.set(dx, 6.2, 25.48);
      pane.userData.exitCourthouse = true;
      exitDoorGroup.add(pane);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), brassMat);
      knob.position.set(dx > 0 ? 0.55 : -0.55, 3.8, 25.42);
      exitDoorGroup.add(knob);
    }
    const exitSign = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 0.9),
      new THREE.MeshStandardMaterial({
        map: signTexture('EXIT TO PUBLIC SQUARE', '#24180f', '#f0dca2'),
        roughness: 0.45,
      }),
    );
    exitSign.rotation.y = Math.PI;
    exitSign.position.set(0, 10.9, 25.82);
    exitSign.userData.exitCourthouse = true;
    exitDoorGroup.add(exitSign);
    g.add(exitDoorGroup);
    this.pickables.push(exitDoorGroup);

    // Decorative wood-trimmed office doors along west & east walls
    const officeDoors: Array<[number, number, number, string]> = [
      [-9.8, -2.5, Math.PI / 2, 'COUNTY CLERK'],
      [-9.8, 18.5, Math.PI / 2, 'TREASURER'],
      [9.8, 15.5, -Math.PI / 2, 'SHERIFF'],
    ];
    for (const [dx, dz, rot, label] of officeDoors) {
      const dg = new THREE.Group();
      dg.position.set(dx, 0, dz);
      dg.rotation.y = rot;
      this.addBox(dg, darkWalnutMat, 4.4, 9.2, 0.35, 0, 4.6, 0);
      this.addBox(dg, walnutMat, 3.6, 8.6, 0.25, 0, 4.3, 0.12);
      const transom = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 1.3),
        new THREE.MeshStandardMaterial({ color: 0xf4ebd6, roughness: 0.3 }),
      );
      transom.position.set(0, 8.0, 0.26);
      dg.add(transom);
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 0.65),
        new THREE.MeshStandardMaterial({
          map: signTexture(label, '#1e160f', '#e7cf8e'),
          roughness: 0.45,
        }),
      );
      sign.position.set(0, 9.7, 0.22);
      dg.add(sign);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), brassMat);
      knob.position.set(1.3, 3.5, 0.3);
      dg.add(knob);
      g.add(dg);
    }

    // ---- Wooden "COURT DOCKET" Counter/Desk (West side, z = 6..13.5) ----
    const docket = new THREE.Group();
    docket.position.set(-6.6, 0, 9.6);
    // Main paneled wood counter
    this.addBox(docket, walnutMat, 3.2, 3.6, 7.2, 0, 1.8, 0);
    this.addBox(docket, darkWalnutMat, 3.6, 0.28, 7.6, 0.1, 3.7, 0); // counter top
    // Raised privacy modesty rail & transaction shelf
    this.addBox(docket, walnutMat, 0.35, 1.35, 7.2, 1.5, 4.35, 0);
    this.addBox(docket, darkWalnutMat, 1.15, 0.22, 7.5, 1.55, 5.05, 0);
    // Crisp "COURT DOCKET" sign on the hallway-facing front (+X)
    const docketSign = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 1.25),
      new THREE.MeshStandardMaterial({
        map: signTexture('COURT DOCKET', '#f2e8d2', '#261a10'),
        roughness: 0.55,
      }),
    );
    docketSign.rotation.y = Math.PI / 2;
    docketSign.position.set(1.66, 2.35, 0);
    docket.add(docketSign);
    // Open leather-bound docket ledger book on counter
    this.addBox(docket, new THREE.MeshStandardMaterial({ color: 0x5c2418, roughness: 0.7 }), 1.4, 0.14, 1.9, 0.1, 3.9, 1.2);
    this.addBox(docket, new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.85 }), 1.28, 0.16, 1.78, 0.1, 3.94, 1.2);
    // Green banker's lamp on docket counter
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.15, 10), brassMat);
    lBase.position.set(0.3, 3.92, -1.8);
    docket.add(lBase);
    const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), brassMat);
    lStem.position.set(0.3, 4.45, -1.8);
    docket.add(lStem);
    const lShade = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.9, 10), greenLampMat);
    lShade.rotation.z = Math.PI / 2;
    lShade.position.set(0.3, 5.0, -1.8);
    docket.add(lShade);
    g.add(docket);

    // Framed historic county prints along East wall
    for (const fz of [8.5, 11.8, 19.5]) {
      this.addBox(g, darkWalnutMat, 0.18, 2.4, 1.9, 9.88, 7.6, fz);
      this.addBox(g, new THREE.MeshStandardMaterial({ color: 0xd9cbb0, roughness: 0.8 }), 0.2, 1.95, 1.45, 9.84, 7.6, fz);
    }

    // Hanging warm milk-glass globe ceiling fixtures down hallway center
    for (const hz of [-4, 5, 14, 21]) {
      this.addHangingGlobe(g, brassMat, globeMat, 0, 13.4, hz, 2.3, true, 18, 32);
    }

    this.scene.add(g);
  }

  private buildRecordsVault(
    plasterMat: THREE.Material,
    ceilingMat: THREE.Material,
    walnutMat: THREE.Material,
    vaultFloorMat: THREE.Material,
    oliveMetalMat: THREE.Material,
    brassMat: THREE.Material,
    globeMat: THREE.Material,
  ): void {
    const g = new THREE.Group();
    g.name = 'courthouse-records-vault';

    // Vault room: x = 10..24, z = -6..10, y = 0..14
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 16), vaultFloorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(17, 0.01, 2);
    g.add(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, 16), ceilingMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(17, 13.4, 2);
    g.add(ceil);

    // North, South, East vault walls
    this.addBox(g, plasterMat, 14.6, 14, 0.6, 17, 7, -6.3);
    this.addBox(g, plasterMat, 14.6, 14, 0.6, 17, 7, 10.3);
    this.addBox(g, plasterMat, 0.6, 14, 16.6, 24.3, 7, 2);

    // Helper: olive-green metal cubby-slot document shelving bank (from documentary 4:14-4:27)
    const addCubbyBank = (x: number, z: number, rotY: number, width: number) => {
      const bank = new THREE.Group();
      bank.position.set(x, 0, z);
      bank.rotation.y = rotY;
      const h = 9.4;
      const d = 1.6;
      // Back & outer frame
      this.addBox(bank, oliveMetalMat, width, h, 0.16, 0, h / 2, -d / 2);
      this.addBox(bank, oliveMetalMat, width, 0.25, d, 0, h, 0);
      this.addBox(bank, oliveMetalMat, width, 0.35, d, 0, 0.18, 0);
      // Vertical dividers with brass edge trim strips (just like the documentary!)
      const cols = Math.max(2, Math.round(width / 2.6));
      for (let c = 0; c <= cols; c++) {
        const cx = -width / 2 + (c * width) / cols;
        this.addBox(bank, oliveMetalMat, 0.14, h, d, cx, h / 2, 0);
        this.addBox(bank, brassMat, 0.08, h - 0.3, 0.06, cx, h / 2, d / 2 + 0.02);
      }
      // Horizontal pigeonhole cubby shelves (10 rows)
      const rows = 10;
      for (let r = 1; r < rows; r++) {
        const ry = 0.4 + (r * (h - 0.6)) / rows;
        this.addBox(bank, oliveMetalMat, width - 0.1, 0.08, d - 0.08, 0, ry, 0);
      }
      g.add(bank);
    };

    // Line East, North, and South walls of the Records Vault with olive-green cubby shelving
    addCubbyBank(23.1, 2.0, -Math.PI / 2, 13.4);
    addCubbyBank(17.2, -5.1, 0, 11.2);
    addCubbyBank(17.2, 9.1, Math.PI, 11.2);

    // Reading table in center of vault with heavy deed book
    this.addBox(g, walnutMat, 3.4, 0.22, 5.4, 16.5, 3.0, 2.0);
    for (const lx of [15.1, 17.9]) {
      for (const lz of [-0.4, 4.4]) {
        this.addBox(g, walnutMat, 0.22, 3.0, 0.22, lx, 1.5, lz);
      }
    }
    this.addBox(g, new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.7 }), 1.4, 0.28, 1.9, 16.5, 3.24, 2.2);

    // Vault ceiling globe light
    this.addHangingGlobe(g, brassMat, globeMat, 16.5, 13.4, 2.0, 2.2, true, 18, 28);

    this.scene.add(g);
  }

  private buildSpiralStaircase(
    plasterMat: THREE.Material,
    walnutMat: THREE.Material,
    darkWalnutMat: THREE.Material,
    brassMat: THREE.Material,
    globeMat: THREE.Material,
    windowGlowMat: THREE.Material,
  ): void {
    const g = new THREE.Group();
    g.name = 'courthouse-spiral-staircase';

    // Curved plaster rotunda enclosure (radius 10.2, y = 0..28) wrapping the north/east/west arc
    // Open on the south (+Z) toward the 1st-floor hallway and 2nd-floor landing
    const wallSegs = 28;
    const wallR = 10.1;
    const a0 = 0.24 * Math.PI; // SE opening edge
    const a1 = -1.24 * Math.PI; // SW opening edge
    for (let i = 0; i < wallSegs; i++) {
      const t0 = a0 + ((a1 - a0) * i) / wallSegs;
      const t1 = a0 + ((a1 - a0) * (i + 1)) / wallSegs;
      const tm = (t0 + t1) / 2;
      const segW = 2 * wallR * Math.sin(Math.abs(t1 - t0) / 2) + 0.2;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(segW, 28, 0.65), plasterMat);
      wall.position.set(STAIR_CX + Math.cos(tm) * wallR, 14, STAIR_CZ + Math.sin(tm) * wallR);
      wall.rotation.y = -tm + Math.PI / 2;
      wall.receiveShadow = true;
      g.add(wall);
    }

    // Rotunda floor (y = 0) & ceiling (y = 28)
    const rFloor = new THREE.Mesh(
      new THREE.CircleGeometry(10.2, 32),
      new THREE.MeshStandardMaterial({ color: 0xd9ceb6, roughness: 0.58 }),
    );
    rFloor.rotation.x = -Math.PI / 2;
    rFloor.position.set(STAIR_CX, 0.01, STAIR_CZ);
    g.add(rFloor);

    const rCeil = new THREE.Mesh(new THREE.CircleGeometry(10.2, 32), plasterMat);
    rCeil.rotation.x = Math.PI / 2;
    rCeil.position.set(STAIR_CX, 28, STAIR_CZ);
    g.add(rCeil);

    // Tall stairwell window on the north-west curve letting warm daylight onto the spiral treads
    const winAngle = -0.62 * Math.PI;
    const winG = new THREE.Group();
    winG.position.set(STAIR_CX + Math.cos(winAngle) * (wallR - 0.4), 14.5, STAIR_CZ + Math.sin(winAngle) * (wallR - 0.4));
    winG.rotation.y = -winAngle - Math.PI / 2;
    this.addBox(winG, darkWalnutMat, 5.2, 10.6, 0.45, 0, 0, 0);
    const wPane = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 9.6), windowGlowMat);
    wPane.position.z = 0.25;
    winG.add(wPane);
    this.addBox(winG, darkWalnutMat, 4.4, 0.2, 0.3, 0, 0, 0.2);
    this.addBox(winG, darkWalnutMat, 0.2, 9.6, 0.3, 0, 0, 0.2);
    g.add(winG);

    // ---- Natural 1925 Dark Varnished Walnut Spiral Treads, Risers, Balusters & Scalloped Stringer ----
    const stepH = (STAIR_FLOOR2_Y - STAIR_FLOOR1_Y) / STAIR_STEPS;
    const railPoints: THREE.Vector3[] = [];
    const outerRailPoints: THREE.Vector3[] = [];

    for (let i = 0; i < STAIR_STEPS; i++) {
      const p0 = i / STAIR_STEPS;
      const p1 = (i + 1) / STAIR_STEPS;
      const aStart = STAIR_A_START + p0 * STAIR_A_SWEEP;
      const aEnd = STAIR_A_START + p1 * STAIR_A_SWEEP;
      const aMid = (aStart + aEnd) / 2;
      const yTop = STAIR_FLOOR1_Y + (i + 1) * stepH;

      // Wedge-shaped tread using ExtrudeGeometry for crisp curved spiral steps
      const shape = new THREE.Shape();
      const rIn = STAIR_R_INNER;
      const rOut = STAIR_R_OUTER + 0.5;
      // Shape in 2D (x, y) where y maps to -z after rotateX(-PI/2)
      shape.moveTo(Math.cos(aStart) * rIn, -Math.sin(aStart) * rIn);
      shape.lineTo(Math.cos(aStart) * rOut, -Math.sin(aStart) * rOut);
      shape.lineTo(Math.cos(aEnd) * rOut, -Math.sin(aEnd) * rOut);
      shape.lineTo(Math.cos(aEnd) * rIn, -Math.sin(aEnd) * rIn);
      shape.closePath();

      const treadGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false });
      treadGeo.rotateX(-Math.PI / 2);
      const tread = new THREE.Mesh(treadGeo, walnutMat);
      tread.position.set(STAIR_CX, yTop - 0.22, STAIR_CZ);
      tread.castShadow = true;
      tread.receiveShadow = true;
      g.add(tread);

      // Solid walnut riser under front edge
      const riserLen = rOut - rIn;
      const rMid = (rIn + rOut) / 2;
      const riser = new THREE.Mesh(new THREE.BoxGeometry(riserLen, stepH, 0.16), darkWalnutMat);
      riser.position.set(
        STAIR_CX + Math.cos(aStart) * rMid,
        yTop - stepH / 2 - 0.1,
        STAIR_CZ + Math.sin(aStart) * rMid,
      );
      riser.rotation.y = -aStart;
      g.add(riser);

      // Scalloped / stepped inner stringer trim piece on inner edge
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.28, stepH + 0.65, 0.95), darkWalnutMat);
      stringer.position.set(
        STAIR_CX + Math.cos(aMid) * (rIn - 0.08),
        yTop - stepH * 0.65,
        STAIR_CZ + Math.sin(aMid) * (rIn - 0.08),
      );
      stringer.rotation.y = -aMid;
      g.add(stringer);

      // Two turned walnut balusters per tread along inner curve
      for (const sub of [0.28, 0.72]) {
        const ba = aStart + (aEnd - aStart) * sub;
        const bx = STAIR_CX + Math.cos(ba) * (rIn + 0.22);
        const bz = STAIR_CZ + Math.sin(ba) * (rIn + 0.22);
        const balH = 2.95;
        const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, balH, 8), walnutMat);
        bal.position.set(bx, yTop + balH / 2, bz);
        g.add(bal);
        // Turned decorative bulge on baluster
        const bulge = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), darkWalnutMat);
        bulge.scale.set(1, 1.5, 1);
        bulge.position.set(bx, yTop + 0.9, bz);
        g.add(bulge);
      }

      // Handrail helix control point
      railPoints.push(
        new THREE.Vector3(
          STAIR_CX + Math.cos(aMid) * (rIn + 0.22),
          yTop + 3.05,
          STAIR_CZ + Math.sin(aMid) * (rIn + 0.22),
        ),
      );
      outerRailPoints.push(
        new THREE.Vector3(
          STAIR_CX + Math.cos(aMid) * (rOut - 0.3),
          yTop + 3.05,
          STAIR_CZ + Math.sin(aMid) * (rOut - 0.3),
        ),
      );
    }

    // Smooth thick sweeping rounded walnut handrail (TubeGeometry)
    const innerCurve = new THREE.CatmullRomCurve3(railPoints);
    const innerRail = new THREE.Mesh(new THREE.TubeGeometry(innerCurve, 72, 0.22, 10, false), darkWalnutMat);
    innerRail.castShadow = true;
    g.add(innerRail);

    const outerCurve = new THREE.CatmullRomCurve3(outerRailPoints);
    const outerRail = new THREE.Mesh(new THREE.TubeGeometry(outerCurve, 64, 0.14, 8, false), darkWalnutMat);
    g.add(outerRail);

    // ---- Chunky Turned Walnut Newel Post with Finial Cap at Foot of Stairs ----
    const newelX = STAIR_CX + Math.cos(STAIR_A_START) * (STAIR_R_INNER + 0.22);
    const newelZ = STAIR_CZ + Math.sin(STAIR_A_START) * (STAIR_R_INNER + 0.22);
    const newel = new THREE.Group();
    newel.position.set(newelX, 0, newelZ);
    // Square plinth base
    this.addBox(newel, darkWalnutMat, 0.95, 1.3, 0.95, 0, 0.65, 0);
    // Turned column shaft
    const nShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 2.2, 14), walnutMat);
    nShaft.position.y = 2.4;
    newel.add(nShaft);
    // Stepped molded collar rings
    const nCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.44, 0.32, 14), darkWalnutMat);
    nCollar.position.y = 3.6;
    newel.add(nCollar);
    // Chunky turned acorn/dome finial cap (matching documentary close-up!)
    const nFinial = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 10), darkWalnutMat);
    nFinial.scale.set(1, 0.78, 1);
    nFinial.position.y = 3.98;
    newel.add(nFinial);
    const nTip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), darkWalnutMat);
    nTip.position.y = 4.38;
    newel.add(nTip);
    g.add(newel);

    // ---- 2nd Floor Landing Slab & Protective Walnut Balustrade ----
    // Connects top of spiral stairs (z ≈ -13..-10, x ≈ -8..8) to Courtroom entrance (z = -4)
    this.addBox(g, walnutMat, 19.6, 0.45, 7.6, 0, STAIR_FLOOR2_Y - 0.22, -7.8);
    // Railing along the open stairwell edge on the east side of the landing
    this.addBox(g, darkWalnutMat, 6.2, 0.22, 0.28, 5.2, STAIR_FLOOR2_Y + 3.0, -11.4);
    for (let bx = 2.4; bx <= 8.0; bx += 0.8) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 3.0, 8), walnutMat);
      b.position.set(bx, STAIR_FLOOR2_Y + 1.5, -11.4);
      g.add(b);
    }

    // Hanging brass chandelier down the center of the spiral stairwell
    this.addHangingGlobe(g, brassMat, globeMat, STAIR_CX, 28, STAIR_CZ, 8.5, true, 24, 42);

    this.scene.add(g);
  }

  private buildSecondFloorCourtroom(
    plasterMat: THREE.Material,
    ceilingMat: THREE.Material,
    walnutMat: THREE.Material,
    darkWalnutMat: THREE.Material,
    floorWoodMat: THREE.Material,
    brassMat: THREE.Material,
    globeMat: THREE.Material,
    windowGlowMat: THREE.Material,
    blindMat: THREE.Material,
    greenLampMat: THREE.Material,
    carpetMat: THREE.Material,
  ): void {
    const g = new THREE.Group();
    g.name = 'courthouse-courtroom';

    const Y0 = 14; // 2nd floor level
    const H = 22;  // grand two-story courtroom ceiling (y = 14..36)
    const YTOP = Y0 + H;
    const W = 48;  // x = -24..24
    const Z0 = -4;
    const Z1 = 42;
    const D = Z1 - Z0; // 46 ft long
    const ZMID = (Z0 + Z1) / 2;

    // Hardwood courtroom floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorWoodMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, Y0, ZMID);
    floor.receiveShadow = true;
    g.add(floor);

    // Center aisle runner carpet
    const aisle = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 22), carpetMat);
    aisle.rotation.x = -Math.PI / 2;
    aisle.position.set(0, Y0 + 0.02, 7.5);
    g.add(aisle);

    // Coffered / beamed plaster ceiling
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), ceilingMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, YTOP, ZMID);
    g.add(ceil);

    for (const bz of [4, 14, 24, 34]) {
      this.addBox(g, walnutMat, W, 1.0, 1.1, 0, YTOP - 0.5, bz);
    }
    for (const bx of [-12, 12]) {
      this.addBox(g, walnutMat, 0.9, 0.85, D, bx, YTOP - 0.45, ZMID);
    }
    // Crown cornice molding around all 4 walls
    this.addBox(g, darkWalnutMat, W, 0.85, 0.7, 0, YTOP - 0.45, Z0 + 0.35);
    this.addBox(g, darkWalnutMat, W, 0.85, 0.7, 0, YTOP - 0.45, Z1 - 0.35);
    this.addBox(g, darkWalnutMat, 0.7, 0.85, D, -23.65, YTOP - 0.45, ZMID);
    this.addBox(g, darkWalnutMat, 0.7, 0.85, D, 23.65, YTOP - 0.45, ZMID);

    // Walls: East (x = +24), West (x = -24), South behind Judge (z = +42), North entrance wall (z = -4 with open 9 ft doorway)
    this.addBox(g, plasterMat, 0.8, H, D, -24.4, Y0 + H / 2, ZMID);
    this.addBox(g, plasterMat, 0.8, H, D, 24.4, Y0 + H / 2, ZMID);
    this.addBox(g, plasterMat, W + 1, H, 0.8, 0, Y0 + H / 2, Z1 + 0.4);
    // North wall split around center double-door opening (x = -4.5..4.5, y = 14..24)
    this.addBox(g, plasterMat, 19.5, H, 0.8, -14.25, Y0 + H / 2, Z0 - 0.4);
    this.addBox(g, plasterMat, 19.5, H, 0.8, 14.25, Y0 + H / 2, Z0 - 0.4);
    this.addBox(g, plasterMat, 9.2, 12, 0.8, 0, Y0 + 16, Z0 - 0.4);

    // Open double walnut courtroom doors swinging inward at z = -4
    for (const side of [-1, 1]) {
      const door = this.addBox(g, walnutMat, 4.0, 9.6, 0.28, side * 4.5, Y0 + 4.8, Z0 + 1.8);
      door.rotation.y = side * 1.15;
    }
    this.addBox(g, darkWalnutMat, 10.2, 0.8, 0.9, 0, Y0 + 10.1, Z0);

    // Dark walnut wainscoting around courtroom perimeter (4.6 ft tall)
    this.addBox(g, walnutMat, 0.3, 4.6, D, -23.9, Y0 + 2.3, ZMID);
    this.addBox(g, darkWalnutMat, 0.45, 0.32, D, -23.85, Y0 + 4.65, ZMID);
    this.addBox(g, walnutMat, 0.3, 4.6, D, 23.9, Y0 + 2.3, ZMID);
    this.addBox(g, darkWalnutMat, 0.45, 0.32, D, 23.85, Y0 + 4.65, ZMID);
    this.addBox(g, walnutMat, W, 4.6, 0.3, 0, Y0 + 2.3, Z1 - 0.15);
    this.addBox(g, darkWalnutMat, W, 0.32, 0.45, 0, Y0 + 4.65, Z1 - 0.2);

    // ---- Tall Paired Arched Courtroom Windows with Wide Wooden Venetian Blinds (Documentary 6:01!) ----
    const addArchedWindow = (wx: number, wz: number, facing: 1 | -1) => {
      const wg = new THREE.Group();
      wg.position.set(wx, Y0 + 10.8, wz);
      wg.rotation.y = facing === 1 ? Math.PI / 2 : -Math.PI / 2;

      const winW = 3.4;
      const rectH = 10.2;
      const archR = winW / 2;

      // Dark wood outer casing (sides + sill)
      this.addBox(wg, darkWalnutMat, 0.45, rectH, 0.5, -winW / 2 - 0.2, 0, 0.12);
      this.addBox(wg, darkWalnutMat, 0.45, rectH, 0.5, winW / 2 + 0.2, 0, 0.12);
      this.addBox(wg, darkWalnutMat, winW + 1.2, 0.55, 0.85, 0, -rectH / 2 - 0.25, 0.25);

      // Curved wood arch casing top
      const archRing = new THREE.Mesh(
        new THREE.TorusGeometry(archR + 0.18, 0.24, 8, 18, Math.PI),
        darkWalnutMat,
      );
      archRing.position.set(0, rectH / 2, 0.15);
      wg.add(archRing);

      // Sunlit glass backdrop (rect + semi-circle arch)
      const rectPane = new THREE.Mesh(new THREE.PlaneGeometry(winW, rectH), windowGlowMat);
      rectPane.position.set(0, 0, 0.08);
      wg.add(rectPane);
      const archPane = new THREE.Mesh(new THREE.CircleGeometry(archR, 18, 0, Math.PI), windowGlowMat);
      archPane.position.set(0, rectH / 2, 0.08);
      wg.add(archPane);

      // Wide wooden venetian blind slats across the upper 70% of the tall window
      const slats = 14;
      for (let s = 0; s < slats; s++) {
        const sy = rectH / 2 - 0.4 - s * 0.52;
        const slat = new THREE.Mesh(new THREE.BoxGeometry(winW - 0.16, 0.08, 0.34), blindMat);
        slat.position.set(0, sy, 0.26);
        slat.rotation.x = 0.48; // angled to let warm daylight stream down
        wg.add(slat);
      }
      // Cloth ladder tapes on blinds
      for (const tx of [-winW * 0.32, winW * 0.32]) {
        this.addBox(wg, new THREE.MeshStandardMaterial({ color: 0xcabaa0, roughness: 0.9 }), 0.12, 7.2, 0.06, tx, 1.3, 0.36);
      }

      // Soft warm daylight shaft plane slanting into the courtroom
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xffe8b5,
        transparent: true,
        opacity: 0.055,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(winW * 1.1, 16), beamMat);
      beam.position.set(0, -3.2, 6.2);
      beam.rotation.x = -0.62;
      wg.add(beam);

      g.add(wg);
    };

    // 3 pairs of tall arched windows along both East and West walls
    for (const pairZ of [5.5, 19.0, 32.5]) {
      for (const off of [-2.3, 2.3]) {
        addArchedWindow(-23.85, pairZ + off, 1);
        addArchedWindow(23.85, pairZ + off, -1);
      }
    }

    // ---- Raised Judge's Bench & Dais (South end, z = 34..40) ----
    const daisH = 2.0;
    this.addBox(g, darkWalnutMat, 18, daisH, 7.6, 0, Y0 + daisH / 2, 37.2);
    // Dais steps on left & right
    for (const sx of [-9.8, 9.8]) {
      this.addBox(g, walnutMat, 1.6, daisH * 0.5, 3.2, sx, Y0 + daisH * 0.25, 36.2);
    }
    // Red carpet top on dais
    const daisCarpet = new THREE.Mesh(new THREE.PlaneGeometry(17.2, 6.8), carpetMat);
    daisCarpet.rotation.x = -Math.PI / 2;
    daisCarpet.position.set(0, Y0 + daisH + 0.02, 37.2);
    g.add(daisCarpet);

    // Grand paneled walnut Judge's Bench
    const benchY = Y0 + daisH;
    this.addBox(g, walnutMat, 12.2, 4.1, 3.4, 0, benchY + 2.05, 35.2);
    this.addBox(g, darkWalnutMat, 12.8, 0.35, 3.8, 0, benchY + 4.2, 35.2);
    // Decorative recessed front panels & pilasters on Judge's Bench
    for (const px of [-5.8, -2.0, 2.0, 5.8]) {
      this.addBox(g, darkWalnutMat, 0.55, 3.8, 0.35, px, benchY + 2.0, 33.42);
    }
    // Judge's high-back chair
    this.addBox(g, darkWalnutMat, 2.3, 0.35, 2.1, 0, benchY + 1.8, 38.4);
    this.addBox(g, darkWalnutMat, 2.3, 3.6, 0.35, 0, benchY + 3.6, 39.35);
    this.addBox(g, darkWalnutMat, 0.35, 1.8, 0.35, 0, benchY + 0.9, 38.4);

    // Gavel & sound block on Judge's Bench
    const block = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.16, 12), darkWalnutMat);
    block.position.set(-1.6, benchY + 4.44, 34.4);
    g.add(block);
    const gavelHead = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.55, 10), walnutMat);
    gavelHead.rotation.z = Math.PI / 2;
    gavelHead.position.set(-1.1, benchY + 4.52, 34.8);
    g.add(gavelHead);
    const gavelHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.0, 8), walnutMat);
    gavelHandle.rotation.x = Math.PI / 2;
    gavelHandle.position.set(-1.1, benchY + 4.48, 35.3);
    g.add(gavelHandle);

    // Green banker's lamp on Judge's Bench (nod to Poor White Trash)
    const jbLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.85, 10), greenLampMat);
    jbLamp.rotation.z = Math.PI / 2;
    jbLamp.position.set(2.4, benchY + 5.2, 34.6);
    g.add(jbLamp);
    this.addBox(g, brassMat, 0.12, 0.85, 0.12, 2.4, benchY + 4.78, 34.6);

    // 48-Star American Flag on brass-eagle stand beside Judge's Bench
    const flagBase = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 0.35, 12), brassMat);
    flagBase.position.set(-7.6, benchY + 0.18, 38.6);
    g.add(flagBase);
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 10.5, 10), walnutMat);
    flagPole.position.set(-7.6, benchY + 5.4, 38.6);
    g.add(flagPole);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), brassMat);
    finial.position.set(-7.6, benchY + 10.8, 38.6);
    g.add(finial);
    // Relaxed, resting indoor flag: the 48-star flag hangs from its hoist beside the staff and
    // drapes downward in soft vertical folds instead of sticking straight out.
    const drapeW = 4.4; // horizontal reach from the staff
    const drapeH = 3.0;
    const drapeGeo = new THREE.PlaneGeometry(drapeW, drapeH, 28, 14);
    drapeGeo.translate(drapeW / 2, 0, 0); // hoist edge at local x = 0
    {
      const pos = drapeGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const u = Math.max(0, x / drapeW); // 0 hoist -> 1 fly
        const v = y / drapeH + 0.5; // 0 bottom -> 1 top
        // gravity drape: the cloth sags progressively toward the fly edge, more at the loose bottom
        const sag = 3.6 * Math.pow(u, 1.2) + 0.7 * u * (1 - v);
        // soft vertical pleats that deepen toward the bottom and the fly
        const fold = Math.sin(u * Math.PI * 5.0) * (0.10 + 0.20 * u) * (1.15 - 0.35 * v)
          + Math.sin(u * Math.PI * 9.0 + 0.7) * 0.035 * u;
        // cloth pulls in slightly toward the staff as it falls
        const pull = 1.5 * Math.pow(u, 1.5);
        pos.setXYZ(i, x - pull, y - sag, fold);
      }
      pos.needsUpdate = true;
      drapeGeo.computeVertexNormals();
    }
    const flagMesh = new THREE.Mesh(
      drapeGeo,
      new THREE.MeshStandardMaterial({ map: flag48Texture(), side: THREE.DoubleSide, roughness: 0.78 }),
    );
    flagMesh.position.set(-7.6 + 0.12, benchY + 10.15 - drapeH / 2, 38.6);
    flagMesh.rotation.y = 0.24;
    g.add(flagMesh);

    // Framed seal / plaque on the south wall behind Judge's Bench
    this.addBox(g, darkWalnutMat, 11.4, 2.2, 0.3, 0, Y0 + 13.5, Z1 - 0.2);
    const courtPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(10.6, 1.65),
      new THREE.MeshStandardMaterial({
        map: signTexture('CIRCUIT COURT · FRANKLIN COUNTY', '#23180f', '#e9d292'),
        roughness: 0.45,
      }),
    );
    courtPlaque.rotation.y = Math.PI;
    courtPlaque.position.set(0, Y0 + 13.5, Z1 - 0.38);
    g.add(courtPlaque);

    // ---- Witness Box (East side of Judge's Bench) ----
    const witX = 11.5;
    const witZ = 33.0;
    this.addBox(g, darkWalnutMat, 4.4, 1.0, 4.4, witX, Y0 + 0.5, witZ);
    this.addBox(g, walnutMat, 4.4, 3.2, 0.32, witX, Y0 + 2.6, witZ - 2.05);
    this.addBox(g, walnutMat, 0.32, 3.2, 4.4, witX - 2.05, Y0 + 2.6, witZ);
    this.addBox(g, walnutMat, 0.32, 3.2, 4.4, witX + 2.05, Y0 + 2.6, witZ);
    this.addBox(g, darkWalnutMat, 1.8, 1.6, 1.6, witX, Y0 + 1.8, witZ + 0.4);

    // ---- Clerk's Desk (in front of Judge's Bench) ----
    this.addBox(g, walnutMat, 6.2, 3.0, 2.6, 0, Y0 + 1.5, 29.8);
    this.addBox(g, darkWalnutMat, 6.6, 0.22, 2.9, 0, Y0 + 3.1, 29.8);

    // ---- Two Counsel Tables with Chairs ----
    const addChair = (cx: number, cz: number, rotY: number) => {
      const ch = new THREE.Group();
      ch.position.set(cx, Y0, cz);
      ch.rotation.y = rotY;
      this.addBox(ch, walnutMat, 1.65, 0.2, 1.65, 0, 1.65, 0);
      this.addBox(ch, darkWalnutMat, 1.65, 1.8, 0.18, 0, 2.6, -0.76);
      for (const lx of [-0.68, 0.68]) {
        for (const lz of [-0.68, 0.68]) {
          this.addBox(ch, darkWalnutMat, 0.16, 1.65, 0.16, lx, 0.82, lz);
        }
      }
      g.add(ch);
    };

    for (const tx of [-7.5, 7.5]) {
      this.addBox(g, darkWalnutMat, 7.4, 0.24, 3.4, tx, Y0 + 2.95, 22.8);
      for (const lx of [tx - 3.2, tx + 3.2]) {
        for (const lz of [21.4, 24.2]) {
          this.addBox(g, walnutMat, 0.24, 2.95, 0.24, lx, Y0 + 1.48, lz);
        }
      }
      // Legal pads & law books
      this.addBox(g, new THREE.MeshStandardMaterial({ color: 0xf4e8c0, roughness: 0.85 }), 1.0, 0.08, 1.3, tx - 1.5, Y0 + 3.11, 22.8);
      this.addBox(g, new THREE.MeshStandardMaterial({ color: 0x6b3a22, roughness: 0.7 }), 1.2, 0.3, 1.5, tx + 1.8, Y0 + 3.22, 22.6);
      addChair(tx - 1.8, 20.1, 0);
      addChair(tx + 1.8, 20.1, 0);
    }

    // ---- Enclosed Wooden Jury Box (West side, x = -22..-14, z = 18..33) ----
    this.addBox(g, darkWalnutMat, 7.6, 0.7, 15.2, -18.2, Y0 + 0.35, 25.5);
    this.addBox(g, darkWalnutMat, 3.8, 0.7, 15.2, -20.1, Y0 + 1.05, 25.5); // elevated back row
    // Paneled front & end railings of jury box
    this.addBox(g, walnutMat, 0.32, 3.3, 15.2, -14.4, Y0 + 2.35, 25.5);
    this.addBox(g, darkWalnutMat, 0.55, 0.26, 15.6, -14.4, Y0 + 4.05, 25.5);
    this.addBox(g, walnutMat, 7.6, 3.3, 0.32, -18.2, Y0 + 2.35, 17.9);
    this.addBox(g, walnutMat, 7.6, 3.3, 0.32, -18.2, Y0 + 2.35, 33.1);
    // 12 wooden juror chairs (2 rows x 6)
    for (let r = 0; r < 2; r++) {
      const jx = r === 0 ? -16.4 : -19.8;
      const jy = r === 0 ? 0.7 : 1.4;
      for (let c = 0; c < 6; c++) {
        const jz = 19.6 + c * 2.35;
        const jc = new THREE.Group();
        jc.position.set(jx, Y0 + jy, jz);
        jc.rotation.y = Math.PI / 2;
        this.addBox(jc, walnutMat, 1.5, 0.18, 1.5, 0, 1.55, 0);
        this.addBox(jc, darkWalnutMat, 1.5, 1.7, 0.18, 0, 2.45, -0.68);
        this.addBox(jc, darkWalnutMat, 0.22, 1.55, 0.22, 0, 0.78, 0);
        g.add(jc);
      }
    }

    // ---- Spectator Railing ("The Bar") with Swinging Gate at z = 15.5 ----
    const barZ = 15.5;
    for (const [x0, x1] of [[-23.5, -2.6], [2.6, 23.5]] as const) {
      const len = x1 - x0;
      const cx = (x0 + x1) / 2;
      this.addBox(g, darkWalnutMat, len, 0.26, 0.36, cx, Y0 + 3.2, barZ);
      this.addBox(g, darkWalnutMat, len, 0.26, 0.32, cx, Y0 + 0.35, barZ);
      const count = Math.floor(len / 0.85);
      for (let i = 0; i <= count; i++) {
        const bx = x0 + (len * i) / count;
        const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.7, 8), walnutMat);
        bal.position.set(bx, Y0 + 1.75, barZ);
        g.add(bal);
      }
    }
    // Newel posts flanking center gate
    for (const gx of [-2.6, 2.6]) {
      this.addBox(g, darkWalnutMat, 0.55, 3.6, 0.55, gx, Y0 + 1.8, barZ);
    }
    // Swinging gate slightly ajar
    const gate = new THREE.Group();
    gate.position.set(-2.5, Y0, barZ);
    gate.rotation.y = -0.55;
    this.addBox(gate, walnutMat, 2.3, 2.8, 0.18, 1.15, 1.65, 0);
    g.add(gate);

    // ---- Spectator Pews / Benches (4 rows on each side of center aisle) ----
    for (const pz of [1.2, 4.8, 8.4, 12.0]) {
      for (const side of [-1, 1]) {
        const pewX = side * 12.2;
        const pewW = 16.5;
        const pew = new THREE.Group();
        pew.position.set(pewX, Y0, pz);
        // Seat plank
        this.addBox(pew, walnutMat, pewW, 0.22, 1.65, 0, 1.55, 0);
        // Angled backrest facing Judge (+Z)
        const back = this.addBox(pew, darkWalnutMat, pewW, 1.9, 0.22, 0, 2.5, -0.78);
        back.rotation.x = -0.14;
        // Carved end supports + center leg
        for (const ex of [-pewW / 2 + 0.18, 0, pewW / 2 - 0.18]) {
          this.addBox(pew, darkWalnutMat, 0.3, 3.2, 1.8, ex, 1.6, -0.05);
        }
        g.add(pew);
      }
    }

    // ---- Hanging Brass-and-Milk-Glass Schoolhouse Chandeliers (2 rows of 3) ----
    for (const cz of [6, 19, 32]) {
      for (const cx of [-10, 10]) {
        this.addHangingGlobe(g, brassMat, globeMat, cx, YTOP, cz, 6.2, true, 28, 52);
      }
    }

    // Warm directional daylight through courtroom arched windows
    const sun = new THREE.DirectionalLight(0xffe7bd, 1.25);
    sun.position.set(-34, Y0 + 26, 22);
    sun.target.position.set(6, Y0 + 2, 24);
    g.add(sun);
    g.add(sun.target);

    this.scene.add(g);
  }

  /**
   * Resolves first-person walking movement inside the Courthouse, including smooth
   * continuous floor height interpolation while walking up or down the spiral staircase!
   */
  resolveMove(
    x: number,
    y: number,
    z: number,
    nx: number,
    nz: number,
  ): { x: number; y: number; z: number } {
    const tryPos = (tx: number, tz: number): { ok: boolean; y: number } => {
      // 1) 1st Floor Hallway & Records Vault (y < 4.5)
      if (y < 4.5) {
        // Main hallway
        if (tx >= -8.8 && tx <= 8.8 && tz >= -10.8 && tz <= 24.4) {
          // Avoid Court Docket desk
          if (tx < -4.2 && tz > 5.4 && tz < 13.8) return { ok: false, y: 0 };
          return { ok: true, y: 0 };
        }
        // Vault doorway + Records Vault interior
        if (tx >= 8.2 && tx <= 21.8 && tz >= -4.2 && tz <= 8.2) {
          // Doorway throat check
          if (tx < 10.8 && (tz < -0.5 || tz > 4.5)) return { ok: false, y: 0 };
          // Center vault reading table
          if (tx > 14.3 && tx < 18.7 && tz > -1.2 && tz < 5.2) return { ok: false, y: 0 };
          return { ok: true, y: 0 };
        }
      }

      // 2) Spiral Staircase zone (connects Floor 1 y=0 to Floor 2 y=14)
      const dx = tx - STAIR_CX;
      const dz = tz - STAIR_CZ;
      const r = Math.hypot(dx, dz);
      if (r >= STAIR_R_INNER + 0.5 && r <= STAIR_R_OUTER - 0.3) {
        const ang = Math.atan2(dz, dx);
        const prog = stairAngleToProgress(ang);
        if (prog >= -0.06 && prog <= 1.06) {
          const clamped = Math.max(0, Math.min(1, prog));
          const sy = STAIR_FLOOR1_Y + clamped * (STAIR_FLOOR2_Y - STAIR_FLOOR1_Y);
          // Prevent teleporting across the stairwell gap between Floor 1 and Floor 2
          if (Math.abs(sy - y) < 3.6) {
            return { ok: true, y: sy };
          }
        }
      }

      // 3) 2nd Floor Landing & Courtroom (y > 10.5)
      if (y > 10.5) {
        // 2nd Floor Landing (z = -12.5..-4)
        if (tx >= -8.8 && tx <= 8.8 && tz >= -12.2 && tz <= -3.5) {
          // Keep west/south of the open stairwell east railing
          if (tx > 1.8 && tz < -10.8) return { ok: false, y: 14 };
          return { ok: true, y: 14 };
        }
        // Courtroom doorway throat
        if (tx >= -3.8 && tx <= 3.8 && tz >= -4.8 && tz <= -2.5) {
          return { ok: true, y: 14 };
        }
        // Courtroom interior (x: -22.5..22.5, z: -3.2..40.5)
        if (tx >= -22.5 && tx <= 22.5 && tz >= -3.2 && tz <= 40.5) {
          // Avoid Judge's Bench solid body
          if (tx > -6.8 && tx < 6.8 && tz > 33.0 && tz < 37.4) return { ok: false, y: 14 };
          // Avoid Jury Box enclosure
          if (tx < -13.6 && tz > 17.2 && tz < 33.6) return { ok: false, y: 14 };
          // Avoid Witness Box
          if (tx > 9.0 && tx < 14.0 && tz > 30.6 && tz < 35.4) return { ok: false, y: 14 };
          // Avoid Counsel Tables
          if (tz > 20.6 && tz < 25.0 && ((tx > -11.6 && tx < -3.4) || (tx > 3.4 && tx < 11.6))) {
            return { ok: false, y: 14 };
          }
          // Step up onto Judge's Dais if walking behind/beside bench
          const onDais = tx > -9.2 && tx < 9.2 && tz > 33.6 && tz < 40.6;
          return { ok: true, y: onDais ? 16.0 : 14.0 };
        }
      }

      return { ok: false, y };
    };

    const both = tryPos(nx, nz);
    if (both.ok) return { x: nx, y: both.y, z: nz };
    const sx = tryPos(nx, z);
    if (sx.ok) return { x: nx, y: sx.y, z };
    const sz = tryPos(x, nz);
    if (sz.ok) return { x, y: sz.y, z: nz };
    return { x, y, z };
  }
}
