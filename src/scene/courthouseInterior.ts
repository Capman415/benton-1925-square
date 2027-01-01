import * as THREE from 'three';
import { INTERIOR_NPCS } from '../data/npcs';
import { buildNpc, setNpcSpeechIconVisible, tickSkeletalRig, type BuiltNpc } from './people';
import type { TimeOfDay } from './atmosphere';
import { signTexture } from './textures';
import { assetUrl } from '../assetUrl';
import { buildFamilyLineageChart } from './familyLineageChart';
import { ARCHIVAL_STATIONS, buildArchivalStation } from './archivalStations';
import { attachMapsArchive, MAPS_ARCHIVE_POSITION } from './courthouseMapsArchive';
import { buildCourthouseWashrooms } from './courthouseWashrooms';

export type InteriorViewId = 'hallway' | 'offices' | 'staircase' | 'courtroom';

export interface InteriorViewpoint {
  id: InteriorViewId;
  label: string;
  x: number;
  y: number; // floor height (camera sits at y + INTERIOR_EYE_H)
  z: number;
  yaw: number;
  pitch: number;
}

export const INTERIOR_EYE_H = 5.6;

export const INTERIOR_VIEWS: InteriorViewpoint[] = [
  {
    id: 'hallway',
    label: '1st Floor Hall',
    x: 0,
    y: 0,
    z: 36.5,
    yaw: Math.PI, // looking north (-Z) straight down the 90-ft central hall
    pitch: -0.02,
  },
  {
    id: 'offices',
    label: 'Clerks & Vaults',
    x: -17.5,
    y: 0,
    z: -12.6,
    yaw: 0, // in the County Clerk's vault doorway looking north into the records vault & The Town Chronicler
    pitch: -0.02,
  },
  {
    id: 'staircase',
    label: 'Twin Spiral Stairs',
    x: 0,
    y: 0,
    z: 27.5,
    yaw: 0.16, // looking south (+Z) into the South vestibule & twin curved walnut staircases
    pitch: 0.12,
  },
  {
    id: 'courtroom',
    label: '2nd Floor Courtroom',
    x: 0,
    y: 14,
    z: 23.0,
    yaw: Math.PI, // looking north (-Z) across pews, bar rail, jury box, Judge's Bench & draped flag
    pitch: 0.02,
  },
];

// Twin spiral staircase geometry constants (South entrance tower, wells x=±5.4..±13.4, z=31.8..40.2)
const STAIR_FLOOR1_Y = 0;
const STAIR_FLOOR2_Y = 14;
const STAIR_W_CX = -9.25;
const STAIR_E_CX = 9.25;
const STAIR_CZ = 36.0;
const STAIR_R_INNER = 1.05;
const STAIR_R_OUTER = 3.9;
const STAIR_SWEEP = 1.35 * Math.PI; // 243 deg sweep from floor 1 vestibule opening to floor 2 south walkway

function westStairAngleToProgress(ang: number): number {
  // Starts at -0.15*PI (ENE, y=0) and sweeps decreasing angle through -PI (W) to +0.50*PI (S, y=14)
  let d = -0.15 * Math.PI - ang;
  if (d < -0.5 * Math.PI) d += Math.PI * 2;
  if (d > 1.8 * Math.PI) d -= Math.PI * 2;
  return d / STAIR_SWEEP;
}

function eastStairAngleToProgress(ang: number): number {
  // Starts at -0.85*PI (WNW, y=0) and sweeps increasing angle through 0 (E) to +0.50*PI (S, y=14)
  let d = ang - -0.85 * Math.PI;
  if (d < -0.5 * Math.PI) d += Math.PI * 2;
  if (d > 1.8 * Math.PI) d -= Math.PI * 2;
  return d / STAIR_SWEEP;
}

// ---- Procedural interior textures ----

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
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
      ctx.fillStyle = (r + col) % 2 === 0 ? '#e3d9c4' : '#cfc2a6';
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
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
  ctx.strokeStyle = 'rgba(70,60,46,0.25)';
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
  return makeTex(c, 3, 14);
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
    for (let g = 0; g < 10; g++) {
      const gx = x + (g + 0.5) * (pw / 10);
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(gx + 3, S * 0.33, gx - 3, S * 0.66, gx, S);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(18,10,5,0.42)';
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
  ctx.fillStyle = '#ece4d2';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 1600; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,244,0.16)' : 'rgba(130,115,92,0.08)';
    ctx.fillRect(Math.abs(x) * S, Math.abs(y) * S, 3, 2);
  }
  return makeTex(c, 4, 3);
}

function concreteTexture(): THREE.CanvasTexture {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#9a968e';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 1400; i++) {
    const x = Math.abs((Math.sin(i * 19.19) * 43758.5453) % 1) * S;
    const y = Math.abs((Math.sin(i * 47.73) * 43758.5453) % 1) * S;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,250,0.08)' : 'rgba(40,38,34,0.12)';
    ctx.fillRect(x, y, 4, 3);
  }
  return makeTex(c, 4, 4);
}

function flag48Texture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 280);
  const stripeH = 280 / 13;
  for (let i = 0; i < 13; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#9e2626' : '#f1ead8';
    ctx.fillRect(0, i * stripeH, 512, stripeH + 1);
  }
  const cw = 212;
  const ch = stripeH * 7;
  ctx.fillStyle = '#1f335c';
  ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = '#f5f0e1';
  for (let r = 0; r < 6; r++) {
    for (let col = 0; col < 8; col++) {
      const sx = 14 + col * ((cw - 28) / 7);
      const sy = 13 + r * ((ch - 26) / 5);
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function plaqueTexture(text: string): THREE.CanvasTexture {
  return signTexture(text, '#2e1d12', '#ebd49b');
}

function wantedBoardTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = '#705236';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = '#3b2414';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 498, 306);
  const papers = [
    { x: 28, y: 30, w: 125, h: 120, title: 'SHERIFF NOTICE' },
    { x: 175, y: 36, w: 145, h: 130, title: 'FRANKLIN CO.' },
    { x: 345, y: 28, w: 130, h: 118, title: 'WARRANT LIST' },
    { x: 42, y: 175, w: 140, h: 110, title: 'COURT TERM' },
    { x: 210, y: 185, w: 135, h: 105, title: 'REWARD $250' },
    { x: 365, y: 168, w: 115, h: 115, title: '1925 DOCKET' },
  ];
  for (const p of papers) {
    ctx.fillStyle = '#efe5cc';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#3a2c20';
    ctx.font = 'bold 12px serif';
    ctx.fillText(p.title, p.x + 8, p.y + 22);
    ctx.fillStyle = '#6c5c4b';
    for (let l = 0; l < 5; l++) {
      ctx.fillRect(p.x + 10, p.y + 36 + l * 14, p.w - 22, 3);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

interface Mats {
  tile: THREE.MeshStandardMaterial;
  oakFloor: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  plaster: THREE.MeshStandardMaterial;
  ceiling: THREE.MeshStandardMaterial;
  walnut: THREE.MeshStandardMaterial;
  darkWalnut: THREE.MeshStandardMaterial;
  oakDesk: THREE.MeshStandardMaterial;
  vaultSteel: THREE.MeshStandardMaterial;
  ironDoor: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  globe: THREE.MeshStandardMaterial;
  winDay: THREE.MeshStandardMaterial;
  blotter: THREE.MeshStandardMaterial;
  leather: THREE.MeshStandardMaterial;
  bookRed: THREE.MeshStandardMaterial;
  bookTan: THREE.MeshStandardMaterial;
  bookBlue: THREE.MeshStandardMaterial;
  porcelain: THREE.MeshStandardMaterial;
}

function directoryBoardTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 640);
  ctx.fillStyle = '#1c1814';
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = '#c8a148';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 484, 612);
  ctx.strokeStyle = '#7a6028';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 464, 592);

  ctx.fillStyle = '#f0d384';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FRANKLIN COUNTY', 256, 70);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('COURT HOUSE · 1925', 256, 102);

  ctx.fillStyle = '#c8a148';
  ctx.fillRect(64, 118, 384, 2);

  const drawSection = (title: string, y0: number, rows: Array<[string, string]>) => {
    ctx.fillStyle = '#e8c468';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, 48, y0);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#ece5d4';
    rows.forEach(([left, right], i) => {
      const y = y0 + 32 + i * 30;
      ctx.textAlign = 'left';
      ctx.fillText(left, 56, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#cbb88a';
      ctx.fillText(right, 456, y);
      ctx.fillStyle = '#ece5d4';
    });
  };

  drawSection('FIRST FLOOR', 162, [
    ['County Clerk’s Office', 'West'],
    ['County Clerk’s Vaults', 'West Wing'],
    ['Tax Commission Office', 'SW'],
    ['Circuit Clerk’s Office', 'East'],
    ['Circuit Clerk’s Vaults', 'East Wing'],
    ['Sheriff’s Office', 'SE'],
  ]);

  drawSection('SECOND FLOOR (SPIRAL STAIRS)', 402, [
    ['Circuit Court Room', 'Center'],
    ['North Jurors’ Room', 'North'],
    ['West Jurors’ Room', 'West Wing'],
    ['Judges’ Room', 'East Wing'],
  ]);

  ctx.fillStyle = '#a89672';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Erected 1874–1875 · Benton, Illinois', 256, 594);

  return makeTex(c);
}

function countyMapTexture(title: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = '#e7dac0';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = '#6a5337';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 488, 360);
  // Township grid lines (Franklin County 4x3 townships)
  ctx.strokeStyle = 'rgba(110,82,50,0.38)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 4; i++) {
    const x = 76 + i * 90;
    ctx.beginPath(); ctx.moveTo(x, 66); ctx.lineTo(x, 326); ctx.stroke();
  }
  for (let j = 0; j <= 3; j++) {
    const y = 66 + j * 86;
    ctx.beginPath(); ctx.moveTo(76, y); ctx.lineTo(436, y); ctx.stroke();
  }
  // Big Muddy River & rail lines
  ctx.strokeStyle = '#4e768c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(140, 68); ctx.bezierCurveTo(185, 140, 150, 230, 110, 324);
  ctx.stroke();
  ctx.strokeStyle = '#7e2d24';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(256, 66); ctx.lineTo(256, 326);
  ctx.moveTo(76, 196); ctx.lineTo(436, 196);
  ctx.stroke();
  // Benton County Seat star
  ctx.fillStyle = '#8b241d';
  ctx.beginPath(); ctx.arc(256, 196, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1d12';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 44);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('BENTON', 292, 190);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('WEST FRANKFORT', 284, 294);
  ctx.fillText('CHRISTOPHER', 135, 224);
  ctx.fillText('SESSER', 132, 128);
  ctx.fillText('EWING', 330, 124);
  return makeTex(c);
}

function wallClockTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#f5eedc';
  ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2a1d14';
  ctx.lineWidth = 8;
  ctx.stroke();
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#1e1610';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(numerals[i], 128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88);
  }
  // Clock hands (2:15 PM)
  ctx.strokeStyle = '#18120e';
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + 48, 128 - 22); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + 74, 128 + 2); ctx.stroke();
  ctx.fillStyle = '#b88e36';
  ctx.beginPath(); ctx.arc(128, 128, 7, 0, Math.PI * 2); ctx.fill();
  return makeTex(c);
}

function sealPortraitTexture(kind: 'seal' | 'lincoln'): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(320, 400);
  ctx.fillStyle = kind === 'seal' ? '#1e2c40' : '#2d231b';
  ctx.fillRect(0, 0, 320, 400);
  ctx.strokeStyle = '#c8a148';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 292, 372);
  if (kind === 'seal') {
    ctx.fillStyle = '#e7d7b0';
    ctx.beginPath(); ctx.arc(160, 185, 92, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b58d35';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#23364f';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('STATE OF ILLINOIS', 160, 146);
    ctx.fillStyle = '#8b241d';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText('1818', 160, 194);
    ctx.fillStyle = '#23364f';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('STATE SOVEREIGNTY', 160, 228);
    ctx.fillText('NATIONAL UNION', 160, 246);
    ctx.fillStyle = '#f0d790';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('SECOND JUDICIAL CIRCUIT', 160, 336);
  } else {
    // Classic sepia-toned Abraham Lincoln portrait medallion
    ctx.fillStyle = '#c8b694';
    ctx.beginPath(); ctx.ellipse(160, 180, 96, 122, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a2018';
    // Coat shoulders
    ctx.beginPath(); ctx.ellipse(160, 286, 72, 42, 0, Math.PI, Math.PI * 2); ctx.fill();
    // White shirt V & bow tie
    ctx.fillStyle = '#e8dfd0';
    ctx.beginPath(); ctx.moveTo(142, 248); ctx.lineTo(178, 248); ctx.lineTo(160, 294); ctx.closePath(); ctx.fill();
    // Head & beard silhouette
    ctx.fillStyle = '#8c7258';
    ctx.beginPath(); ctx.ellipse(160, 178, 36, 48, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a2018';
    ctx.beginPath(); ctx.ellipse(160, 142, 37, 18, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(160, 200, 32, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
    ctx.fillStyle = '#f0d790';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ABRAHAM LINCOLN', 160, 344);
  }
  return makeTex(c);
}

export class CourthouseInterior {
  readonly scene = new THREE.Scene();
  readonly pickables: THREE.Object3D[] = [];
  readonly npcs: BuiltNpc[] = [];
  private readonly mats: Mats;
  private built = false;
  private tod: TimeOfDay = 'day';

  constructor() {
    this.scene.background = new THREE.Color(0x1f1913);
    this.scene.fog = new THREE.Fog(0x2a231b, 70, 155);

    this.mats = {
      tile: new THREE.MeshStandardMaterial({ map: periodTileTexture(), roughness: 0.62 }),
      oakFloor: new THREE.MeshStandardMaterial({
        map: woodPlankTexture('#8c6139', 'rgba(42,22,8,0.28)', 6, 8),
        roughness: 0.56,
      }),
      concrete: new THREE.MeshStandardMaterial({ map: concreteTexture(), roughness: 0.9 }),
      plaster: new THREE.MeshStandardMaterial({ map: plasterTexture(), roughness: 0.88 }),
      ceiling: new THREE.MeshStandardMaterial({ color: 0xf0eadb, roughness: 0.92 }),
      walnut: new THREE.MeshStandardMaterial({
        map: woodPlankTexture('#4e301d', 'rgba(20,9,4,0.34)', 2, 2),
        roughness: 0.44,
      }),
      darkWalnut: new THREE.MeshStandardMaterial({ color: 0x321c10, roughness: 0.42 }),
      oakDesk: new THREE.MeshStandardMaterial({ color: 0x8b5b30, roughness: 0.48 }),
      vaultSteel: new THREE.MeshStandardMaterial({ color: 0x455342, roughness: 0.58, metalness: 0.32 }),
      ironDoor: new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: 0.46, metalness: 0.62 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xcfa34a, roughness: 0.28, metalness: 0.82 }),
      globe: new THREE.MeshStandardMaterial({
        color: 0xfff5dc,
        emissive: 0xffdf99,
        emissiveIntensity: 0.85,
        roughness: 0.25,
      }),
      winDay: new THREE.MeshStandardMaterial({
        color: 0xfbf4df,
        emissive: 0xfff0cc,
        emissiveIntensity: 0.62,
        roughness: 0.2,
      }),
      blotter: new THREE.MeshStandardMaterial({ color: 0x245535, roughness: 0.78 }),
      leather: new THREE.MeshStandardMaterial({ color: 0x5c2b1e, roughness: 0.52 }),
      bookRed: new THREE.MeshStandardMaterial({ color: 0x6f231e, roughness: 0.75 }),
      bookTan: new THREE.MeshStandardMaterial({ color: 0x8f754d, roughness: 0.78 }),
      bookBlue: new THREE.MeshStandardMaterial({ color: 0x263854, roughness: 0.76 }),
      porcelain: new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.22 }),
    };

    this.initPropResources();

    // Warm interior lighting
    const hemi = new THREE.HemisphereLight(0xfff4df, 0x6f583e, 1.05);
    this.scene.add(hemi);
    const amb = new THREE.AmbientLight(0xffe8c6, 0.42);
    this.scene.add(amb);

  }

  build(): void {
    if (this.built) return;
    this.built = true;
    this.buildFirstFloor();
    this.buildTwinSpiralStairs();
    this.buildSecondFloor();
    this.buildInteriorNpcs();
    this.setTime(this.tod);
  }

  private buildInteriorNpcs(): void {
    for (const spec of INTERIOR_NPCS) {
      const npc = buildNpc(spec);
      this.scene.add(npc.group);
      this.pickables.push(npc.group);
      this.npcs.push(npc);
    }
  }

  /** Sync interior NPC schedule: Sheriff Henry Dorris (1925 sheriff) is in his office by day; at dusk/night he patrols the Courthouse lawn outdoors. */
  setTime(tod: TimeOfDay): void {
    this.tod = tod;
    const lampGlow = tod === 'evening' ? 1.7 : tod === 'golden' ? 1.15 : 0.6;
    this.pm.lampGlow.emissiveIntensity = lampGlow;
    this.pm.greenGlass.emissiveIntensity = tod === 'evening' ? 0.85 : tod === 'golden' ? 0.6 : 0.35;
    const isDay = tod === 'day';
    for (const npc of this.npcs) {
      if (npc.spec.id === 'sheriff') {
        npc.group.visible = isDay;
        if (!isDay) setNpcSpeechIconVisible(npc, false);
      }
    }
  }

  update(dt: number, playerX: number, playerY: number, playerZ: number, activeNpcId: string | null): void {
    this.clockTime += dt;
    const swing = Math.sin(this.clockTime * Math.PI) * 0.16;
    for (const p of this.pendulums) p.rotation.z = swing;
    for (const npc of this.npcs) {
      if (!npc.group.visible) continue;
      const ny = npc.spec.y ?? 0;
      const d = Math.hypot(npc.x - playerX, npc.z - playerZ);
      const sameFloor = Math.abs(ny - playerY) < 6;
      const near = sameFloor && d < 18;
      if (near || activeNpcId === npc.spec.id) {
        const want = Math.atan2(playerX - npc.x, playerZ - npc.z);
        let diff = want - npc.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        npc.yaw += diff * Math.min(1, dt * 4.5);
        npc.group.rotation.y = npc.yaw;
      }
      setNpcSpeechIconVisible(npc, sameFloor && d < 30);
      tickSkeletalRig(npc.rig, dt, false, npc.x, ny, npc.z);
    }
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
    parent.add(m);
    return m;
  }

  /** Builds a wall segment with optional doorway opening (along X or Z) + walnut frame & transom plaque. */
  private addPartitionX(
    parent: THREE.Object3D,
    x0: number,
    x1: number,
    z: number,
    y0: number,
    h: number,
    thick: number,
    door?: { cx: number; w: number; h?: number; plaque?: string; plaqueSide?: 1 | -1 },
  ): void {
    const m = this.mats;
    const wainH = 3.6;
    const wainThick = thick + 0.16;
    if (!door) {
      const len = x1 - x0;
      if (len <= 0.05) return;
      this.addBox(parent, m.plaster, len, h, thick, (x0 + x1) / 2, y0 + h / 2, z);
      this.addBox(parent, m.walnut, Math.max(0.1, len - 0.02), wainH, wainThick, (x0 + x1) / 2, y0 + wainH / 2, z);
      return;
    }
    const dh = door.h ?? 9.2;
    const dl = door.cx - door.w / 2;
    const dr = door.cx + door.w / 2;
    if (dl > x0 + 0.05) {
      const len = dl - x0;
      this.addBox(parent, m.plaster, len, h, thick, (x0 + dl) / 2, y0 + h / 2, z);
      this.addBox(parent, m.walnut, Math.max(0.1, len - 0.02), wainH, wainThick, (x0 + dl) / 2, y0 + wainH / 2, z);
    }
    if (x1 > dr + 0.05) {
      const len = x1 - dr;
      this.addBox(parent, m.plaster, len, h, thick, (dr + x1) / 2, y0 + h / 2, z);
      this.addBox(parent, m.walnut, Math.max(0.1, len - 0.02), wainH, wainThick, (dr + x1) / 2, y0 + wainH / 2, z);
    }
    // Exact-width header above doorway (never overlaps left/right plaster walls)
    if (h > dh + 0.1) {
      this.addBox(parent, m.plaster, door.w, h - dh, thick, door.cx, y0 + dh + (h - dh) / 2, z);
    }
    // Walnut jambs, lintel & flush floor threshold strip
    this.addBox(parent, m.darkWalnut, 0.36, dh, thick + 0.28, dl, y0 + dh / 2, z);
    this.addBox(parent, m.darkWalnut, 0.36, dh, thick + 0.28, dr, y0 + dh / 2, z);
    this.addBox(parent, m.darkWalnut, door.w + 0.64, 0.44, thick + 0.34, door.cx, y0 + dh + 0.18, z);
    this.addBox(parent, m.darkWalnut, door.w + 0.2, 0.04, thick + 0.18, door.cx, y0 + 0.02, z);
    if (door.plaque) {
      const side = door.plaqueSide ?? 1;
      const pw = Math.min(door.w + 1.4, 7.6);
      this.addBox(parent, m.darkWalnut, pw + 0.2, 1.2, 0.1, door.cx, y0 + dh + 1.15, z + side * (thick / 2 + 0.06));
      const pMat = new THREE.MeshStandardMaterial({ map: plaqueTexture(door.plaque), roughness: 0.45 });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(pw, 1.05), pMat);
      sign.position.set(door.cx, y0 + dh + 1.15, z + side * (thick / 2 + 0.14));
      if (side < 0) sign.rotation.y = Math.PI;
      parent.add(sign);
    }
  }

  private addPartitionZ(
    parent: THREE.Object3D,
    z0: number,
    z1: number,
    x: number,
    y0: number,
    h: number,
    thick: number,
    door?: { cz: number; w: number; h?: number; plaque?: string; plaqueSide?: 1 | -1 },
  ): void {
    const m = this.mats;
    // Slightly shorter wainscoting than X-walls (3.55 vs 3.60) + end inset so corners never z-fight
    const wainH = 3.55;
    const wainThick = thick + 0.14;
    if (!door) {
      const len = z1 - z0;
      if (len <= 0.05) return;
      this.addBox(parent, m.plaster, thick, h, len, x, y0 + h / 2, (z0 + z1) / 2);
      this.addBox(parent, m.walnut, wainThick, wainH, Math.max(0.1, len - 0.04), x, y0 + wainH / 2, (z0 + z1) / 2);
      return;
    }
    const dh = door.h ?? 9.2;
    const d0 = door.cz - door.w / 2;
    const d1 = door.cz + door.w / 2;
    if (d0 > z0 + 0.05) {
      const len = d0 - z0;
      this.addBox(parent, m.plaster, thick, h, len, x, y0 + h / 2, (z0 + d0) / 2);
      this.addBox(parent, m.walnut, wainThick, wainH, Math.max(0.1, len - 0.04), x, y0 + wainH / 2, (z0 + d0) / 2);
    }
    if (z1 > d1 + 0.05) {
      const len = z1 - d1;
      this.addBox(parent, m.plaster, thick, h, len, x, y0 + h / 2, (d1 + z1) / 2);
      this.addBox(parent, m.walnut, wainThick, wainH, Math.max(0.1, len - 0.04), x, y0 + wainH / 2, (d1 + z1) / 2);
    }
    // Exact-width header above doorway (never overlaps adjoining plaster walls)
    if (h > dh + 0.1) {
      this.addBox(parent, m.plaster, thick, h - dh, door.w, x, y0 + dh + (h - dh) / 2, door.cz);
    }
    this.addBox(parent, m.darkWalnut, thick + 0.28, dh, 0.36, x, y0 + dh / 2, d0);
    this.addBox(parent, m.darkWalnut, thick + 0.28, dh, 0.36, x, y0 + dh / 2, d1);
    this.addBox(parent, m.darkWalnut, thick + 0.34, 0.44, door.w + 0.64, x, y0 + dh + 0.18, door.cz);
    this.addBox(parent, m.darkWalnut, thick + 0.18, 0.04, door.w + 0.2, x, y0 + 0.02, door.cz);
    if (door.plaque) {
      const side = door.plaqueSide ?? 1;
      const pw = Math.min(door.w + 1.4, 7.6);
      this.addBox(parent, m.darkWalnut, 0.1, 1.2, pw + 0.2, x + side * (thick / 2 + 0.06), y0 + dh + 1.15, door.cz);
      const pMat = new THREE.MeshStandardMaterial({ map: plaqueTexture(door.plaque), roughness: 0.45 });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(pw, 1.05), pMat);
      sign.position.set(x + side * (thick / 2 + 0.14), y0 + dh + 1.15, door.cz);
      sign.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      parent.add(sign);
    }
  }

  private addInteriorWindow(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    rotY: number,
    w: number,
    h: number,
    arched: boolean,
  ): void {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;
    const m = this.mats;

    this.addBox(wg, m.darkWalnut, w + 0.65, h + 0.65, 0.22, 0, 0, 0.04);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m.winDay);
    glass.position.z = 0.24;
    wg.add(glass);

    // Muntins (staggered z so vertical and horizontal bars never z-fight at intersections)
    this.addBox(wg, m.darkWalnut, 0.12, h, 0.06, 0, 0, 0.30);
    this.addBox(wg, m.darkWalnut, w, 0.14, 0.05, 0, 0, 0.34);
    if (arched) {
      this.addBox(wg, m.darkWalnut, w, 0.12, 0.05, 0, h * 0.26, 0.34);
      // Wide period wooden Venetian blind slats in upper third
      for (let i = 0; i < 5; i++) {
        this.addBox(wg, m.walnut, w - 0.16, 0.16, 0.06, 0, h * 0.44 - i * 0.34, 0.40);
      }
    }
    this.addBox(wg, m.walnut, w + 1.0, 0.35, 0.65, 0, -h / 2 - 0.22, 0.28);
    parent.add(wg);
  }

  private addHangingGlobe(
    parent: THREE.Object3D,
    x: number,
    ceilY: number,
    z: number,
    drop: number,
    withLight = false,
    intensity = 18,
    distance = 36,
  ): void {
    const m = this.mats;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, drop, 6), m.brass);
    rod.position.set(x, ceilY - drop / 2, z);
    parent.add(rod);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.18, 0.24, 8), m.brass);
    cap.position.set(x, ceilY - 0.12, z);
    parent.add(cap);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.58, 12, 10), m.globe);
    globe.position.set(x, ceilY - drop - 0.36, z);
    parent.add(globe);
    if (withLight) {
      const pt = new THREE.PointLight(0xffe1ad, intensity, distance, 1.5);
      pt.position.set(x, ceilY - drop - 0.6, z);
      parent.add(pt);
    }
  }

  private addExitDoor(parent: THREE.Object3D, z: number, facingNorth: boolean): void {
    const m = this.mats;
    const g = new THREE.Group();
    g.position.set(0, 0, z);
    if (facingNorth) g.rotation.y = Math.PI;
    g.userData.exitCourthouse = true;
    g.userData.exitSide = z < 0 ? 'north' : 'south';
    g.userData.doorAction = 'exit_courthouse';

    // Door surround jambs & transom bar (height 9.05 so semicircular fanlight sits cleanly above)
    const frame = this.addBox(g, m.darkWalnut, 8.6, 9.05, 0.6, 0, 4.525, 0);
    frame.userData.exitCourthouse = true;
    const transomBar = this.addBox(g, m.darkWalnut, 8.8, 0.32, 0.72, 0, 9.02, 0.04);
    transomBar.userData.exitCourthouse = true;

    for (const dx of [-1.85, 1.85]) {
      const leaf = this.addBox(g, m.walnut, 3.4, 8.8, 0.3, dx, 4.4, 0.2);
      leaf.userData.exitCourthouse = true;
      const paneFrame = this.addBox(g, m.darkWalnut, 2.34, 4.44, 0.08, dx, 5.7, 0.34);
      paneFrame.userData.exitCourthouse = true;
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 4.2), m.winDay);
      pane.position.set(dx, 5.7, 0.4);
      pane.userData.exitCourthouse = true;
      g.add(pane);
      // Cross muntin on door glass
      this.addBox(g, m.darkWalnut, 2.12, 0.07, 0.04, dx, 5.7, 0.42).userData.exitCourthouse = true;
      this.addBox(g, m.darkWalnut, 0.07, 4.22, 0.04, dx, 5.7, 0.42).userData.exitCourthouse = true;
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.7, 0.22), m.brass);
      handle.position.set(dx > 0 ? dx - 1.25 : dx + 1.25, 3.9, 0.44);
      handle.userData.exitCourthouse = true;
      g.add(handle);
    }

    // 1870s Italianate semicircular fanlight transom (crown at y=11.68, crisp clearance below plaque at y=12.78)
    const fanY = 9.14;
    const fanR = 2.26;
    const fanOuterR = 2.54;
    // Recessed dark-walnut backing arch
    const fanBack = new THREE.Mesh(new THREE.CircleGeometry(fanOuterR, 28, 0, Math.PI), m.darkWalnut);
    fanBack.position.set(0, fanY, 0.31);
    fanBack.userData.exitCourthouse = true;
    g.add(fanBack);
    // Warm frosted/lit glass pane
    const fanGlass = new THREE.Mesh(new THREE.CircleGeometry(fanR, 28, 0, Math.PI), m.winDay);
    fanGlass.position.set(0, fanY, 0.35);
    fanGlass.userData.exitCourthouse = true;
    g.add(fanGlass);
    // Outer semicircular dark-walnut arch casing (proud of glass)
    const archRim = new THREE.Mesh(new THREE.RingGeometry(fanR - 0.04, fanOuterR, 28, 1, 0, Math.PI), m.darkWalnut);
    archRim.position.set(0, fanY, 0.41);
    archRim.userData.exitCourthouse = true;
    g.add(archRim);
    // Inner concentric muntin ring + sunburst hub
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(1.24, 1.33, 24, 1, 0, Math.PI), m.darkWalnut);
    innerRing.position.set(0, fanY, 0.40);
    innerRing.userData.exitCourthouse = true;
    g.add(innerRing);
    const hub = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16, 0, Math.PI), m.darkWalnut);
    hub.position.set(0, fanY, 0.40);
    hub.userData.exitCourthouse = true;
    g.add(hub);
    // 5 radial wooden muntin spokes (30°, 60°, 90°, 120°, 150°)
    for (let k = 1; k <= 5; k++) {
      const a = (k * Math.PI) / 6;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(fanR - 0.36, 0.08, 0.06), m.darkWalnut);
      const midR = 0.36 + (fanR - 0.36) / 2;
      spoke.position.set(Math.cos(a) * midR, fanY + Math.sin(a) * midR, 0.40);
      spoke.rotation.z = a;
      spoke.userData.exitCourthouse = true;
      g.add(spoke);
    }

    // Framed plaque cleanly above the fanlight crown (bottom at y=12.22, 0.54 ft clearance above arch)
    this.addBox(g, m.darkWalnut, 7.4, 1.12, 0.1, 0, 12.78, 0.34).userData.exitCourthouse = true;
    const signMat = new THREE.MeshStandardMaterial({
      map: plaqueTexture('EXIT TO PUBLIC SQUARE'),
      roughness: 0.45,
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.1, 0.96), signMat);
    sign.position.set(0, 12.78, 0.41);
    sign.userData.exitCourthouse = true;
    g.add(sign);

    // Invisible hit-box hugging the interior exit doors + fanlight so clicking or tapping
    // anywhere on the doorway returns to the Public Square.
    const exitHit = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, 12.0),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        colorWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    exitHit.position.set(0, 6.4, 0.62);
    exitHit.userData.exitCourthouse = true;
    exitHit.userData.doorAction = 'exit_courthouse';
    exitHit.userData.noBatch = true;
    g.add(exitHit);

    parent.add(g);
    this.pickables.push(g);
  }

  private addDesk(parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0): void {
    const m = this.mats;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    this.addBox(g, m.oakDesk, 5.2, 0.22, 2.8, 0, 2.55, 0);
    this.addBox(g, m.walnut, 1.3, 2.45, 2.5, -1.85, 1.22, 0);
    this.addBox(g, m.walnut, 1.3, 2.45, 2.5, 1.85, 1.22, 0);
    this.addBox(g, m.walnut, 2.5, 2.0, 0.16, 0, 1.5, -1.15);
    this.addBox(g, m.blotter, 2.2, 0.04, 1.5, 0, 2.68, 0.1);
    this.addBox(g, m.bookRed, 1.1, 0.26, 0.85, -1.6, 2.79, -0.35);
    this.addBox(g, m.bookTan, 0.95, 0.22, 0.75, 1.55, 2.77, -0.4);
    parent.add(g);
  }

  private addChair(parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0): void {
    const m = this.mats;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    this.addBox(g, m.walnut, 1.6, 0.16, 1.55, 0, 1.55, 0);
    this.addBox(g, m.darkWalnut, 1.55, 1.6, 0.14, 0, 2.38, -0.7);
    for (const sx of [-0.66, 0.66]) {
      for (const sz of [-0.64, 0.64]) {
        this.addBox(g, m.darkWalnut, 0.14, 1.55, 0.14, sx, 0.77, sz);
      }
    }
    parent.add(g);
  }

  private addVaultShelf(parent: THREE.Object3D, x: number, y: number, z: number, w: number, rotY = 0): void {
    const m = this.mats;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const h = 8.4;
    const d = 1.6;
    this.addBox(g, m.vaultSteel, w, h, 0.14, 0, h / 2, -d / 2);
    this.addBox(g, m.vaultSteel, 0.16, h, d, -w / 2, h / 2, 0);
    this.addBox(g, m.vaultSteel, 0.16, h, d, w / 2, h / 2, 0);
    const bookMats = [m.bookRed, m.bookTan, m.bookBlue];
    for (let s = 0; s < 5; s++) {
      const sy = 1.1 + s * 1.55;
      this.addBox(g, m.vaultSteel, w, 0.12, d, 0, sy, 0);
      // Bound ledger volume blocks along each shelf
      const chunks = Math.max(2, Math.floor(w / 2.2));
      const cw = (w - 0.5) / chunks;
      for (let c = 0; c < chunks; c++) {
        const bx = -w / 2 + 0.25 + cw * (c + 0.5);
        this.addBox(g, bookMats[(s + c) % 3], cw - 0.14, 1.1, 1.05, bx, sy + 0.6, 0.08);
      }
    }
    parent.add(g);
  }

  private addIronVaultDoor(parent: THREE.Object3D, x: number, y: number, z: number, swingDir: 1 | -1): void {
    const m = this.mats;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    // Swung wide open (~105 deg) so visitors walk freely into the vault
    g.rotation.y = swingDir * 1.82;
    this.addBox(g, m.ironDoor, 4.4, 8.6, 0.45, 2.2, 4.3, 0);
    this.addBox(g, m.brass, 0.55, 0.55, 0.6, 3.6, 4.3, 0.1);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 6, 12), m.brass);
    wheel.position.set(3.6, 4.3, 0.42);
    g.add(wheel);
    parent.add(g);
  }

  // ---- Shared lightweight prop resources (unit geometries reused by every desk prop) ----
  private readonly unitBox = new THREE.BoxGeometry(1, 1, 1);
  private readonly unitCyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  private readonly shadeGeo = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true, 0, Math.PI);
  private readonly shadeInnerGeo = new THREE.CylinderGeometry(0.97, 0.97, 0.98, 14, 1, true, 0, Math.PI);
  private pm!: {
    iron: THREE.MeshStandardMaterial;
    key: THREE.MeshStandardMaterial;
    nickel: THREE.MeshStandardMaterial;
    platen: THREE.MeshStandardMaterial;
    paper: THREE.MeshStandardMaterial;
    typed: THREE.MeshStandardMaterial;
    greenGlass: THREE.MeshStandardMaterial;
    lampGlow: THREE.MeshStandardMaterial;
    gold: THREE.MeshStandardMaterial;
    glass: THREE.MeshPhysicalMaterial;
    rubber: THREE.MeshStandardMaterial;
    wire: THREE.MeshStandardMaterial;
    felt: THREE.MeshStandardMaterial;
    ink: THREE.MeshStandardMaterial;
    card: THREE.MeshStandardMaterial;
  };
  private pendulums: THREE.Object3D[] = [];
  private clockTime = 0;

  private initPropResources(): void {
    const typedCanvas = document.createElement('canvas');
    typedCanvas.width = 64;
    typedCanvas.height = 96;
    const tc = typedCanvas.getContext('2d')!;
    tc.fillStyle = '#f4efe2';
    tc.fillRect(0, 0, 64, 96);
    tc.fillStyle = '#3a3632';
    for (let y = 12; y < 86; y += 6) {
      const len = 30 + ((y * 7) % 18);
      for (let x = 9; x < 9 + len; x += 3) tc.fillRect(x, y, 2, 2);
    }
    const typedTex = new THREE.CanvasTexture(typedCanvas);
    typedTex.colorSpace = THREE.SRGBColorSpace;
    this.pm = {
      iron: new THREE.MeshStandardMaterial({ color: 0x17171a, roughness: 0.38, metalness: 0.35 }),
      key: new THREE.MeshStandardMaterial({ color: 0xe9e2cf, roughness: 0.45 }),
      nickel: new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.22, metalness: 0.9 }),
      platen: new THREE.MeshStandardMaterial({ color: 0x1d1c1b, roughness: 0.85 }),
      paper: new THREE.MeshStandardMaterial({ color: 0xf3eee1, roughness: 0.9 }),
      typed: new THREE.MeshStandardMaterial({ map: typedTex, roughness: 0.9 }),
      greenGlass: new THREE.MeshStandardMaterial({
        color: 0x0f6b35,
        emissive: 0x1f8a45,
        emissiveIntensity: 0.35,
        roughness: 0.18,
        metalness: 0.05,
        side: THREE.DoubleSide,
      }),
      lampGlow: new THREE.MeshStandardMaterial({
        color: 0xffe2a8,
        emissive: 0xffc46a,
        emissiveIntensity: 0.6,
        roughness: 0.4,
        side: THREE.DoubleSide,
      }),
      gold: new THREE.MeshStandardMaterial({ color: 0xd4af4a, roughness: 0.32, metalness: 0.7 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0xdfeef0,
        roughness: 0.06,
        metalness: 0,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      }),
      rubber: new THREE.MeshStandardMaterial({ color: 0x2a2422, roughness: 0.9 }),
      wire: new THREE.MeshStandardMaterial({ color: 0x3b3a38, roughness: 0.4, metalness: 0.7 }),
      felt: new THREE.MeshStandardMaterial({ color: 0x3a3028, roughness: 0.95 }),
      ink: new THREE.MeshStandardMaterial({ color: 0x141a3a, roughness: 0.2 }),
      card: new THREE.MeshStandardMaterial({ color: 0xd9c9a0, roughness: 0.85 }),
    };
  }

  private pbox(p: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh {
    const m = new THREE.Mesh(this.unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    p.add(m);
    return m;
  }

  private pcyl(p: THREE.Object3D, mat: THREE.Material, rTop: number, rBot: number, h: number, x: number, y: number, z: number): THREE.Mesh {
    const m = new THREE.Mesh(this.unitCyl, mat);
    m.scale.set(rBot, h, rBot);
    if (rTop !== rBot) m.scale.x = m.scale.z = (rTop + rBot) / 2;
    m.position.set(x, y, z);
    p.add(m);
    return m;
  }

  /** 1925 cast-iron manual typewriter: curved rear body, sloped 4-row keybank, nickel carriage, platen, typed sheet. */
  private addTypewriter(parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0): void {
    const pm = this.pm;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    // Base & feet
    this.pbox(g, pm.iron, 1.12, 0.06, 1.0, 0, 0.03, 0.02);
    // Curved cast-iron body: rounded rear housing
    const rear = new THREE.Mesh(this.unitCyl, pm.iron);
    rear.scale.set(0.5, 0.98, 0.34);
    rear.rotation.z = Math.PI / 2;
    rear.position.set(0, 0.3, -0.2);
    g.add(rear);
    this.pbox(g, pm.iron, 1.0, 0.22, 0.5, 0, 0.17, -0.12);
    // Side frames rising to the carriage
    for (const sx of [-0.5, 0.5]) this.pbox(g, pm.iron, 0.07, 0.36, 0.42, sx, 0.3, -0.2);
    // Sloped keybank with four rows of round keys
    const bank = new THREE.Group();
    bank.position.set(0, 0.1, 0.2);
    bank.rotation.x = -0.32;
    g.add(bank);
    this.pbox(bank, pm.iron, 0.96, 0.05, 0.5, 0, 0.02, 0.1);
    for (let row = 0; row < 4; row++) {
      const n = row === 3 ? 1 : 10;
      for (let k = 0; k < n; k++) {
        const kx = row === 3 ? 0 : -0.405 + k * 0.09 + row * 0.012;
        const kw = row === 3 ? 0.42 : 0.065;
        const key = this.pcyl(bank, pm.key, 1, 1, 0.025, kx, 0.055, 0.29 - row * 0.11);
        key.scale.set(kw / 2, 0.025, 0.036);
      }
    }
    // Nickel carriage rails, platen roller with rubber surface, and end knobs
    this.pbox(g, pm.nickel, 1.36, 0.035, 0.05, 0, 0.47, -0.2);
    const platen = this.pcyl(g, pm.platen, 0.085, 0.085, 1.12, 0, 0.56, -0.24);
    platen.rotation.z = Math.PI / 2;
    for (const sx of [-0.62, 0.62]) {
      const knob = this.pcyl(g, pm.iron, 0.07, 0.07, 0.09, sx, 0.56, -0.24);
      knob.rotation.z = Math.PI / 2;
    }
    this.pbox(g, pm.nickel, 1.2, 0.02, 0.03, 0, 0.64, -0.15);
    // Typed sheet curling up behind the platen, plus the carriage return lever
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.62), pm.typed);
    sheet.material.side = THREE.DoubleSide;
    sheet.position.set(0, 0.86, -0.31);
    sheet.rotation.x = -0.22;
    g.add(sheet);
    const lever = this.pcyl(g, pm.nickel, 0.015, 0.015, 0.34, -0.66, 0.6, -0.08);
    lever.rotation.x = 0.9;
    parent.add(g);
  }

  /** Green-glass brass banker's lamp: brass base & stem, curved emerald shade, warm underside glow. */
  private addBankersLamp(parent: THREE.Object3D, x: number, y: number, z: number): void {
    const m = this.mats;
    const pm = this.pm;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    this.pcyl(g, m.brass, 0.3, 0.36, 0.06, 0, 0.03, 0);
    this.pcyl(g, m.brass, 0.2, 0.26, 0.06, 0, 0.09, 0);
    this.pcyl(g, m.brass, 0.035, 0.04, 0.78, 0, 0.5, 0);
    this.pbox(g, m.brass, 0.9, 0.035, 0.035, 0, 0.9, 0);
    // Curved shade: half-cylinder lying along X, open side down
    const shade = new THREE.Mesh(this.shadeGeo, pm.greenGlass);
    shade.scale.set(0.24, 1.0, 0.24);
    shade.rotation.z = Math.PI / 2;
        shade.position.set(0, 0.88, 0);
    g.add(shade);
    const inner = new THREE.Mesh(this.shadeInnerGeo, pm.lampGlow);
    inner.scale.set(0.22, 0.96, 0.22);
    inner.rotation.z = Math.PI / 2;
        inner.position.set(0, 0.875, 0);
    g.add(inner);
    for (const sx of [-0.5, 0.5]) {
      const cap = this.pcyl(g, m.brass, 0.035, 0.035, 0.03, sx, 0.9, 0);
      cap.rotation.z = Math.PI / 2;
    }
    // Pull chain
    this.pcyl(g, m.brass, 0.008, 0.008, 0.22, 0.42, 0.74, 0.08);
    parent.add(g);
  }

  /** Open ledger with brass inkwell, fountain pen, and a wooden-handled rubber stamp. */
  private addOpenLedger(parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0): void {
    const m = this.mats;
    const pm = this.pm;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    this.pbox(g, m.bookRed, 1.56, 0.05, 1.08, 0, 0.025, 0);
    for (const sx of [-0.37, 0.37]) {
      this.pbox(g, pm.paper, 0.7, 0.06, 0.98, sx, 0.075, 0);
      // Ruled ledger lines suggestion: faint tinted band near the top
      this.pbox(g, pm.card, 0.6, 0.004, 0.04, sx, 0.107, -0.4);
    }
    this.pbox(g, m.darkWalnut, 0.06, 0.08, 1.0, 0, 0.07, 0);
    // Brass inkwell with glass ink pot
    this.pcyl(g, m.brass, 0.12, 0.14, 0.05, 0.98, 0.025, -0.3);
    this.pcyl(g, pm.glass, 0.09, 0.1, 0.14, 0.98, 0.12, -0.3);
    this.pcyl(g, pm.ink, 0.07, 0.07, 0.02, 0.98, 0.17, -0.3);
    // Fountain pen resting beside it
    const pen = this.pcyl(g, pm.iron, 0.022, 0.018, 0.58, 0.94, 0.025, 0.24);
    pen.rotation.z = Math.PI / 2;
    pen.rotation.y = 0.35;
    const nib = this.pcyl(g, this.pm.gold, 0.012, 0.004, 0.07, 0.66, 0.025, 0.34);
    nib.rotation.z = Math.PI / 2;
    nib.rotation.y = 0.35;
    // Rubber stamp: wooden handle on a rubber base
    this.pbox(g, pm.rubber, 0.3, 0.05, 0.16, -0.98, 0.025, 0.3);
    this.pbox(g, m.brass, 0.28, 0.04, 0.14, -0.98, 0.07, 0.3);
    const knob = this.pcyl(g, m.walnut, 0.035, 0.05, 0.2, -0.98, 0.19, 0.3);
    knob.rotation.z = 0;
    parent.add(g);
  }

  /** Wire in/out tray pair with paper stacks. */
  private addWireTrays(parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0): void {
    const pm = this.pm;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    for (let tier = 0; tier < 2; tier++) {
      const ty = tier * 0.3;
      // Tray floor wires and raised rim
      this.pbox(g, pm.wire, 1.05, 0.015, 0.78, 0, ty + 0.01, 0);
      for (const sz of [-0.39, 0.39]) this.pbox(g, pm.wire, 1.05, 0.05, 0.015, 0, ty + 0.035, sz);
      for (const sx of [-0.525, 0.525]) this.pbox(g, pm.wire, 0.015, 0.05, 0.78, sx, ty + 0.035, 0);
      this.pbox(g, pm.paper, 0.9, 0.05 + tier * 0.03, 0.66, 0.02, ty + 0.045 + tier * 0.015, 0);
    }
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.36, 0.36]) this.pcyl(g, pm.wire, 0.012, 0.012, 0.32, sx, 0.16, sz);
    parent.add(g);
  }

  /** Oak vertical filing cabinet with four drawers and brass label pulls. */
  private addFilingCabinet(parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0): void {
    const m = this.mats;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    this.pbox(g, m.oakDesk, 1.8, 4.6, 2.2, 0, 2.3, 0);
    this.pbox(g, m.darkWalnut, 1.9, 0.12, 2.3, 0, 4.62, 0);
    this.pbox(g, m.darkWalnut, 1.84, 0.18, 2.24, 0, 0.09, 0);
    for (let i = 0; i < 4; i++) {
      const dy = 0.72 + i * 1.06;
      this.pbox(g, m.walnut, 1.58, 0.94, 0.08, 0, dy, 1.12);
      // Brass label pull: cup handle with card slot
      this.pbox(g, m.brass, 0.42, 0.2, 0.05, 0, dy + 0.12, 1.18);
      this.pbox(g, this.pm.card, 0.32, 0.1, 0.01, 0, dy + 0.14, 1.21);
      this.pbox(g, m.brass, 0.3, 0.05, 0.08, 0, dy - 0.08, 1.19);
    }
    parent.add(g);
  }

  /** Small oak index-card cabinet: rows of little brass-pull drawers. */
  private addIndexCardCabinet(parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0): void {
    const m = this.mats;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    this.pbox(g, m.oakDesk, 2.2, 1.5, 1.5, 0, 0.75, 0);
    this.pbox(g, m.darkWalnut, 2.3, 0.08, 1.58, 0, 1.52, 0);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const dx = -0.8 + c * 0.53;
        const dy = 0.28 + r * 0.46;
        this.pbox(g, m.walnut, 0.47, 0.4, 0.05, dx, dy, 0.77);
        this.pbox(g, m.brass, 0.16, 0.08, 0.04, dx, dy + 0.06, 0.81);
        this.pbox(g, this.pm.card, 0.12, 0.05, 0.01, dx, dy - 0.08, 0.8);
      }
    }
    parent.add(g);
  }

  private addCoatRack(parent: THREE.Object3D, x: number, y: number, z: number): void {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.8, 8), this.mats.darkWalnut);
    pole.position.y = 2.9;
    g.add(pole);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.14), this.mats.darkWalnut);
      leg.position.set(Math.cos(a) * 0.42, 0.12, Math.sin(a) * 0.42);
      leg.rotation.y = -a;
      g.add(leg);
      const hook = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.07), this.mats.brass);
      hook.position.set(Math.cos(a) * 0.22, 5.45, Math.sin(a) * 0.22);
      hook.rotation.y = -a;
      g.add(hook);
    }
    // 1925 felt fedora perched on a top hook, with a dark grosgrain band
    const hat = new THREE.Group();
    hat.position.set(0.3, 5.62, 0);
    hat.rotation.z = -0.3;
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.04, 14), this.pm.felt);
    hatBrim.scale.z = 0.86;
    hat.add(hatBrim);
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.34, 0.36, 12), this.pm.felt);
    hatCrown.position.y = 0.19;
    hatCrown.scale.z = 0.9;
    hat.add(hatCrown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.35, 0.08, 12), this.mats.ironDoor);
    band.position.y = 0.06;
    band.scale.z = 0.9;
    hat.add(band);
    g.add(hat);
    // A wool overcoat hung from the opposite hook
    const coat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.3, 0.32), this.pm.felt);
    coat.position.set(-0.42, 4.2, 0);
    g.add(coat);
    const shoulders = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.3, 0.36), this.pm.felt);
    shoulders.position.set(-0.42, 5.2, 0);
    g.add(shoulders);
    parent.add(g);
  }

  private addWastebasket(parent: THREE.Object3D, x: number, y: number, z: number): void {
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.36, 1.05, 10), this.mats.vaultSteel);
    bin.position.set(x, y + 0.525, z);
    parent.add(bin);
  }

  private addHallBench(parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0): void {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    this.addBox(g, this.mats.walnut, 6.4, 0.22, 1.75, 0, 1.55, 0);
    this.addBox(g, this.mats.walnut, 6.4, 1.65, 0.2, 0, 2.55, -0.78);
    for (const lx of [-2.8, 0, 2.8]) {
      this.addBox(g, this.mats.darkWalnut, 0.24, 1.55, 1.65, lx, 0.775, 0);
    }
    for (const ax of [-3.1, 3.1]) {
      this.addBox(g, this.mats.darkWalnut, 0.22, 0.85, 1.75, ax, 2.05, 0);
    }
    parent.add(g);
  }

  private addWallClock(parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0): void {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    this.addBox(g, this.mats.darkWalnut, 1.65, 2.85, 0.36, 0, -0.45, 0.18);
    const dial = new THREE.Mesh(
      new THREE.CircleGeometry(0.68, 20),
      new THREE.MeshStandardMaterial({ map: wallClockTexture(), roughness: 0.35 }),
    );
    dial.position.set(0, 0.22, 0.42);
    g.add(dial);
    // Brass pendulum swinging once per second, in step with the tick-tock soundscape
    const pivot = new THREE.Group();
    pivot.position.set(0, -0.58, 0.39);
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.95, 0.04), this.mats.brass);
    rod.position.set(0, -0.47, 0);
    pivot.add(rod);
    const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12), this.mats.brass);
    bob.rotation.x = Math.PI / 2;
    bob.position.set(0, -0.9, 0.01);
    pivot.add(bob);
    g.add(pivot);
    this.pendulums.push(pivot);
    // Walnut hood top
    this.addBox(g, this.mats.walnut, 1.8, 0.14, 0.44, 0, 1.02, 0.18);
    parent.add(g);
  }

  private lincolnTex: THREE.Texture | null = null;

  /** Real public-domain 1863 Alexander Gardner photograph of Abraham Lincoln (sepia-toned, with nameplate). */
  private lincolnPortraitTexture(): THREE.Texture {
    if (!this.lincolnTex) {
      const tex = new THREE.TextureLoader().load(assetUrl('archival/lincoln-portrait.webp'));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      this.lincolnTex = tex;
    }
    return this.lincolnTex;
  }

  private addFramedWallArt(
    parent: THREE.Object3D,
    tex: THREE.Texture,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    rotY = 0,
  ): THREE.Group {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    this.addBox(g, this.mats.darkWalnut, w + 0.38, h + 0.38, 0.16, 0, 0, 0.08);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }),
    );
    face.position.set(0, 0, 0.21);
    g.add(face);
    parent.add(g);
    return g;
  }

  private addGavelAndBlotter(parent: THREE.Object3D, x: number, y: number, z: number): void {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    this.addBox(g, this.mats.blotter, 2.8, 0.05, 1.5, 0, 0.025, 0);
    // Sound block + gavel
    const block = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.14, 12), this.mats.darkWalnut);
    block.position.set(1.85, 0.07, 0.18);
    g.add(block);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.85, 8), this.mats.walnut);
    handle.rotation.z = Math.PI / 2;
    handle.rotation.y = 0.35;
    handle.position.set(1.75, 0.24, 0.2);
    g.add(handle);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 10), this.mats.darkWalnut);
    head.rotation.x = Math.PI / 2;
    head.rotation.z = -0.35;
    head.position.set(2.08, 0.25, 0.08);
    g.add(head);
    parent.add(g);
  }

  private addLawBookStack(parent: THREE.Object3D, x: number, y: number, z: number, count = 3): void {
    const mats = [this.mats.bookTan, this.mats.bookRed, this.mats.bookBlue];
    for (let i = 0; i < count; i++) {
      const w = 0.96 - i * 0.04;
      const d = 0.72 - i * 0.03;
      const cy = y + 0.11 + i * 0.22;
      const yaw = (i % 2 === 0 ? 1 : -1) * 0.06 * i;
      const book = this.addBox(parent, mats[i % mats.length], w, 0.22, d, x, cy, z);
      book.rotation.y = yaw;
      // Two gold spine bands and a gilt title label on the spine (front edge, +z)
      for (const by of [-0.06, 0.06]) {
        const band = this.pbox(parent, this.pm.gold, w * 0.98, 0.025, 0.012, x, cy + by, z);
        band.position.x = x + Math.sin(yaw) * (d / 2 + 0.006);
        band.position.z = z + Math.cos(yaw) * (d / 2 + 0.006);
        band.rotation.y = yaw;
      }
    }
  }

  private addWaterPitcherSet(parent: THREE.Object3D, x: number, y: number, z: number): void {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.05, 14), this.mats.brass);
    tray.position.y = 0.025;
    g.add(tray);
    // Clear glass water carafe with a narrow neck, and a glass tumbler
    const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.56, 12), this.pm.glass);
    carafe.position.set(-0.14, 0.33, 0);
    g.add(carafe);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, 0.36, 12), this.mats.winDay);
    water.position.set(-0.14, 0.24, 0);
    water.scale.setScalar(0.92);
    g.add(water);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 0.22, 10), this.pm.glass);
    neck.position.set(-0.14, 0.72, 0);
    g.add(neck);
    const tumbler = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.32, 10), this.pm.glass);
    tumbler.position.set(0.26, 0.21, 0.02);
    g.add(tumbler);
    parent.add(g);
  }

  private addSteelDeedBoxes(parent: THREE.Object3D, x: number, y: number, z: number): void {
    for (let i = 0; i < 3; i++) {
      this.addBox(parent, this.mats.ironDoor, 1.15, 0.56, 0.76, x + i * 1.28, y + 0.28, z);
      this.addBox(parent, this.mats.brass, 0.24, 0.1, 0.06, x + i * 1.28, y + 0.32, z + 0.40);
    }
  }

  private buildFirstFloor(): void {
    const g = new THREE.Group();
    const m = this.mats;
    const H = 14.0;
    const HW1 = 13.72; // Stops cleanly inside floor/ceiling plenum (below 2nd-floor oak slab at y=13.75..14.0)
    const VH = 12.0;

    // ---- Floors (strictly non-overlapping in XZ so zero floor z-fighting!) ----
    // Central N-S Hall (x: -7.2..7.2, z: -45..45)
    this.addBox(g, m.tile, 14.4, 0.2, 90.0, 0, -0.1, 0);
    // South stair vestibule wings (x: -13.8..-7.2 and +7.2..+13.8, z: 31.4..45.0)
    this.addBox(g, m.tile, 6.6, 0.2, 13.6, -10.5, -0.1, 38.2);
    this.addBox(g, m.tile, 6.6, 0.2, 13.6, 10.5, -0.1, 38.2);
    // West & East Wash Rooms (x: ±7.2..±14.5, z: -45.0..-31.4)
    this.addBox(g, m.oakFloor, 7.3, 0.2, 13.6, -10.85, -0.1, -38.2);
    this.addBox(g, m.oakFloor, 7.3, 0.2, 13.6, 10.85, -0.1, -38.2);
    // County Clerk's Office & Circuit Clerk's Office (x: ±7.2..±27.2, z: -31.4..-10.6)
    this.addBox(g, m.oakFloor, 20.0, 0.2, 20.8, -17.2, -0.1, -21.0);
    this.addBox(g, m.oakFloor, 20.0, 0.2, 20.8, 17.2, -0.1, -21.0);
    // County Clerk's Vaults & Circuit Clerk's Vaults (x: ±7.2..±41.0, z: -10.6..10.6)
    this.addBox(g, m.concrete, 33.8, 0.2, 21.2, -24.1, -0.1, 0);
    this.addBox(g, m.concrete, 33.8, 0.2, 21.2, 24.1, -0.1, 0);
    // Tax Commission Office & Sheriff's Office + Sheriff's South Room (x: ±7.2..±27.2, z: 10.6..31.4)
    this.addBox(g, m.oakFloor, 20.0, 0.2, 20.8, -17.2, -0.1, 21.0);
    this.addBox(g, m.oakFloor, 20.0, 0.2, 20.8, 17.2, -0.1, 21.0);

    // ---- Ceilings (1st floor, strictly non-overlapping in XZ; leaves x=±5.4..±13.4, z=31.8..40.2 open for spiral stairs) ----
    // Central hall ceiling (z: -45.0..31.8) + South center bridge ceiling (z: 31.8..40.2) + South walkway ceiling (z: 40.2..45.0)
    this.addBox(g, m.ceiling, 14.4, 0.35, 76.8, 0, H - 0.48, -6.6);
    this.addBox(g, m.ceiling, 10.8, 0.35, 8.4, 0, H - 0.48, 36.0);
    this.addBox(g, m.ceiling, 27.6, 0.35, 4.8, 0, H - 0.48, 42.6);
    // North washroom ceilings
    this.addBox(g, m.ceiling, 7.3, 0.35, 13.6, -10.85, H - 0.48, -38.2);
    this.addBox(g, m.ceiling, 7.3, 0.35, 13.6, 10.85, H - 0.48, -38.2);
    // Office ceilings (14 ft)
    this.addBox(g, m.ceiling, 20.0, 0.35, 20.8, -17.2, H - 0.48, -21.0);
    this.addBox(g, m.ceiling, 20.0, 0.35, 20.8, 17.2, H - 0.48, -21.0);
    this.addBox(g, m.ceiling, 20.0, 0.35, 20.8, -17.2, H - 0.48, 21.0);
    this.addBox(g, m.ceiling, 20.0, 0.35, 20.8, 17.2, H - 0.48, 21.0);
    // Vault ceilings (12 ft for Co. Clk. Vaults & Cir. Clk. South Vault; 14 ft for Cir. Clk. East Vault per WPA p. 84)
    this.addBox(g, m.ceiling, 33.8, 0.4, 21.2, -24.1, VH - 0.48, 0);
    this.addBox(g, m.ceiling, 19.8, 0.4, 21.2, 17.1, VH - 0.48, 0);
    this.addBox(g, m.ceiling, 14.0, 0.4, 21.2, 34.0, H - 0.48, 0);

    // ---- Perimeter Exterior Walls (1st Floor, flush corners with zero gaps & HW1 cap below 2nd-floor oak) ----
    // North Wing (z = -45, x = -14.5..14.5)
    this.addPartitionX(g, -14.5, -4.3, -45.0, 0, HW1, 0.8);
    this.addPartitionX(g, 4.3, 14.5, -45.0, 0, HW1, 0.8);
    this.addBox(g, m.plaster, 8.6, 4.67, 0.8, 0, 9.05 + 4.67 / 2, -45.0);
    this.addPartitionZ(g, -44.6, -31.8, -14.5, 0, HW1, 0.8);
    this.addPartitionZ(g, -44.6, -31.8, 14.5, 0, HW1, 0.8);

    // South Tower (z = +45, x = -13.8..13.8) — full H=14.0 on stairwell perimeter so 1st & 2nd floor shaft walls meet seamlessly
    this.addPartitionX(g, -13.8, -4.3, 45.0, 0, H, 0.8);
    this.addPartitionX(g, 4.3, 13.8, 45.0, 0, H, 0.8);
    this.addBox(g, m.plaster, 8.6, 4.95, 0.8, 0, 9.05 + 4.95 / 2, 45.0);
    this.addPartitionZ(g, 31.8, 44.6, -13.8, 0, H, 0.8);
    this.addPartitionZ(g, 31.8, 44.6, 13.8, 0, H, 0.8);

    // Main Core North & South outer walls + enclosing partitions between offices and washrooms / spiral stairwells
    this.addPartitionX(g, -27.2, -14.1, -31.4, 0, HW1, 0.8);
    this.addPartitionX(g, 14.1, 27.2, -31.4, 0, HW1, 0.8);
    this.addPartitionX(g, -14.1, -7.55, -31.4, 0, HW1, 0.8); // Encloses County Clerk's Office from West Wash Room
    this.addPartitionX(g, 7.55, 14.1, -31.4, 0, HW1, 0.8); // Encloses Circuit Clerk's Office from East Wash Room
    this.addPartitionX(g, -27.2, -13.4, 31.4, 0, HW1, 0.8);
    this.addPartitionX(g, 13.4, 27.2, 31.4, 0, HW1, 0.8);
    // Encloses Tax Commission Office & Sheriff's South Room from the twin spiral stairwells (full H=14.0 on stairwell north face)
    this.addPartitionX(g, -13.4, -7.55, 31.4, 0, H, 0.8);
    this.addPartitionX(g, 7.55, 13.4, 31.4, 0, H, 0.8);

    // Main Core West & East outer walls (north & south bays, flush at X-wall faces)
    this.addPartitionZ(g, -31.0, -11.05, -27.2, 0, HW1, 0.8);
    this.addPartitionZ(g, 11.05, 31.0, -27.2, 0, HW1, 0.8);
    this.addPartitionZ(g, -31.0, -11.05, 27.2, 0, HW1, 0.8);
    this.addPartitionZ(g, 11.05, 31.0, 27.2, 0, HW1, 0.8);

    // West & East Projecting Vault Wings (x = ±41.0, z = -10.6..+10.6 aligned with vault cross walls)
    this.addPartitionX(g, -41.0, -27.6, -10.6, 0, VH, 0.9);
    this.addPartitionX(g, -41.0, -27.6, 10.6, 0, VH, 0.9);
    this.addPartitionZ(g, -10.15, 10.15, -41.0, 0, VH, 0.9);
    this.addPartitionX(g, 27.6, 41.0, -10.6, 0, HW1, 0.9);
    this.addPartitionX(g, 27.6, 41.0, 10.6, 0, HW1, 0.9);
    this.addPartitionZ(g, -10.15, 10.15, 41.0, 0, HW1, 0.9);

    // ---- Interior Hallway & Office Partition Walls (1st Floor, flush T-junctions, HW1 cap) ----
    // West Hall Wall (x = -7.2)
    this.addPartitionZ(g, -44.6, -31.8, -7.2, 0, HW1, 0.7, {
      cz: -37.5,
      w: 4.4,
      plaque: 'WEST WASH ROOM',
      plaqueSide: 1,
    });
    this.addPartitionZ(g, -31.8, -11.1, -7.2, 0, HW1, 0.7, {
      cz: -21.0,
      w: 5.6,
      plaque: "COUNTY CLERK'S OFFICE",
      plaqueSide: 1,
    });
    this.addPartitionZ(g, -11.1, 11.1, -7.2, 0, HW1, 1.0); // Solid masonry vault wall along hall
    this.addPartitionZ(g, 11.1, 31.8, -7.2, 0, HW1, 0.7, {
      cz: 21.0,
      w: 5.6,
      plaque: 'TAX COMMISSION OFFICE',
      plaqueSide: 1,
    });

    // East Hall Wall (x = +7.2)
    this.addPartitionZ(g, -44.6, -31.8, 7.2, 0, HW1, 0.7, {
      cz: -37.5,
      w: 4.4,
      plaque: 'EAST WASH ROOM',
      plaqueSide: -1,
    });
    this.addPartitionZ(g, -31.8, -11.1, 7.2, 0, HW1, 0.7, {
      cz: -21.0,
      w: 5.6,
      plaque: "CIRCUIT CLERK'S OFFICE",
      plaqueSide: -1,
    });
    this.addPartitionZ(g, -11.1, 11.1, 7.2, 0, HW1, 1.0); // Solid masonry vault wall along hall
    this.addPartitionZ(g, 11.1, 31.8, 7.2, 0, HW1, 0.7, {
      cz: 18.0,
      w: 5.4,
      plaque: "SHERIFF'S OFFICE",
      plaqueSide: -1,
    });

    // Cross walls between Offices and Vaults (z = ±10.6, flush between x=±7.7 and x=±26.8)
    this.addPartitionX(g, -26.8, -7.7, -10.6, 0, HW1, 1.0, {
      cx: -17.5,
      w: 5.0,
      h: 8.8,
      plaque: "COUNTY CLERK'S VAULTS",
      plaqueSide: -1,
    });
    this.addPartitionX(g, -26.8, -7.7, 10.6, 0, HW1, 1.0); // Solid south wall of Co. Clk. East Vault
    this.addPartitionX(g, 7.7, 26.8, -10.6, 0, HW1, 1.0, {
      cx: 17.5,
      w: 5.0,
      h: 8.8,
      plaque: "CIRCUIT CLERK'S VAULTS",
      plaqueSide: -1,
    });
    this.addPartitionX(g, 7.7, 26.8, 10.6, 0, HW1, 1.0); // Solid south wall of Cir. Clk. South Vault

    // Archway dividers between Inner and Outer Vaults (x = ±27.15, flush between z=±10.1)
    this.addPartitionZ(g, -10.1, 10.1, -27.15, 0, VH, 1.0, {
      cz: 0,
      w: 6.4,
      h: 9.0,
      plaque: 'WEST VAULT',
      plaqueSide: 1,
    });
    this.addPartitionZ(g, -10.1, 10.1, 27.15, 0, VH, 1.0, {
      cz: 0,
      w: 6.4,
      h: 9.0,
      plaque: 'EAST VAULT',
      plaqueSide: -1,
    });

    // Partition between Sheriff's Office (z=10.6..24.8) & Sheriff's South Room (z=24.8..31.4)
    this.addPartitionX(g, 7.55, 26.8, 24.8, 0, HW1, 0.6, {
      cx: 15.0,
      w: 4.4,
      plaque: "SHERIFF'S SOUTH ROOM",
      plaqueSide: -1,
    });

    // Open heavy iron vault doors at vault entrances
    this.addIronVaultDoor(g, -20.0, 0, -10.0, 1);
    this.addIronVaultDoor(g, 15.0, 0, -10.0, -1);

    // ---- 1st Floor Exit Doors (South & North) ----
    this.addExitDoor(g, 44.5, true);
    this.addExitDoor(g, -44.5, false);

    // ---- 1st Floor Windows (exact WPA counts) ----
    // West & East Wash Rooms (1 each, sills cleanly above 3.6 ft wainscoting)
    this.addInteriorWindow(g, -14.0, 7.6, -39.0, Math.PI / 2, 3.4, 7.2, false);
    this.addInteriorWindow(g, 14.0, 7.6, -39.0, -Math.PI / 2, 3.4, 7.2, false);
    // County Clerk's Office (4 windows: 2 N, 2 W)
    this.addInteriorWindow(g, -23.8, 7.6, -30.9, 0, 3.4, 7.2, false);
    this.addInteriorWindow(g, -18.2, 7.6, -30.9, 0, 3.4, 7.2, false);
    this.addInteriorWindow(g, -26.7, 7.6, -25.0, Math.PI / 2, 3.4, 7.2, false);
    this.addInteriorWindow(g, -26.7, 7.6, -18.4, Math.PI / 2, 3.4, 7.2, false);
    // Circuit Clerk's Office (4 windows: 2 N, 2 E)
    this.addInteriorWindow(g, 18.2, 7.6, -30.9, 0, 3.4, 7.2, false);
    this.addInteriorWindow(g, 23.8, 7.6, -30.9, 0, 3.4, 7.2, false);
    this.addInteriorWindow(g, 26.7, 7.6, -25.0, -Math.PI / 2, 3.4, 7.2, false);
    this.addInteriorWindow(g, 26.7, 7.6, -18.4, -Math.PI / 2, 3.4, 7.2, false);
    // Outer Vaults (2 each: 1 N, 1 S)
    this.addInteriorWindow(g, -35.0, 7.2, -10.05, 0, 3.2, 6.2, false);
    this.addInteriorWindow(g, -35.0, 7.2, 10.05, Math.PI, 3.2, 6.2, false);
    this.addInteriorWindow(g, 35.0, 7.4, -10.05, 0, 3.2, 6.6, false);
    this.addInteriorWindow(g, 35.0, 7.4, 10.05, Math.PI, 3.2, 6.6, false);
    // Tax Commission Office (4 windows: 2 W, 2 S)
    this.addInteriorWindow(g, -26.7, 7.6, 18.4, Math.PI / 2, 3.4, 7.2, false);
    this.addInteriorWindow(g, -26.7, 7.6, 25.0, Math.PI / 2, 3.4, 7.2, false);
    this.addInteriorWindow(g, -23.8, 7.6, 30.9, Math.PI, 3.4, 7.2, false);
    this.addInteriorWindow(g, -18.0, 7.6, 30.9, Math.PI, 3.4, 7.2, false);
    // Sheriff's Office (1 E) & Sheriff's South Room (2 S, 1 E)
    this.addInteriorWindow(g, 26.7, 7.6, 18.4, -Math.PI / 2, 3.4, 7.2, false);
    this.addInteriorWindow(g, 26.7, 7.4, 27.8, -Math.PI / 2, 3.0, 6.4, false);
    this.addInteriorWindow(g, 18.0, 7.6, 30.9, Math.PI, 3.4, 7.2, false);
    this.addInteriorWindow(g, 23.8, 7.6, 30.9, Math.PI, 3.4, 7.2, false);

    // ---- 1st Floor Furnishings ----
    // County Clerk's Office: public counter + desks + steel shelf
    this.addBox(g, m.walnut, 1.8, 3.5, 11.0, -13.0, 1.75, -21.0);
    this.addBox(g, m.oakDesk, 2.2, 0.22, 11.4, -13.0, 3.58, -21.0);
    this.addBox(g, m.bookRed, 1.3, 0.25, 1.8, -13.0, 3.8, -19.0);
    this.addBox(g, m.bookTan, 1.2, 0.25, 1.6, -13.0, 3.8, -22.5);
    this.addDesk(g, -21.5, 0, -24.5, Math.PI / 2);
    this.addChair(g, -23.4, 0, -24.5, Math.PI / 2);
    this.addDesk(g, -21.5, 0, -17.0, Math.PI / 2);
    this.addChair(g, -23.4, 0, -17.0, Math.PI / 2);

    // Circuit Clerk's Office: Court Docket counter + desks
    this.addBox(g, m.walnut, 1.8, 3.5, 11.0, 13.0, 1.75, -21.0);
    this.addBox(g, m.oakDesk, 2.2, 0.22, 11.4, 13.0, 3.58, -21.0);
    this.addBox(g, m.bookBlue, 1.3, 0.28, 1.8, 13.0, 3.8, -20.0);
    this.addDesk(g, 21.5, 0, -24.5, -Math.PI / 2);
    this.addChair(g, 23.4, 0, -24.5, -Math.PI / 2);
    this.addDesk(g, 21.5, 0, -17.0, -Math.PI / 2);
    this.addChair(g, 23.4, 0, -17.0, -Math.PI / 2);

    // County Clerk's East & West Vaults: olive-green metal cubby shelving & reading tables
    this.addVaultShelf(g, -8.8, 0, 0, 16.0, -Math.PI / 2);
    // Leave the west end of the back wall clear for the family lineages chart.
    this.addVaultShelf(g, -13.6, 0, 9.0, 7.6, Math.PI);
    const lineageChart = buildFamilyLineageChart(m);
    lineageChart.position.set(-21.0, 6.85, 10.1);
    lineageChart.scale.setScalar(0.85);
    lineageChart.rotation.y = Math.PI;
    g.add(lineageChart);
    this.pickables.push(lineageChart);
    for (const stationId of ['photos', 'records'] as const) {
      const station = buildArchivalStation(stationId, m);
      g.add(station);
      this.pickables.push(station);
    }
    this.addBox(g, m.oakDesk, 6.2, 0.24, 3.2, -17.2, 2.6, 0);
    for (const dx of [-2.6, 2.6]) for (const dz of [-1.2, 1.2]) this.addBox(g, m.walnut, 0.22, 2.5, 0.22, -17.2 + dx, 1.25, dz);
    this.addVaultShelf(g, -39.4, 0, 0, 16.0, Math.PI / 2);
    this.addVaultShelf(g, -34.0, 0, -8.8, 8.0, 0);
    this.addVaultShelf(g, -34.0, 0, 8.8, 8.0, Math.PI);

    // Circuit Clerk's South & East Vaults
    this.addVaultShelf(g, 8.8, 0, 0, 16.0, Math.PI / 2);
    this.addVaultShelf(g, 17.2, 0, 9.0, 14.0, Math.PI);
    this.addBox(g, m.oakDesk, 6.2, 0.24, 3.2, 17.2, 2.6, 0);
    for (const dx of [-2.6, 2.6]) for (const dz of [-1.2, 1.2]) this.addBox(g, m.walnut, 0.22, 2.5, 0.22, 17.2 + dx, 1.25, dz);
    this.addVaultShelf(g, 39.4, 0, 0, 16.0, -Math.PI / 2);
    this.addVaultShelf(g, 34.0, 0, -8.8, 8.0, 0);
    this.addVaultShelf(g, 34.0, 0, 8.8, 8.0, Math.PI);

    // Tax Commission Office (Co. Clerk's Workroom): long tax-roll table & desks
    this.addBox(g, m.oakDesk, 9.5, 0.24, 3.8, -17.5, 2.6, 21.0);
    for (const dx of [-4.2, 4.2]) for (const dz of [-1.5, 1.5]) this.addBox(g, m.walnut, 0.24, 2.5, 0.24, -17.5 + dx, 1.25, 21.0 + dz);
    this.addChair(g, -19.5, 0, 18.2, 0);
    this.addChair(g, -15.5, 0, 18.2, 0);
    this.addChair(g, -17.5, 0, 23.8, Math.PI);
    this.addVaultShelf(g, -17.5, 0, 12.2, 12.0, 0);

    // Sheriff's Office (Sheriff Henry Dorris, 1925): desk, wanted board, file cabinet
    this.addDesk(g, 19.5, 0, 18.0, -Math.PI / 2);
    this.addChair(g, 21.8, 0, 18.0, -Math.PI / 2);
    this.addChair(g, 15.6, 0, 18.0, Math.PI / 2);
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 3.4),
      new THREE.MeshStandardMaterial({ map: wantedBoardTexture(), roughness: 0.72 }),
    );
    board.position.set(17.5, 6.2, 11.2);
    g.add(board);
    // Sheriff's South Room: table, chair, shelving
    this.addDesk(g, 21.0, 0, 28.0, Math.PI);
    this.addChair(g, 21.0, 0, 26.2, 0);

    // West & East Wash Rooms: 1925 indoor plumbing, porcelain fixtures and oak stalls
    for (const side of [-1, 1] as const) {
      g.add(buildCourthouseWashrooms(side));
      this.addHangingGlobe(g, side * 10.8, H, -37.5, 2.6, false);
    }

    // ---- 1st Floor 1925 Period Decor (Hallway, Offices & Vaults) ----
    // Central Hallway: 1925 Courthouse Directory Board + waiting benches + brass umbrella stands
    this.addFramedWallArt(g, directoryBoardTexture(), 3.6, 4.5, -6.72, 6.8, 28.0, Math.PI / 2);
    this.addHallBench(g, -5.6, 0, -4.0, Math.PI / 2);
    this.addHallBench(g, 5.6, 0, -4.0, -Math.PI / 2);
    this.addHallBench(g, -5.6, 0, 5.0, Math.PI / 2);
    this.addHallBench(g, 5.6, 0, 5.0, -Math.PI / 2);
    // Brass spittoons / umbrella stands near benches
    for (const sx of [-5.8, 5.8]) {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.65, 10), m.brass);
      stand.position.set(sx, 0.325, 9.6);
      g.add(stand);
    }

    // County Clerk's Office decor (desk y=2.66, counter y=3.69)
    this.addOpenLedger(g, -13.0, 3.69, -20.8, Math.PI / 2);
    this.addBankersLamp(g, -13.0, 3.69, -16.8);
    this.addTypewriter(g, -21.5, 2.66, -24.0, Math.PI / 2);
    this.addBankersLamp(g, -21.5, 2.66, -25.8);
    this.addOpenLedger(g, -21.5, 2.66, -17.0, Math.PI / 2);
    this.addBankersLamp(g, -21.5, 2.66, -15.4);
    this.addFilingCabinet(g, -10.0, 0, -29.6, 0);
    this.addFilingCabinet(g, -12.0, 0, -29.6, 0);
    // Oak index-card cabinet stacked on the filing cabinets, wire in/out trays on the counter
    this.addIndexCardCabinet(g, -11.0, 4.68, -29.6, 0);
    this.addWireTrays(g, -13.0, 3.69, -24.6, Math.PI / 2);
    this.addCoatRack(g, -8.2, 0, -13.4);
    // The decorative coat rack must not intercept clicks on the maps archive.
    g.children[g.children.length - 1].traverse((o) => { o.raycast = () => undefined; });
    this.addWastebasket(g, -22.2, 0, -21.5);
    this.addWallClock(g, -7.68, 8.6, -14.5, -Math.PI / 2);
    const mapsArchive = this.addFramedWallArt(g, countyMapTexture('FRANKLIN COUNTY, ILL. · 1925'), 4.6, 3.4, MAPS_ARCHIVE_POSITION.x, MAPS_ARCHIVE_POSITION.y, MAPS_ARCHIVE_POSITION.z, Math.PI);
    attachMapsArchive(mapsArchive, 4.6, 3.4, this.mats);
    this.pickables.push(mapsArchive);

    // Circuit Clerk's Office decor
    this.addOpenLedger(g, 13.0, 3.69, -21.4, -Math.PI / 2);
    this.addBankersLamp(g, 13.0, 3.69, -17.0);
    this.addTypewriter(g, 21.5, 2.66, -24.2, -Math.PI / 2);
    this.addBankersLamp(g, 21.5, 2.66, -25.8);
    this.addLawBookStack(g, 21.5, 2.66, -17.6, 4);
    this.addBankersLamp(g, 21.5, 2.66, -15.8);
    this.addFilingCabinet(g, 10.0, 0, -29.6, 0);
    this.addFilingCabinet(g, 12.0, 0, -29.6, 0);
    this.addIndexCardCabinet(g, 11.0, 4.68, -29.6, 0);
    this.addWireTrays(g, 13.0, 3.69, -24.8, -Math.PI / 2);
    this.addCoatRack(g, 9.2, 0, -12.2);
    this.addWastebasket(g, 22.2, 0, -21.5);
    this.addWallClock(g, 7.68, 8.6, -14.5, Math.PI / 2);
    this.addFramedWallArt(g, countyMapTexture('SECOND JUDICIAL CIRCUIT · 1925'), 4.6, 3.4, 23.3, 6.8, -11.18, Math.PI);

    // Tax Commission Office decor
    this.addOpenLedger(g, -18.8, 2.72, 21.0, 0);
    this.addOpenLedger(g, -15.8, 2.72, 21.0, Math.PI);
    this.addBankersLamp(g, -17.5, 2.72, 19.6);
    this.addTypewriter(g, -13.8, 2.72, 21.0, -Math.PI / 2);
    this.addFilingCabinet(g, -10.0, 0, 29.6, Math.PI);
    this.addWastebasket(g, -12.6, 0, 22.8);

    // Sheriff's Office decor (Sheriff Henry Dorris, 1925)
    this.addOpenLedger(g, 19.5, 2.66, 17.6, -Math.PI / 2);
    this.addBankersLamp(g, 19.5, 2.66, 19.6);
    this.addTypewriter(g, 21.0, 2.66, 28.0, Math.PI);
    this.addFilingCabinet(g, 24.8, 0, 12.6, 0);
    this.addCoatRack(g, 9.2, 0, 12.2);
    this.addWastebasket(g, 20.6, 0, 20.8);
    this.addWallClock(g, 7.68, 8.6, 13.0, Math.PI / 2);
    this.addFramedWallArt(g, countyMapTexture('FRANKLIN COUNTY PATROL MAP'), 4.2, 3.1, 22.0, 6.6, 24.42, Math.PI);

    // Vaults: steel deed boxes & stacked leather county deed volumes on reading tables
    this.addSteelDeedBoxes(g, -18.6, 2.72, -0.4);
    this.addLawBookStack(g, -15.2, 2.72, 0.5, 4);
    this.addSteelDeedBoxes(g, 15.8, 2.72, -0.4);
    this.addLawBookStack(g, 19.2, 2.72, 0.5, 4);

    // ---- 1st Floor Hanging Lights ----
    for (const hz of [-36, -18, 0, 18, 36]) {
      this.addHangingGlobe(g, 0, H, hz, 3.0, hz === -18 || hz === 18 || hz === 36, 22, 44);
    }
    this.addHangingGlobe(g, -17.2, H, -21, 3.0, true, 18, 34);
    this.addHangingGlobe(g, 17.2, H, -21, 3.0, true, 18, 34);
    this.addHangingGlobe(g, -17.2, H, 21, 3.0, true, 18, 34);
    this.addHangingGlobe(g, 17.2, H, 18, 3.0, true, 18, 34);
    this.addHangingGlobe(g, -17.2, VH, 0, 2.2, true, 14, 30);
    this.addHangingGlobe(g, 17.2, VH, 0, 2.2, true, 14, 30);
    this.addHangingGlobe(g, -34.0, VH, 0, 2.2, false);
    this.addHangingGlobe(g, 34.0, H, 0, 2.6, false);

    this.scene.add(g);
  }

  /**
   * Builds the twin sweeping curved walnut spiral staircases flanking the South entrance vestibule
   * (1941 WPA plans pp. 88 & 89), both fully walkable from Floor 1 (y=0) to Floor 2 (y=14).
   */
  private buildTwinSpiralStairs(): void {
    const g = new THREE.Group();
    const m = this.mats;
    const STEPS = 24;
    const stepH = (STAIR_FLOOR2_Y - STAIR_FLOOR1_Y) / STEPS;
    const rMid = (STAIR_R_INNER + STAIR_R_OUTER) / 2;
    const treadLen = STAIR_R_OUTER - STAIR_R_INNER;

    const buildOne = (cx: number, isWest: boolean) => {
      // Central dark walnut well column with turned cap at 2nd-floor guardrail height
      const colH = STAIR_FLOOR2_Y + 3.15;
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(STAIR_R_INNER - 0.1, STAIR_R_INNER, colH, 18),
        m.darkWalnut,
      );
      col.position.set(cx, colH / 2, STAIR_CZ);
      g.add(col);
      const colCap = new THREE.Mesh(
        new THREE.CylinderGeometry(STAIR_R_INNER + 0.06, STAIR_R_INNER + 0.06, 0.22, 18),
        m.darkWalnut,
      );
      colCap.position.set(cx, colH + 0.11, STAIR_CZ);
      g.add(colCap);

      const railPts: THREE.Vector3[] = [];
      const outerRailPts: THREE.Vector3[] = [];

      for (let i = 0; i < STEPS; i++) {
        const t = (i + 0.5) / STEPS;
        const ang = isWest
          ? -0.15 * Math.PI - t * STAIR_SWEEP
          : -0.85 * Math.PI + t * STAIR_SWEEP;
        const y = STAIR_FLOOR1_Y + (i + 1) * stepH;

        const tread = new THREE.Mesh(new THREE.BoxGeometry(treadLen, 0.22, 1.18), m.walnut);
        tread.position.set(cx + Math.cos(ang) * rMid, y - 0.11, STAIR_CZ + Math.sin(ang) * rMid);
        tread.rotation.y = -ang;
        g.add(tread);

        // Riser beneath each tread
        const riser = new THREE.Mesh(new THREE.BoxGeometry(treadLen, stepH, 0.12), m.darkWalnut);
        riser.position.set(
          cx + Math.cos(ang) * rMid,
          y - stepH / 2,
          STAIR_CZ + Math.sin(ang) * rMid,
        );
        riser.rotation.y = -ang;
        g.add(riser);

        // Turned inner & outer balusters
        const bx = cx + Math.cos(ang) * (STAIR_R_INNER + 0.14);
        const bz = STAIR_CZ + Math.sin(ang) * (STAIR_R_INNER + 0.14);
        const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.0, 6), m.darkWalnut);
        bal.position.set(bx, y + 1.5, bz);
        g.add(bal);
        railPts.push(new THREE.Vector3(bx, y + 3.02, bz));

        const ox = cx + Math.cos(ang) * (STAIR_R_OUTER - 0.14);
        const oz = STAIR_CZ + Math.sin(ang) * (STAIR_R_OUTER - 0.14);
        if (i % 2 === 0 || i === STEPS - 1) {
          const obal = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.0, 6), m.darkWalnut);
          obal.position.set(ox, y + 1.5, oz);
          g.add(obal);
        }
        outerRailPts.push(new THREE.Vector3(ox, y + 3.02, oz));
      }

      // Smooth curved walnut handrails (strictly contained inside the open well, zero floor clipping)
      for (const pts of [railPts, outerRailPts]) {
        const curve = new THREE.CatmullRomCurve3(pts);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.11, 8, false), m.darkWalnut);
        g.add(tube);
      }

    };

    buildOne(STAIR_W_CX, true);
    buildOne(STAIR_E_CX, false);

    // Direction plaque over South vestibule arch
    const signMat = new THREE.MeshStandardMaterial({
      map: plaqueTexture('STAIRS TO 2ND FLOOR COURT ROOM'),
      roughness: 0.45,
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 1.1), signMat);
    sign.position.set(0, 11.4, 31.8);
    sign.rotation.y = Math.PI;
    g.add(sign);

    this.scene.add(g);
  }

  private buildSecondFloor(): void {
    const g = new THREE.Group();
    const m = this.mats;
    const Y0 = 14.0;
    const HC = 16.0; // Grand Court Room ceiling height (14 ft+ per WPA)
    const HW = 14.0; // Wing rooms ceiling height (14 ft per WPA p. 85)

    // ---- 2nd Floor Floors (strictly non-overlapping in XZ) ----
    // Grand Court Room main core (x: -27.2..27.2, z: -31.4..31.4)
    this.addBox(g, m.oakFloor, 54.4, 0.25, 62.8, 0, Y0 - 0.125, 0);
    // South Landing center bridge (x: -5.4..5.4, z: 31.4..40.2) + south walkway behind stairwells (x: -13.8..13.8, z: 40.2..45.0)
    this.addBox(g, m.oakFloor, 10.8, 0.25, 8.8, 0, Y0 - 0.125, 35.8);
    this.addBox(g, m.oakFloor, 27.6, 0.25, 4.8, 0, Y0 - 0.125, 42.6);
    // Solid oak landing aprons closing the chasm between each spiral's top tread and the south walkway.
    // South edge of the stairwell opening moves north from z=40.2 to z=39.56, right at the top tread's outer edge
    // (top tread reaches z≈39.7, and its top is flush at y=14). Top is 0.008 below the floor top to avoid coplanar overlap
    // with the top tread, visually flush. Underside y=13.75 stays above step 22 (top 13.42) and clear of climbers' heads
    // (walking line of the upper steps is z≈38.0..38.4).
    for (const side of [-1, 1]) {
      this.addBox(g, m.oakFloor, 8.0, 0.242, 0.66, side * 9.4, Y0 - 0.129, 39.89);
    }
    // Bridge-side top landing extensions: the spiral's open quarter (between its top tread at the
    // south throat and its lowest tread on the bridge side) left a wide empty void beside the
    // center-bridge guardrail. A flush oak landing fills that quarter from the top tread out to the
    // bridge-side railing, so the widened stair meets the 2nd-floor guardrail with no dead gap.
    // Top matches the apron (0.008 below the deck top, visually flush). Underside y = 13.75 clears
    // the lowest treads on this side (steps 0–2, tops <= 1.75) and anyone walking beneath.
    for (const side of [-1, 1]) {
      this.addBox(g, m.oakFloor, 3.31, 0.242, 3.51, side * 7.195, Y0 - 0.129, 37.805);
    }
    // North Jurors' Room + Wash rm (x: -14.5..14.5, z: -45.0..-31.4)
    this.addBox(g, m.oakFloor, 29.0, 0.25, 13.6, 0, Y0 - 0.125, -38.2);
    // West Jurors' Room & Judges' Room (x: ±27.2..±41.0, z: -10.8..10.8)
    this.addBox(g, m.oakFloor, 13.8, 0.25, 21.6, -34.1, Y0 - 0.125, 0);
    this.addBox(g, m.oakFloor, 13.8, 0.25, 21.6, 34.1, Y0 - 0.125, 0);

    // ---- 2nd Floor Ceilings (strictly non-overlapping in XZ) ----
    this.addBox(g, m.ceiling, 54.4, 0.4, 62.8, 0, Y0 + HC, 0);
    this.addBox(g, m.ceiling, 27.6, 0.4, 13.6, 0, Y0 + HW, 38.2);
    this.addBox(g, m.ceiling, 29.0, 0.4, 13.6, 0, Y0 + HW, -38.2);
    this.addBox(g, m.ceiling, 13.8, 0.4, 21.6, -34.1, Y0 + HW, 0);
    this.addBox(g, m.ceiling, 13.8, 0.4, 21.6, 34.1, Y0 + HW, 0);

    // Decorative coffered ceiling beams across Court Room (inset inside walls)
    for (const bz of [-20, -6, 8, 22]) {
      this.addBox(g, m.walnut, 53.2, 0.65, 0.7, 0, Y0 + HC - 0.52, bz);
    }

    // ---- 2nd Floor Perimeter & Wing Partition Walls (flush corners, zero vertical gaps, zero coplanar overlap) ----
    // South Landing exterior walls (z = 45, x = ±13.8)
    this.addPartitionX(g, -13.8, 13.8, 45.0, Y0, HW, 0.8);
    this.addPartitionZ(g, 31.8, 44.6, -13.8, Y0, HW, 0.8);
    this.addPartitionZ(g, 31.8, 44.6, 13.8, Y0, HW, 0.8);

    // Court Room South Wall (z = 31.4) with grand double doorway from South Landing
    this.addPartitionX(g, -27.2, 27.2, 31.4, Y0, HC, 0.8, {
      cx: 0,
      w: 8.4,
      h: 10.4,
      plaque: 'CIRCUIT COURT ROOM',
      plaqueSide: 1,
    });

    // Court Room North Wall (z = -31.4) with doorway to North Jurors' Room (at x = +4.5 per WPA p. 89)
    this.addPartitionX(g, -27.2, 27.2, -31.4, Y0, HC, 0.8, {
      cx: 4.5,
      w: 5.0,
      h: 9.2,
      plaque: "NORTH JURORS' ROOM",
      plaqueSide: 1,
    });

    // Court Room West Wall (x = -27.2, flush with z = ±31.0)
    this.addPartitionZ(g, -31.0, 31.0, -27.2, Y0, HC, 0.8, {
      cz: -4.0,
      w: 5.0,
      h: 9.2,
      plaque: "WEST JURORS' ROOM",
      plaqueSide: 1,
    });

    // Court Room East Wall (x = +27.2, flush with z = ±31.0)
    this.addPartitionZ(g, -31.0, 31.0, 27.2, Y0, HC, 0.8, {
      cz: -4.0,
      w: 5.0,
      h: 9.2,
      plaque: "JUDGES' ROOM",
      plaqueSide: -1,
    });

    // North Jurors' Room outer walls + Wash rm partition (WPA p. 89, flush corners)
    this.addPartitionX(g, -14.5, 14.5, -45.0, Y0, HW, 0.8);
    this.addPartitionZ(g, -44.6, -31.8, -14.5, Y0, HW, 0.8);
    this.addPartitionZ(g, -44.6, -31.8, 14.5, Y0, HW, 0.8);
    this.addPartitionZ(g, -44.6, -37.45, -8.5, Y0, HW, 0.5);
    this.addPartitionX(g, -14.1, -8.25, -37.2, Y0, HW, 0.5, { cx: -11.4, w: 3.4, h: 8.2 });

    // West Jurors' Room outer walls (flush with Court Room wall x = -27.6)
    this.addPartitionX(g, -41.0, -27.6, -10.8, Y0, HW, 0.8);
    this.addPartitionX(g, -41.0, -27.6, 10.8, Y0, HW, 0.8);
    this.addPartitionZ(g, -10.4, 10.4, -41.0, Y0, HW, 0.8);

    // Judges' Room outer walls (flush with Court Room wall x = +27.6)
    this.addPartitionX(g, 27.6, 41.0, -10.8, Y0, HW, 0.8);
    this.addPartitionX(g, 27.6, 41.0, 10.8, Y0, HW, 0.8);
    this.addPartitionZ(g, -10.4, 10.4, 41.0, Y0, HW, 0.8);

    // Dark-walnut stairwell fascia aprons (cap raw floor/ceiling slab edges) + 2nd-floor safety guardrails
    for (const side of [-1, 1]) {
      // Stairwell opening spans x = ±5.4..±13.4, z = 31.8..40.2
      // Fascia apron (y = 13.34..14.02) capping the slab edges around the open well
      this.addBox(g, m.darkWalnut, 0.24, 0.68, 8.6, side * 5.42, Y0 - 0.32, 36.0);
      // South fascia moved to the new opening edge (z = 39.56), capping the apron/slab edge above the well
      this.addBox(g, m.darkWalnut, 8.2, 0.68, 0.22, side * 9.4, Y0 - 0.32, 39.47);
      this.addBox(g, m.darkWalnut, 8.2, 0.68, 0.24, side * 9.4, Y0 - 0.32, 31.84);
      this.addBox(g, m.darkWalnut, 0.24, 0.68, 8.4, side * 13.36, Y0 - 0.32, 36.0);

      // Inner guardrail along center bridge (x = ±5.42, z = 31.9..40.22)
      this.addBox(g, m.darkWalnut, 0.28, 0.22, 8.4, side * 5.42, Y0 + 3.12, 36.05);
      this.addBox(g, m.darkWalnut, 0.26, 0.16, 8.4, side * 5.42, Y0 + 0.08, 36.05);
      for (let bz = 32.4; bz <= 39.3; bz += 0.92) {
        this.addBox(g, m.walnut, 0.13, 3.0, 0.13, side * 5.42, Y0 + 1.56, bz);
      }
      // Corner newel post at (side*5.42, 39.62)
      this.addBox(g, m.darkWalnut, 0.42, 3.45, 0.42, side * 5.42, Y0 + 1.725, 39.62);

      // South-edge guardrail from center bridge (x = ±5.42) to stair landing throat (x = ±7.65)
      const sLen1 = 2.23;
      this.addBox(g, m.darkWalnut, sLen1, 0.22, 0.26, side * 6.535, Y0 + 3.12, 39.62);
      this.addBox(g, m.darkWalnut, sLen1, 0.16, 0.24, side * 6.535, Y0 + 0.08, 39.62);
      for (let bx = 6.0; bx <= 7.2; bx += 0.6) {
        this.addBox(g, m.walnut, 0.13, 3.0, 0.13, side * bx, Y0 + 1.56, 39.62);
      }
      // Inner landing throat newel post (x = ±7.65, z = 39.62)
      this.addBox(g, m.darkWalnut, 0.4, 3.45, 0.4, side * 7.65, Y0 + 1.725, 39.62);

      // South-edge guardrail from outer stair throat (x = ±11.15) to outer wall (x = ±13.35)
      const sLen2 = 2.2;
      this.addBox(g, m.darkWalnut, sLen2, 0.22, 0.26, side * 12.25, Y0 + 3.12, 39.62);
      this.addBox(g, m.darkWalnut, sLen2, 0.16, 0.24, side * 12.25, Y0 + 0.08, 39.62);
      for (let bx = 11.75; bx <= 12.95; bx += 0.6) {
        this.addBox(g, m.walnut, 0.13, 3.0, 0.13, side * bx, Y0 + 1.56, 39.62);
      }
      // Outer landing throat newel post (x = ±11.15, z = 39.62)
      this.addBox(g, m.darkWalnut, 0.4, 3.45, 0.4, side * 11.15, Y0 + 1.725, 39.62);
    }

    // ---- 2nd Floor Tall Arched Windows (exact WPA counts, sills cleanly above 3.6 ft wainscoting) ----
    // South Landing (2 South, 1 W, 1 E)
    this.addInteriorWindow(g, -3.9, Y0 + 8.6, 44.5, Math.PI, 4.0, 9.2, true);
    this.addInteriorWindow(g, 3.9, Y0 + 8.6, 44.5, Math.PI, 4.0, 9.2, true);
    this.addInteriorWindow(g, -13.3, Y0 + 8.5, 39.0, Math.PI / 2, 3.4, 9.0, true);
    this.addInteriorWindow(g, 13.3, Y0 + 8.5, 39.0, -Math.PI / 2, 3.4, 9.0, true);

    // Court Room Perimeter Windows (4 N, 4 S, 4 W, 4 E)
    for (const wx of [-23.8, -18.2, 18.2, 23.8]) {
      this.addInteriorWindow(g, wx, Y0 + 9.4, -30.9, 0, 3.5, 10.4, true);
      this.addInteriorWindow(g, wx, Y0 + 9.4, 30.9, Math.PI, 3.5, 10.4, true);
    }
    for (const wz of [-25.0, -18.4, 18.4, 25.0]) {
      this.addInteriorWindow(g, -26.7, Y0 + 9.4, wz, Math.PI / 2, 3.5, 10.4, true);
      this.addInteriorWindow(g, 26.7, Y0 + 9.4, wz, -Math.PI / 2, 3.5, 10.4, true);
    }

    // North Jurors' Room (2 N, 1 E) + Wash rm (1 W)
    this.addInteriorWindow(g, -3.9, Y0 + 8.5, -44.5, 0, 3.8, 9.0, true);
    this.addInteriorWindow(g, 3.9, Y0 + 8.5, -44.5, 0, 3.8, 9.0, true);
    this.addInteriorWindow(g, 14.0, Y0 + 8.5, -39.0, -Math.PI / 2, 3.4, 9.0, true);
    this.addInteriorWindow(g, -14.0, Y0 + 8.5, -39.0, Math.PI / 2, 3.4, 9.0, true);

    // West Jurors' Room (4 windows: 2 W, 1 N, 1 S)
    this.addInteriorWindow(g, -40.5, Y0 + 8.5, -4.2, Math.PI / 2, 3.8, 9.0, true);
    this.addInteriorWindow(g, -40.5, Y0 + 8.5, 4.2, Math.PI / 2, 3.8, 9.0, true);
    this.addInteriorWindow(g, -35.0, Y0 + 8.5, -10.3, 0, 3.4, 9.0, true);
    this.addInteriorWindow(g, -35.0, Y0 + 8.5, 10.3, Math.PI, 3.4, 9.0, true);

    // Judges' Room (4 windows: 2 E, 1 N, 1 S)
    this.addInteriorWindow(g, 40.5, Y0 + 8.5, -4.2, -Math.PI / 2, 3.8, 9.0, true);
    this.addInteriorWindow(g, 40.5, Y0 + 8.5, 4.2, -Math.PI / 2, 3.8, 9.0, true);
    this.addInteriorWindow(g, 35.0, Y0 + 8.5, -10.3, 0, 3.4, 9.0, true);
    this.addInteriorWindow(g, 35.0, Y0 + 8.5, 10.3, Math.PI, 3.4, 9.0, true);

    // ---- Grand Court Room Furnishings ----
    // Elevated Judge's Dais & Bench (North-Center, facing South +Z; leaves x=+4.5 path to N. Jurors' Rm clear)
    const daisH = 1.6;
    const benchY = Y0 + daisH;
    this.addBox(g, m.darkWalnut, 14.0, daisH, 7.6, -4.2, Y0 + daisH / 2, -23.4);
    // Steps up onto dais on east & west sides
    for (const sx of [-11.8, 3.4]) {
      this.addBox(g, m.walnut, 1.2, daisH * 0.5, 4.0, sx, Y0 + daisH * 0.25, -23.4);
    }
    // Judge's paneled mahogany/walnut bench
    this.addBox(g, m.walnut, 10.6, 3.8, 2.6, -4.2, benchY + 1.9, -20.8);
    this.addBox(g, m.darkWalnut, 11.2, 0.28, 3.1, -4.2, benchY + 3.9, -20.8);
    this.addBox(g, m.bookRed, 1.2, 0.3, 0.9, -6.8, benchY + 4.2, -20.8);
    this.addBox(g, m.bookTan, 1.1, 0.26, 0.85, -1.6, benchY + 4.18, -20.8);
    // High-backed leather Judge's chair
    this.addBox(g, m.leather, 2.4, 0.4, 2.2, -4.2, benchY + 1.7, -24.2);
    this.addBox(g, m.leather, 2.3, 3.2, 0.38, -4.2, benchY + 3.3, -25.1);
    this.addBox(g, m.darkWalnut, 0.45, 1.6, 0.45, -4.2, benchY + 0.8, -24.2);

    // Framed Circuit Court plaque on North wall behind Judge's Bench
    const courtPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(11.0, 1.65),
      new THREE.MeshStandardMaterial({
        map: plaqueTexture('CIRCUIT COURT · FRANKLIN COUNTY, ILLINOIS'),
        roughness: 0.48,
      }),
    );
    courtPlaque.position.set(-4.2, Y0 + 13.0, -30.85);
    g.add(courtPlaque);

    // Relaxed / Draped 48-Star Indoor U.S. Flag on brass-eagle stand beside Judge's Bench
    const fx = -10.2;
    const fz = -25.8;
    const flagBase = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.88, 0.35, 12), m.brass);
    flagBase.position.set(fx, benchY + 0.18, fz);
    g.add(flagBase);
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 10.4, 10), m.walnut);
    flagPole.position.set(fx, benchY + 5.35, fz);
    g.add(flagPole);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), m.brass);
    finial.position.set(fx, benchY + 10.7, fz);
    g.add(finial);
    const drapeW = 4.4;
    const drapeH = 3.0;
    const drapeGeo = new THREE.PlaneGeometry(drapeW, drapeH, 28, 14);
    drapeGeo.translate(drapeW / 2, 0, 0);
    {
      const pos = drapeGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const u = Math.max(0, x / drapeW);
        const v = y / drapeH + 0.5;
        const sag = 3.6 * Math.pow(u, 1.2) + 0.7 * u * (1 - v);
        const fold =
          Math.sin(u * Math.PI * 5.0) * (0.1 + 0.2 * u) * (1.15 - 0.35 * v) +
          Math.sin(u * Math.PI * 9.0 + 0.7) * 0.035 * u;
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
    flagMesh.position.set(fx + 0.12, benchY + 10.1 - drapeH / 2, fz);
    flagMesh.rotation.y = -0.22;
    g.add(flagMesh);

    // Witness Box (east of Judge's Bench)
    this.addBox(g, m.walnut, 3.8, 3.2, 3.8, 7.6, Y0 + 1.6, -20.5);
    this.addBox(g, m.darkWalnut, 4.1, 0.24, 4.1, 7.6, Y0 + 3.25, -20.5);
    this.addChair(g, 7.6, Y0, -21.0, 0);

    // Jury Box (West side, 2 tiered rows of 6 oak chairs = 12 jurors)
    this.addBox(g, m.walnut, 6.2, 0.6, 14.4, -20.2, Y0 + 0.3, -10.8);
    this.addBox(g, m.walnut, 3.1, 0.6, 14.4, -21.8, Y0 + 0.9, -10.8);
    this.addBox(g, m.darkWalnut, 0.3, 3.1, 14.6, -17.0, Y0 + 1.55, -10.8);
    for (let j = 0; j < 6; j++) {
      const jz = -16.6 + j * 2.32;
      this.addChair(g, -18.8, Y0 + 0.6, jz, Math.PI / 2);
      this.addChair(g, -21.8, Y0 + 1.2, jz, Math.PI / 2);
    }

    // Counsel Tables (Prosecution & Defense)
    for (const cx of [-6.8, 6.8]) {
      this.addBox(g, m.oakDesk, 8.2, 0.24, 3.6, cx, Y0 + 2.6, -10.5);
      this.addBox(g, m.blotter, 5.4, 0.04, 2.2, cx, Y0 + 2.74, -10.5);
      for (const dx of [-3.6, 3.6]) for (const dz of [-1.4, 1.4]) this.addBox(g, m.walnut, 0.24, 2.5, 0.24, cx + dx, Y0 + 1.25, -10.5 + dz);
      this.addChair(g, cx - 2.0, Y0, -8.0, Math.PI);
      this.addChair(g, cx + 2.0, Y0, -8.0, Math.PI);
    }

    // Walnut Bar Railing dividing Well of the Court from Spectator Gallery (z = -2.2)
    for (const [x0, x1] of [[-26.5, -3.4], [3.4, 26.5]] as const) {
      const w = x1 - x0;
      this.addBox(g, m.darkWalnut, w, 0.26, 0.32, (x0 + x1) / 2, Y0 + 3.2, -2.2);
      this.addBox(g, m.walnut, w, 0.3, 0.3, (x0 + x1) / 2, Y0 + 0.35, -2.2);
      const posts = Math.floor(w / 1.4);
      for (let i = 0; i <= posts; i++) {
        this.addBox(g, m.walnut, 0.14, 2.8, 0.14, x0 + (i * w) / posts, Y0 + 1.75, -2.2);
      }
    }
    this.addBox(g, m.darkWalnut, 0.45, 3.6, 0.45, -3.4, Y0 + 1.8, -2.2);
    this.addBox(g, m.darkWalnut, 0.45, 3.6, 0.45, 3.4, Y0 + 1.8, -2.2);

    // Spectator Gallery Pews (5 rows on each side of center aisle, facing North toward Judge)
    for (const pz of [3.0, 7.6, 12.2, 16.8, 21.4]) {
      for (const side of [-1, 1]) {
        const px = side * 13.8;
        const pw = 18.8;
        const pew = new THREE.Group();
        pew.position.set(px, Y0, pz);
        this.addBox(pew, m.walnut, pw, 0.22, 1.65, 0, 1.55, 0);
        const back = this.addBox(pew, m.darkWalnut, pw, 1.9, 0.22, 0, 2.5, 0.78);
        back.rotation.x = 0.14;
        for (const ex of [-pw / 2 + 0.18, 0, pw / 2 - 0.18]) {
          this.addBox(pew, m.darkWalnut, 0.3, 3.2, 1.8, ex, 1.6, 0.05);
        }
        g.add(pew);
      }
    }

    // ---- Wing Room Furnishings (2nd Floor) ----
    // North Jurors' Room: deliberation table + chairs + shelving
    this.addBox(g, m.oakDesk, 11.0, 0.24, 3.8, 2.2, Y0 + 2.6, -38.5);
    for (const dx of [-4.8, 4.8]) for (const dz of [-1.5, 1.5]) this.addBox(g, m.walnut, 0.24, 2.5, 0.24, 2.2 + dx, Y0 + 1.25, -38.5 + dz);
    for (const cx of [-1.5, 2.2, 5.9]) {
      this.addChair(g, cx, Y0, -35.8, Math.PI);
      this.addChair(g, cx, Y0, -41.2, 0);
    }
    this.addBox(g, m.porcelain, 2.0, 0.55, 1.5, -11.5, Y0 + 2.8, -43.2);

    // West Jurors' Room: deliberation table + chairs
    this.addBox(g, m.oakDesk, 4.2, 0.24, 9.6, -34.2, Y0 + 2.6, 0.5);
    for (const dx of [-1.6, 1.6]) for (const dz of [-4.2, 4.2]) this.addBox(g, m.walnut, 0.24, 2.5, 0.24, -34.2 + dx, Y0 + 1.25, 0.5 + dz);
    for (const cz of [-2.4, 0.5, 3.4]) {
      this.addChair(g, -31.4, Y0, cz, -Math.PI / 2);
      this.addChair(g, -37.0, Y0, cz, Math.PI / 2);
    }

    // Judges' Room (East Wing): Judge's walnut desk, law bookshelves, leather armchair
    this.addDesk(g, 35.0, Y0, 1.5, -Math.PI / 2);
    this.addChair(g, 37.2, Y0, 1.5, -Math.PI / 2);
    this.addChair(g, 31.4, Y0, 0.5, Math.PI / 2);
    this.addChair(g, 31.4, Y0, 3.0, Math.PI / 2);
    this.addVaultShelf(g, 34.0, Y0, -9.2, 9.5, 0);
    this.addVaultShelf(g, 34.0, Y0, 9.2, 9.5, Math.PI);

    // ---- 2nd Floor 1925 Period Courtroom & Wing Decor ----
    // Judge's Bench top (y = benchY + 3.55 = 19.15, bench front z = -20.5): gavel, sound block, blotter, lamp, law books
    this.addGavelAndBlotter(g, -4.2, benchY + 4.04, -20.5);
    this.addBankersLamp(g, -8.2, benchY + 4.04, -20.5);
    this.addLawBookStack(g, -0.4, benchY + 4.04, -20.5, 4);

    // Framed Illinois State Seal & Abraham Lincoln portrait flanking the North Courtroom wall behind the Judge's Bench
    this.addFramedWallArt(g, sealPortraitTexture('seal'), 3.4, 4.2, -10.8, Y0 + 8.2, -30.92, 0);
    this.addFramedWallArt(g, this.lincolnPortraitTexture(), 3.4, 4.2, 11.4, Y0 + 8.2, -30.92, 0);
    this.addWallClock(g, 0, Y0 + 12.6, 30.88, Math.PI);

    // Counsel Tables (y = Y0 + 2.66, x = ±6.8, z = -10.5): open law briefs, inkwells, law book stacks
    this.addOpenLedger(g, -6.8, Y0 + 2.66, -10.5, 0);
    this.addLawBookStack(g, -9.2, Y0 + 2.66, -10.5, 3);
    this.addOpenLedger(g, 6.8, Y0 + 2.66, -10.5, 0);
    this.addLawBookStack(g, 9.2, Y0 + 2.66, -10.5, 3);

    // Court Stenographer's small oak desk & typewriter near Witness Box
    this.addDesk(g, 11.8, Y0, -16.8, -Math.PI / 2);
    this.addTypewriter(g, 11.8, Y0 + 2.66, -16.8, -Math.PI / 2);
    this.addBankersLamp(g, 11.8, Y0 + 2.66, -18.3);
    this.addChair(g, 13.8, Y0, -16.8, -Math.PI / 2);

    // North & West Jurors' Rooms: water pitcher & tumblers on deliberation tables + coat racks
    this.addWaterPitcherSet(g, 2.0, Y0 + 2.72, -38.5);
    this.addOpenLedger(g, -0.5, Y0 + 2.72, -38.5, 0);
    this.addCoatRack(g, 12.4, Y0, -33.2);

    this.addWaterPitcherSet(g, -34.0, Y0 + 2.72, 0);
    this.addOpenLedger(g, -34.0, Y0 + 2.72, 2.4, Math.PI / 2);
    this.addCoatRack(g, -29.2, Y0, 8.8);

    // Judges' Room: green banker's lamp, open volume & law books on desk, coat rack, framed portrait
    this.addBankersLamp(g, 34.5, Y0 + 2.66, -1.6);
    this.addOpenLedger(g, 34.5, Y0 + 2.66, 0.2, -Math.PI / 2);
    this.addLawBookStack(g, 34.5, Y0 + 2.66, 2.2, 4);
    this.addCoatRack(g, 29.2, Y0, 8.8);
    // Moved from the north wall (x=30.4, z=-10.32), where the law bookcase at (34, -9.2) hid it,
    // to the clear east-wall pier between the two east windows (z=-4.2 and +4.2), facing west into the room.
    this.addFramedWallArt(g, this.lincolnPortraitTexture(), 3.0, 3.8, 40.58, Y0 + 7.6, 0, -Math.PI / 2);

    // ---- 2nd Floor Chandeliers & Daylight ----
    for (const cz of [-19, -5, 9, 23]) {
      for (const cx of [-11.5, 11.5]) {
        const lit = cz === -19 || cz === 9;
        this.addHangingGlobe(g, cx, Y0 + HC, cz, 4.8, lit, 26, 56);
      }
    }
    this.addHangingGlobe(g, 0, Y0 + HW, 38.2, 3.2, true, 18, 34);
    this.addHangingGlobe(g, 2.2, Y0 + HW, -38.5, 3.2, true, 16, 32);
    this.addHangingGlobe(g, -34.2, Y0 + HW, 0, 3.2, true, 16, 32);
    this.addHangingGlobe(g, 34.2, Y0 + HW, 0, 3.2, true, 16, 32);

    const sun = new THREE.DirectionalLight(0xffe8c2, 1.15);
    sun.position.set(-36, Y0 + 28, 18);
    sun.target.position.set(4, Y0 + 2, -8);
    g.add(sun);
    g.add(sun.target);

    this.scene.add(g);
  }

  /**
   * Resolves first-person walking movement across the entire 1941 WPA 1st & 2nd floor plans,
   * including smooth continuous elevation on BOTH twin curved walnut spiral staircases.
   */
  resolveMove(
    x: number,
    y: number,
    z: number,
    nx: number,
    nz: number,
  ): { x: number; y: number; z: number } {
    const tryPos = (tx: number, tz: number): { ok: boolean; y: number } => {
      // ---- 1) FIRST FLOOR (y < 4.5) ----
      if (y < 4.5) {
        for (const station of Object.values(ARCHIVAL_STATIONS)) {
          const dx = tx - station.x;
          const dz = tz - station.z;
          const c = Math.cos(station.rotation);
          const s = Math.sin(station.rotation);
          // Inverse of the station's rotation about Y.
          const lx = c * dx - s * dz;
          const lz = s * dx + c * dz;
          if (Math.abs(lx) < 2.05 && Math.abs(lz) < 1.35) return { ok: false, y: 0 };
        }
      }
      if (y < 4.5) {
        // Central N-S Hallway (x: -6.1..6.1, z: -43.5..43.5)
        if (tx >= -6.1 && tx <= 6.1 && tz >= -43.5 && tz <= 43.5) {
          return { ok: true, y: 0 };
        }
        // South vestibule entry throat to West & East spiral stairs (z = 32.5..37.0)
        if (Math.abs(tx) <= 8.4 && tz >= 32.5 && tz <= 37.0) {
          return { ok: true, y: 0 };
        }
        // West & East Wash Rooms + doorways (z: -43.5..-32.2)
        if (tz >= -43.5 && tz <= -32.2 && Math.abs(tx) >= 5.5 && Math.abs(tx) <= 13.4) {
          if (Math.abs(tx) < 8.4 && Math.abs(tz - -37.5) > 1.8) return { ok: false, y: 0 };
          const u = Math.abs(tx) - 7.55;
          // Stall partition, with an open doorway in the center.
          if (Math.abs(tz + 40.55) < 0.30 && (u < 2.05 || u > 4.55)) return { ok: false, y: 0 };
          // Toilet and pedestal sink.
          if (tz < -42.0 && Math.abs(u - 3.30) < 1.05) return { ok: false, y: 0 };
          if (u > 4.45 && Math.abs(tz + 35.75) < 1.35) return { ok: false, y: 0 };
          return { ok: true, y: 0 };
        }
        // County Clerk's Office (West) & Circuit Clerk's Office (East) + doorways (z: -30.2..-11.6)
        if (tz >= -30.2 && tz <= -11.6 && Math.abs(tx) >= 5.5 && Math.abs(tx) <= 25.8) {
          if (Math.abs(tx) < 8.5 && Math.abs(tz - -21.0) > 2.3) return { ok: false, y: 0 };
          // Public counters at x = ±13, z = -26.5..-15.5
          if (Math.abs(Math.abs(tx) - 13.0) < 1.6 && tz > -26.6 && tz < -15.4) return { ok: false, y: 0 };
          return { ok: true, y: 0 };
        }
        // Vault doorway throats (z = -12.2..-9.2, x = ±17.5 ± 2.0)
        if (tz >= -12.2 && tz <= -9.2 && Math.abs(Math.abs(tx) - 17.5) <= 2.1) {
          return { ok: true, y: 0 };
        }
        // Inner Vaults (Co. Clk. East Vault & Cir. Clk. South Vault: |x| = 9.5..26.0, z = -9.6..9.6)
        if (tz >= -9.6 && tz <= 9.6 && Math.abs(tx) >= 9.6 && Math.abs(tx) <= 26.0) {
          // Center vault reading table
          if (Math.abs(Math.abs(tx) - 17.2) < 3.5 && Math.abs(tz) < 2.1) return { ok: false, y: 0 };
          return { ok: true, y: 0 };
        }
        // Archway throats between Inner & Outer Vaults (|x| = 25.5..28.5, |z| <= 2.7)
        if (Math.abs(tz) <= 2.7 && Math.abs(tx) >= 25.5 && Math.abs(tx) <= 28.5) {
          return { ok: true, y: 0 };
        }
        // Outer Vaults (Co. Clk. West Vault & Cir. Clk. East Vault: |x| = 28.0..38.4, z = -7.6..7.6)
        if (tz >= -7.6 && tz <= 7.6 && Math.abs(tx) >= 28.0 && Math.abs(tx) <= 38.4) {
          return { ok: true, y: 0 };
        }
        // Tax Commission Office (West, z: 11.6..30.2)
        if (tz >= 11.6 && tz <= 30.2 && tx <= -5.5 && tx >= -25.8) {
          if (tx > -8.5 && Math.abs(tz - 21.0) > 2.3) return { ok: false, y: 0 };
          // Center tax-roll table
          if (tx > -22.8 && tx < -12.2 && tz > 18.6 && tz < 23.4) return { ok: false, y: 0 };
          return { ok: true, y: 0 };
        }
        // Sheriff's Office (East, z: 11.6..24.0)
        if (tz >= 11.6 && tz <= 24.0 && tx >= 5.5 && tx <= 25.8) {
          if (tx < 8.5 && Math.abs(tz - 18.0) > 2.2) return { ok: false, y: 0 };
          if (tx > 17.5 && tx < 21.5 && tz > 15.0 && tz < 21.0) return { ok: false, y: 0 };
          return { ok: true, y: 0 };
        }
        // Sheriff's South Room doorway & interior (z: 23.6..30.2, x: 8.4..25.8)
        if (tz >= 23.6 && tz <= 30.2 && tx >= 8.4 && tx <= 25.8) {
          if (tz < 25.6 && Math.abs(tx - 15.0) > 1.8) return { ok: false, y: 0 };
          return { ok: true, y: 0 };
        }
      }

      // ---- 2) TWIN SPIRAL STAIRCASES (connect Floor 1 y=0 to Floor 2 y=14) ----
      for (const [cx, isWest] of [[STAIR_W_CX, true], [STAIR_E_CX, false]] as const) {
        const dx = tx - cx;
        const dz = tz - STAIR_CZ;
        const r = Math.hypot(dx, dz);
        if (r >= STAIR_R_INNER + 0.25 && r <= STAIR_R_OUTER - 0.1) {
          const ang = Math.atan2(dz, dx);
          const prog = isWest ? westStairAngleToProgress(ang) : eastStairAngleToProgress(ang);
          if (prog >= -0.08 && prog <= 1.08) {
            const clamped = Math.max(0, Math.min(1, prog));
            const sy = STAIR_FLOOR1_Y + clamped * (STAIR_FLOOR2_Y - STAIR_FLOOR1_Y);
            if (Math.abs(sy - y) < 3.8) {
              return { ok: true, y: sy };
            }
          }
        }
      }

      // ---- 3) SECOND FLOOR (y > 10.2) ----
      if (y > 10.2) {
        // South Landing center bridge + south walkway behind stairwells + top-step landing throat
        if (tz >= 31.0 && tz <= 43.8 && Math.abs(tx) <= 12.6) {
          // Keep out of the two open stairwells (x = ±5.4..±13.4, z = 31.8..40.2), except flush landing throat (x = ±7.8..±11.0, z = 38.6..40.5)
          const onThroat = Math.abs(Math.abs(tx) - 9.4) <= 1.7 && tz >= 38.6 && tz <= 40.5;
          // Bridge-side top landing extension beside each spiral (flush with the deck)
          // ...but not inside the central walnut column (radius ~1.05), which the landing meets.
          const onLandingExt =
            Math.abs(tx) >= 5.3 && Math.abs(tx) <= 8.9 && tz >= 36.0 && tz <= 39.7 &&
            Math.hypot(Math.abs(tx) - 9.25, tz - STAIR_CZ) > 1.15;
          const inWell = Math.abs(tx) > 4.9 && tz < 40.0 && !onThroat && !onLandingExt;
          if (!inWell) return { ok: true, y: 14 };
        }
        // Court Room south double doorway throat
        if (Math.abs(tx) <= 3.6 && tz >= 29.8 && tz <= 32.5) {
          return { ok: true, y: 14 };
        }
        // Grand Court Room interior (x: -26.0..26.0, z: -30.2..30.2)
        if (tx >= -26.0 && tx <= 26.0 && tz >= -30.2 && tz <= 30.2) {
          // Avoid Judge's Bench solid front
          if (tx > -9.8 && tx < 1.4 && tz > -22.5 && tz < -19.0) return { ok: false, y: 14 };
          // Avoid Witness Box
          if (tx > 5.2 && tx < 10.0 && tz > -22.8 && tz < -18.2) return { ok: false, y: 14 };
          // Avoid Jury Box
          if (tx < -16.4 && tz > -18.4 && tz < -3.2) return { ok: false, y: 14 };
          // Avoid Counsel Tables
          if (tz > -12.8 && tz < -8.2 && ((tx > -11.4 && tx < -2.2) || (tx > 2.2 && tx < 11.4))) {
            return { ok: false, y: 14 };
          }
          // Bar rail at z = -2.2 (open gate x = -3.0..3.0)
          if (Math.abs(tz - -2.2) < 0.7 && Math.abs(tx) > 3.0) return { ok: false, y: 14 };
          // Step up onto Judge's Dais if walking behind bench
          const onDais = tx > -11.2 && tx < 2.8 && tz > -27.2 && tz < -22.2;
          return { ok: true, y: onDais ? 15.6 : 14.0 };
        }
        // North Jurors' Room doorway & interior (z: -43.8..-30.0)
        if (tz >= -43.8 && tz <= -30.0 && tx >= -13.5 && tx <= 13.5) {
          if (tz > -32.2 && Math.abs(tx - 4.5) > 2.0) return { ok: false, y: 14 };
          // Wash rm partition at x = -8.5, z = -44..-37.2
          if (tx < -8.0 && tz < -36.8 && Math.abs(tx - -8.5) < 0.7) return { ok: false, y: 14 };
          // Deliberation table
          if (tx > -3.6 && tx < 8.0 && tz > -40.8 && tz < -36.2) return { ok: false, y: 14 };
          return { ok: true, y: 14 };
        }
        // West Jurors' Room & Judges' Room doorways & interiors (|x| = 25.6..39.6, z = -9.8..9.8)
        if (tz >= -9.8 && tz <= 9.8 && Math.abs(tx) >= 25.6 && Math.abs(tx) <= 39.6) {
          if (Math.abs(tx) < 28.4 && Math.abs(tz - -4.0) > 2.0) return { ok: false, y: 14 };
          // West Jurors' table
          if (tx < -31.8 && tx > -36.6 && tz > -4.6 && tz < 5.6) return { ok: false, y: 14 };
          // Judges' desk
          if (tx > 32.8 && tx < 37.2 && tz > -1.4 && tz < 4.4) return { ok: false, y: 14 };
          return { ok: true, y: 14 };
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
