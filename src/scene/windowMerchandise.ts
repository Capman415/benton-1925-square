import * as THREE from 'three';
import type { NightGlowEntry } from './storefrontDressing';

// ============================================================================
// Shared Cached Materials for 3D Window Display Merchandise (1925 Benton)
// Subtle warm ambient bounce keeps 3D props crisp inside recessed windows in
// both Daylight and Evening without needing expensive per-shop PointLights.
// ============================================================================

interface MerchPalette {
  mahogany: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  pine: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  cream: THREE.MeshStandardMaterial;
  linen: THREE.MeshStandardMaterial;
  emeraldGlass: THREE.MeshStandardMaterial;
  amberGlass: THREE.MeshStandardMaterial;
  cobaltGlass: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshStandardMaterial;
  blackShellac: THREE.MeshStandardMaterial;
  crimson: THREE.MeshStandardMaterial;
  navy: THREE.MeshStandardMaterial;
  forest: THREE.MeshStandardMaterial;
  ochre: THREE.MeshStandardMaterial;
  saddleLeather: THREE.MeshStandardMaterial;
  darkLeather: THREE.MeshStandardMaterial;
  smokedHam: THREE.MeshStandardMaterial;
  sausageRed: THREE.MeshStandardMaterial;
  burlap: THREE.MeshStandardMaterial;
  galvanized: THREE.MeshStandardMaterial;
  pastryGold: THREE.MeshStandardMaterial;
  roseSilk: THREE.MeshStandardMaterial;
  velvet: THREE.MeshStandardMaterial;
  marble: THREE.MeshStandardMaterial;
  lampShadeGlow: THREE.MeshStandardMaterial;
  greenLampGlow: THREE.MeshStandardMaterial;
}

let cachedPalette: MerchPalette | null = null;

function makeMerchMat(
  color: number,
  roughness: number,
  metalness: number,
  nightGlows: NightGlowEntry[],
  opts?: {
    emissive?: number;
    dayEmissive?: number;
    nightEmissive?: number;
    transparent?: boolean;
    opacity?: number;
    side?: THREE.Side;
  },
): THREE.MeshStandardMaterial {
  const dayI = opts?.dayEmissive ?? 0.24;
  const nightI = opts?.nightEmissive ?? 0.52;
  const emColor = opts?.emissive ?? color;
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive: new THREE.Color(emColor),
    emissiveIntensity: dayI,
    ...(opts?.transparent ? { transparent: true, opacity: opts.opacity ?? 0.65, depthWrite: false } : {}),
    ...(opts?.side ? { side: opts.side } : {}),
  });
  nightGlows.push({
    mat,
    dayIntensity: dayI,
    nightIntensity: nightI,
    nightColor: emColor,
  });
  return mat;
}

function getPalette(nightGlows: NightGlowEntry[]): MerchPalette {
  if (cachedPalette) return cachedPalette;
  cachedPalette = {
    mahogany: makeMerchMat(0x522518, 0.42, 0.08, nightGlows),
    oak: makeMerchMat(0x8a5b32, 0.56, 0.04, nightGlows),
    pine: makeMerchMat(0xc0925b, 0.68, 0.02, nightGlows),
    brass: makeMerchMat(0xdcb450, 0.26, 0.78, nightGlows, { dayEmissive: 0.18, nightEmissive: 0.42 }),
    iron: makeMerchMat(0x28282b, 0.55, 0.55, nightGlows, { dayEmissive: 0.12, nightEmissive: 0.28 }),
    cream: makeMerchMat(0xf2e8d2, 0.58, 0.02, nightGlows),
    linen: makeMerchMat(0xe5d6b8, 0.76, 0.0, nightGlows),
    emeraldGlass: makeMerchMat(0x18a858, 0.14, 0.08, nightGlows, {
      emissive: 0x22d068,
      dayEmissive: 0.58,
      nightEmissive: 1.35,
      transparent: true,
      opacity: 0.84,
    }),
    amberGlass: makeMerchMat(0xe0841a, 0.14, 0.08, nightGlows, {
      emissive: 0xffa628,
      dayEmissive: 0.58,
      nightEmissive: 1.35,
      transparent: true,
      opacity: 0.84,
    }),
    cobaltGlass: makeMerchMat(0x2254c4, 0.16, 0.08, nightGlows, {
      emissive: 0x3b76f0,
      dayEmissive: 0.45,
      nightEmissive: 1.0,
      transparent: true,
      opacity: 0.84,
    }),
    clearGlass: makeMerchMat(0xd8ebf2, 0.1, 0.12, nightGlows, {
      emissive: 0xfff0d4,
      dayEmissive: 0.15,
      nightEmissive: 0.35,
      transparent: true,
      opacity: 0.34,
    }),
    blackShellac: makeMerchMat(0x18171a, 0.22, 0.15, nightGlows, { dayEmissive: 0.08, nightEmissive: 0.22 }),
    crimson: makeMerchMat(0x9e2323, 0.62, 0.04, nightGlows),
    navy: makeMerchMat(0x22324c, 0.66, 0.04, nightGlows),
    forest: makeMerchMat(0x254d34, 0.64, 0.04, nightGlows),
    ochre: makeMerchMat(0xcfa03a, 0.6, 0.04, nightGlows),
    saddleLeather: makeMerchMat(0x7c411d, 0.52, 0.06, nightGlows),
    darkLeather: makeMerchMat(0x3a2114, 0.48, 0.08, nightGlows),
    smokedHam: makeMerchMat(0x7d3420, 0.46, 0.06, nightGlows),
    sausageRed: makeMerchMat(0x922f22, 0.48, 0.06, nightGlows),
    burlap: makeMerchMat(0xb69566, 0.88, 0.0, nightGlows),
    galvanized: makeMerchMat(0x9aa2a8, 0.38, 0.62, nightGlows),
    pastryGold: makeMerchMat(0xd8963c, 0.58, 0.02, nightGlows),
    roseSilk: makeMerchMat(0xc96b7c, 0.54, 0.05, nightGlows),
    velvet: makeMerchMat(0x4b1826, 0.82, 0.02, nightGlows),
    marble: makeMerchMat(0xe6dfd0, 0.32, 0.06, nightGlows),
    lampShadeGlow: makeMerchMat(0xffe7b0, 0.42, 0.02, nightGlows, {
      emissive: 0xffca66,
      dayEmissive: 0.62,
      nightEmissive: 1.55,
    }),
    greenLampGlow: makeMerchMat(0x1f8a4c, 0.28, 0.08, nightGlows, {
      emissive: 0x2ec468,
      dayEmissive: 0.52,
      nightEmissive: 1.25,
    }),
  };
  return cachedPalette;
}

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// ============================================================================
// Reusable 3D Prop Helpers (Local y = 0 sits cleanly on display floor)
// ============================================================================

function addApothecaryGlobe(
  parent: THREE.Group,
  x: number,
  yCeiling: number,
  dropLen: number,
  glassMat: THREE.Material,
  P: MerchPalette,
): void {
  const g = new THREE.Group();
  g.position.set(x, yCeiling, 0);

  // Brass hanging chain/rod
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, dropLen, 6), P.brass);
  chain.position.y = -dropLen / 2;
  g.add(chain);

  // Brass finial cap
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.16, 10), P.brass);
  cap.position.y = -dropLen;
  g.add(cap);

  // Teardrop / pear-shaped show globe (upper sphere + lower pear taper)
  const topBulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), glassMat);
  topBulb.scale.set(1, 1.18, 1);
  topBulb.position.y = -dropLen - 0.52;
  g.add(topBulb);

  const lowerCone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.1, 0.42, 12), glassMat);
  lowerCone.position.y = -dropLen - 1.02;
  g.add(lowerCone);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), P.brass);
  finial.position.y = -dropLen - 1.26;
  g.add(finial);

  parent.add(g);
}

function addVictrolaCabinet(parent: THREE.Group, x: number, z: number, rotY: number, P: MerchPalette): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  // 4 tapered mahogany legs
  for (const lx of [-0.58, 0.58]) {
    for (const lz of [-0.55, 0.55]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.045, 0.72, 6), P.mahogany);
      leg.position.set(lx, 0.36, lz);
      g.add(leg);
    }
  }
  // Main upright cabinet body
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.35, 1.38), P.mahogany);
  body.position.y = 1.88;
  g.add(body);

  // Front louver doors + brass pulls
  for (const sx of [-0.33, 0.33]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.05, 0.06), P.oak);
    door.position.set(sx, 2.18, 0.7);
    g.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), P.brass);
    knob.position.set(sx * 0.28, 2.18, 0.75);
    g.add(knob);
  }
  // Record storage compartment below
  const lowerDoor = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.85, 0.05), P.oak);
  lowerDoor.position.set(0, 1.16, 0.7);
  g.add(lowerDoor);

  // Open hinged lid propped at 55 deg
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.12, 1.38), P.mahogany);
  lid.position.set(0, 3.62, -0.32);
  lid.rotation.x = -0.95;
  g.add(lid);

  // Turntable platter + 78 RPM shellac record + red Victor center label
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.08, 16), P.brass);
  platter.position.set(-0.08, 3.1, 0.02);
  g.add(platter);
  const rec = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.03, 16), P.blackShellac);
  rec.position.set(-0.08, 3.15, 0.02);
  g.add(rec);
  const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.035, 12), P.crimson);
  lbl.position.set(-0.08, 3.155, 0.02);
  g.add(lbl);

  // Brass tonearm + reproducer
  const armBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.22, 8), P.brass);
  armBase.position.set(0.46, 3.16, -0.36);
  g.add(armBase);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 6), P.brass);
  arm.position.set(0.24, 3.24, -0.14);
  arm.rotation.z = Math.PI / 2;
  arm.rotation.y = 0.72;
  g.add(arm);

  parent.add(g);
}

function addRecordEasel(parent: THREE.Group, x: number, z: number, rotY: number, P: MerchPalette): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  // Wooden A-frame easel
  for (const sx of [-0.34, 0.34]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.85, 0.07), P.oak);
    leg.position.set(sx, 0.9, 0.04);
    leg.rotation.z = -sx * 0.24;
    leg.rotation.x = -0.16;
    g.add(leg);
  }
  const backLeg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.72, 0.07), P.oak);
  backLeg.position.set(0, 0.82, -0.35);
  backLeg.rotation.x = 0.32;
  g.add(backLeg);
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.18), P.oak);
  ledge.position.set(0, 0.66, 0.16);
  g.add(ledge);

  // Cream September 1925 record sleeve
  const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.98, 0.04), P.cream);
  sleeve.position.set(-0.08, 1.18, 0.1);
  sleeve.rotation.x = -0.16;
  g.add(sleeve);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.045), P.crimson);
  band.position.set(-0.08, 1.46, 0.11);
  band.rotation.x = -0.16;
  g.add(band);

  // Black 78 RPM shellac disc peeking out right side of sleeve
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.03, 18), P.blackShellac);
  disc.rotation.x = Math.PI / 2 - 0.16;
  disc.position.set(0.28, 1.18, 0.08);
  g.add(disc);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.038, 12), P.crimson);
  label.rotation.x = Math.PI / 2 - 0.16;
  label.position.set(0.28, 1.18, 0.082);
  g.add(label);

  // Stack of miniature brass Victrola needle tins beside easel
  for (let i = 0; i < 3; i++) {
    const tin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.18), i === 1 ? P.crimson : P.brass);
    tin.position.set(0.68, 0.045 + i * 0.095, 0.28);
    tin.rotation.y = i * 0.22;
    g.add(tin);
  }

  parent.add(g);
}

function addSaddleOnSawhorse(parent: THREE.Group, x: number, z: number, rotY: number, P: MerchPalette): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  // Wooden A-frame sawhorse
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.24, 0.26), P.pine);
  beam.position.y = 1.65;
  g.add(beam);
  for (const lx of [-0.76, 0.76]) {
    for (const lz of [-1, 1] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.78, 0.12), P.pine);
      leg.position.set(lx, 0.85, lz * 0.34);
      leg.rotation.x = -lz * 0.24;
      g.add(leg);
    }
  }

  // Saddle blanket draped sleekly over beam
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.56, 0.78), P.velvet);
  blanket.position.y = 1.66;
  g.add(blanket);

  // Tooled leather Western saddle skirts + cantle + pommel + horn
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.34, 0.78), P.saddleLeather);
  seat.position.y = 1.92;
  g.add(seat);
  for (const sz of [-0.46, 0.46]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.88, 0.1), P.saddleLeather);
    skirt.position.set(0, 1.48, sz);
    skirt.rotation.x = sz > 0 ? -0.18 : 0.18;
    g.add(skirt);
    // Stirrup strap + wooden/brass stirrup
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.04), P.darkLeather);
    strap.position.set(0.08, 0.92, sz * 1.16);
    g.add(strap);
    const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 6, 10), P.brass);
    stirrup.position.set(0.08, 0.56, sz * 1.18);
    g.add(stirrup);
  }
  // High cantle (back)
  const cantle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.42, 10, 1, false, 0, Math.PI), P.saddleLeather);
  cantle.position.set(-0.52, 2.24, 0);
  cantle.rotation.z = -0.32;
  cantle.rotation.y = -Math.PI / 2;
  g.add(cantle);
  // Pommel & saddle horn (front)
  const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.56), P.darkLeather);
  pommel.position.set(0.52, 2.22, 0);
  g.add(pommel);
  const hornStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.32, 8), P.saddleLeather);
  hornStem.position.set(0.58, 2.52, 0);
  hornStem.rotation.z = -0.22;
  g.add(hornStem);
  const hornCap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.08, 8), P.darkLeather);
  hornCap.position.set(0.62, 2.68, 0);
  g.add(hornCap);

  parent.add(g);
}

function addSuitForm(parent: THREE.Group, x: number, z: number, suitMat: THREE.Material, tieMat: THREE.Material, P: MerchPalette): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  // Turned wooden pedestal stand
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.14, 10), P.mahogany);
  base.position.y = 0.07;
  g.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.55, 8), P.mahogany);
  pole.position.y = 0.85;
  g.add(pole);

  // Tailored 1925 jacket torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.36, 1.75, 10), suitMat);
  torso.scale.set(1.18, 1, 0.68);
  torso.position.y = 2.42;
  g.add(torso);
  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.32, 0.56), suitMat);
  shoulders.position.y = 3.16;
  g.add(shoulders);

  // Crisp white shirt V-front & silk tie
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.12), P.cream);
  shirt.position.set(0, 2.86, 0.32);
  g.add(shirt);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.64, 0.14), tieMat);
  tie.position.set(0, 2.82, 0.34);
  g.add(tie);

  // Wooden neck finial
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 8), P.oak);
  neck.position.y = 3.44;
  g.add(neck);

  parent.add(g);
}

function addDressForm(parent: THREE.Group, x: number, z: number, dressMat: THREE.Material, sashMat: THREE.Material, P: MerchPalette): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.14, 10), P.mahogany);
  base.position.y = 0.07;
  g.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.15, 8), P.mahogany);
  pole.position.y = 0.62;
  g.add(pole);

  // 1920s drop-waist flared skirt
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.62, 1.55, 12), dressMat);
  skirt.position.y = 1.62;
  g.add(skirt);
  // Drop-waist silk sash
  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.39, 0.22, 12), sashMat);
  sash.position.y = 2.28;
  g.add(sash);
  // Bodice
  const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 1.05, 10), dressMat);
  bodice.scale.set(1.06, 1, 0.72);
  bodice.position.y = 2.86;
  g.add(bodice);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.24, 8), P.cream);
  neck.position.y = 3.48;
  g.add(neck);

  parent.add(g);
}

function addHatStand(
  parent: THREE.Group,
  x: number,
  z: number,
  height: number,
  hatMat: THREE.Material,
  ribbonMat: THREE.Material,
  isCloche: boolean,
  P: MerchPalette,
): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 10), P.brass);
  base.position.y = 0.04;
  g.add(base);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, height, 6), P.brass);
  rod.position.y = height / 2;
  g.add(rod);

  if (isCloche) {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), P.cream);
    head.scale.set(0.92, 1.15, 1.0);
    head.position.y = height + 0.18;
    g.add(head);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), hatMat);
    dome.position.y = height + 0.24;
    g.add(dome);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.08, 10), ribbonMat);
    band.position.y = height + 0.22;
    g.add(band);
  } else {
    // Fedora / straw boater
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.04, 12), hatMat);
    brim.position.y = height + 0.04;
    g.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.26, 12), hatMat);
    crown.position.y = height + 0.18;
    g.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.07, 12), ribbonMat);
    band.position.y = height + 0.1;
    g.add(band);
  }

  parent.add(g);
}

// ============================================================================
// Main Category Dispatcher: Builds Rich 3D Foreground Merchandise per Window
// ============================================================================

export function addWindowMerchandise(
  parent: THREE.Group,
  category: string,
  buildingId: string,
  sideSlot: 'left' | 'right',
  cx: number,
  yFloor: number,
  zCenter: number,
  availW: number,
  yCeiling: number,
  nightGlows: NightGlowEntry[],
): void {
  const P = getPalette(nightGlows);
  const h = hashId(buildingId);
  const g = new THREE.Group();
  g.position.set(cx, yFloor, zCenter);

  // Scale gracefully if window pocket is narrow (< 5 ft)
  const fitScale = Math.min(1.0, Math.max(0.68, (availW - 0.6) / 5.2));
  g.scale.setScalar(fitScale);
  const localCeilY = (yCeiling - yFloor) / fitScale;

  const isRight = sideSlot === 'right';

  switch (category) {
    case 'drug': {
      // Hanging emerald & amber apothecary show globes on brass chains
      addApothecaryGlobe(g, -1.15, localCeilY, 1.35, isRight ? P.amberGlass : P.emeraldGlass, P);
      addApothecaryGlobe(g, 1.15, localCeilY, 1.55, isRight ? P.emeraldGlass : P.amberGlass, P);

      // Tiered wood-and-glass display riser
      const riser1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 1.15), P.mahogany);
      riser1.position.set(0, 0.275, -0.15);
      g.add(riser1);
      const riser2 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 0.72), P.oak);
      riser2.position.set(0, 0.775, -0.25);
      g.add(riser2);

      // Colorful amber/cobalt/emerald medicine bottles
      const bottleMats = [P.amberGlass, P.cobaltGlass, P.emeraldGlass, P.amberGlass, P.cobaltGlass];
      for (let i = 0; i < 5; i++) {
        const bx = -0.82 + i * 0.41;
        const bh = 0.42 + (i % 2) * 0.16;
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, bh, 8), bottleMats[i]);
        b.position.set(bx, 1.0 + bh / 2, -0.25);
        g.add(b);
        const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.1, 6), P.pine);
        cork.position.set(bx, 1.0 + bh + 0.05, -0.25);
        g.add(cork);
      }

      // 2 black Kodak box cameras with brass lens rings
      for (const kx of [-1.05, 1.05]) {
        const cam = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 0.44), P.blackShellac);
        cam.position.set(kx, 0.84, 0.16);
        cam.rotation.y = kx < 0 ? 0.28 : -0.28;
        g.add(cam);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), P.brass);
        lens.rotation.x = Math.PI / 2;
        lens.position.set(kx, 0.86, 0.4);
        g.add(lens);
      }
      // Cream prescription placard
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.62, 0.05), P.cream);
      card.position.set(0, 0.82, 0.32);
      card.rotation.x = -0.2;
      g.add(card);
      break;
    }

    case 'victrola': {
      if (!isRight) {
        // Upright mahogany Victrola cabinet + Sept 1925 record on easel + brass needle tins
        addVictrolaCabinet(g, -0.82, -0.1, 0.28, P);
        addRecordEasel(g, 0.92, 0.18, -0.26, P);
      } else {
        // Complementary window: table phonograph with brass horn + stacked records (+ apothecary globes for Stegmeyer-Woolard!)
        const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.35, 1.15), P.mahogany);
        tbl.position.set(-0.65, 0.675, -0.1);
        g.add(tbl);
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.55, 1.02), P.oak);
        box.position.set(-0.65, 1.62, -0.1);
        g.add(box);
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.25, 14, 1, true), P.brass);
        horn.position.set(-0.42, 2.38, 0.12);
        horn.rotation.x = 1.22;
        horn.rotation.z = -0.35;
        g.add(horn);

        addRecordEasel(g, 0.95, 0.15, -0.22, P);

        if (buildingId === 'e1102') {
          addApothecaryGlobe(g, -1.2, localCeilY, 1.4, P.emeraldGlass, P);
          addApothecaryGlobe(g, 1.15, localCeilY, 1.5, P.amberGlass, P);
        }
      }
      break;
    }

    case 'meat_market': {
      // Overhead wrought-iron meat rail spanning the window
      const railY = Math.min(localCeilY - 1.1, 4.9);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.8, 8), P.iron);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, railY, -0.1);
      g.add(rail);
      for (const rx of [-1.65, 1.65]) {
        const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, localCeilY - railY, 6), P.iron);
        hanger.position.set(rx, (localCeilY + railY) / 2, -0.1);
        g.add(hanger);
      }

      // 3D hanging cured country hams & smoked sausage links
      const hangXs = [-1.25, -0.42, 0.42, 1.25];
      hangXs.forEach((hx, idx) => {
        const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 6), P.iron);
        hook.position.set(hx, railY - 0.22, -0.1);
        g.add(hook);

        if ((idx + (isRight ? 1 : 0)) % 2 === 0) {
          // Cured country ham (tapered pear-shaped smoked ham)
          const ham = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 10), P.smokedHam);
          ham.scale.set(0.88, 1.75, 0.72);
          ham.position.set(hx, railY - 1.05, -0.1);
          g.add(ham);
          const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.32, 6), P.cream);
          bone.position.set(hx, railY - 0.46, -0.1);
          g.add(bone);
        } else {
          // Chain of 3 smoked sausage links / salami
          for (let s = 0; s < 3; s++) {
            const link = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.34, 4, 8), P.sausageRed);
            link.position.set(hx + (s % 2 === 0 ? -0.05 : 0.05), railY - 0.65 - s * 0.56, -0.1);
            link.rotation.z = s % 2 === 0 ? 0.14 : -0.14;
            g.add(link);
          }
        }
      });

      // Butcher chopping block + white-and-brass butcher counter scale on display floor
      const blockTop = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 1.15), P.pine);
      blockTop.position.set(isRight ? 0.65 : -0.65, 1.38, 0.12);
      g.add(blockTop);
      for (const lx of [-0.62, 0.62]) {
        for (const lz of [-0.42, 0.42]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 0.16), P.oak);
          leg.position.set((isRight ? 0.65 : -0.65) + lx, 0.58, 0.12 + lz);
          g.add(leg);
        }
      }

      // White & brass butcher scale
      const sx = isRight ? -0.88 : 0.88;
      const scaleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.25, 10), P.cream);
      scaleBase.position.set(sx, 0.125, 0.2);
      g.add(scaleBase);
      const scaleCol = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.15, 8), P.cream);
      scaleCol.position.set(sx, 0.78, 0.2);
      g.add(scaleCol);
      const scaleDial = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 12), P.brass);
      scaleDial.rotation.x = Math.PI / 2;
      scaleDial.position.set(sx, 1.48, 0.2);
      g.add(scaleDial);
      const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.08, 12), P.brass);
      pan.position.set(sx, 1.02, 0.56);
      g.add(pan);
      break;
    }

    case 'saddlery': {
      // 3D tooled leather Western saddle mounted on wooden sawhorse
      addSaddleOnSawhorse(g, isRight ? 0.35 : -0.35, -0.05, isRight ? -0.32 : 0.32, P);

      // Coiled hemp lariat rope
      for (let i = 0; i < 3; i++) {
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.38 - i * 0.03, 0.06, 6, 14), P.burlap);
        coil.rotation.x = Math.PI / 2;
        coil.position.set(isRight ? -1.35 : 1.35, 0.07 + i * 0.11, 0.35);
        g.add(coil);
      }

      // Pair of tall leather riding boots
      const bx = isRight ? -1.25 : 1.25;
      for (const off of [-0.2, 0.2]) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.95, 8), P.darkLeather);
        shaft.position.set(bx + off, 0.48, -0.35);
        g.add(shaft);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.44), P.darkLeather);
        foot.position.set(bx + off, 0.09, -0.2);
        g.add(foot);
      }

      // Hanging dark leather horse collar suspended from ceiling
      const collarX = isRight ? -1.1 : 1.1;
      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), P.iron);
      strap.position.set(collarX, localCeilY - 0.7, -0.25);
      g.add(strap);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.16, 8, 14), P.darkLeather);
      collar.scale.set(0.82, 1.22, 1);
      collar.position.set(collarX, localCeilY - 1.95, -0.25);
      g.add(collar);
      break;
    }

    case 'furniture': {
      // 3D upholstered parlor armchair
      const chairMat = (h + (isRight ? 1 : 0)) % 2 === 0 ? P.velvet : P.forest;
      const ch = new THREE.Group();
      ch.position.set(isRight ? 0.55 : -0.55, 0, -0.1);
      ch.rotation.y = isRight ? -0.36 : 0.36;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 1.55), chairMat);
      seat.position.y = 1.02;
      ch.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.55, 0.42), chairMat);
      back.position.set(0, 1.95, -0.58);
      ch.add(back);
      for (const ax of [-0.76, 0.76]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 1.48), chairMat);
        arm.position.set(ax, 1.45, 0);
        ch.add(arm);
        for (const az of [-0.58, 0.58]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.78, 6), P.mahogany);
          leg.position.set(ax, 0.39, az);
          ch.add(leg);
        }
      }
      g.add(ch);

      // Round mahogany side table + glowing fringed silk parlor lamp
      const tx = isRight ? -1.15 : 1.15;
      const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.1, 14), P.mahogany);
      tTop.position.set(tx, 1.55, 0.15);
      g.add(tTop);
      const tPed = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.32, 1.5, 10), P.mahogany);
      tPed.position.set(tx, 0.75, 0.15);
      g.add(tPed);
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.68, 10), P.brass);
      lampBase.position.set(tx, 1.94, 0.15);
      g.add(lampBase);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.62, 12, 1, true), P.lampShadeGlow);
      shade.position.set(tx, 2.52, 0.15);
      g.add(shade);

      // Rolled Oriental rug leaning beside chair
      const rug = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.8, 10), P.crimson);
      rug.position.set(isRight ? 1.65 : -1.65, 1.35, -0.45);
      rug.rotation.z = isRight ? 0.18 : -0.18;
      g.add(rug);
      break;
    }

    case 'clothing': {
      // 2 tailored 3D suit forms on wooden pedestal stands
      const s1 = (h + (isRight ? 1 : 0)) % 2 === 0 ? P.navy : P.iron;
      const s2 = (h + (isRight ? 1 : 0)) % 2 === 0 ? P.oak : P.navy;
      addSuitForm(g, -0.95, -0.18, s1, P.crimson, P);
      addSuitForm(g, 0.85, -0.05, s2, P.ochre, P);

      // Brass hat stands with 3D felt fedora & straw boater
      addHatStand(g, 0.0, 0.42, 1.55, P.cream, P.navy, false, P);
      addHatStand(g, 1.65, 0.28, 1.2, P.darkLeather, P.crimson, false, P);

      // Pair of polished leather dress shoes on display floor
      for (const ox of [-0.22, 0.22]) {
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.56), P.darkLeather);
        shoe.position.set(-1.35 + ox, 0.09, 0.45);
        shoe.rotation.y = 0.25;
        g.add(shoe);
      }
      break;
    }

    case 'ladies': {
      // 2 1920s drop-waist dresses on wooden dress forms
      addDressForm(g, -0.92, -0.15, isRight ? P.forest : P.roseSilk, P.cream, P);
      addDressForm(g, 0.92, -0.1, isRight ? P.ochre : P.navy, P.roseSilk, P);

      // Cloche hats on white mannequin heads
      addHatStand(g, 0.0, 0.4, 1.65, P.roseSilk, P.cream, true, P);
      addHatStand(g, -1.55, 0.35, 1.15, P.ochre, P.velvet, true, P);
      break;
    }

    case 'hardware': {
      // Cloth-draped wooden riser
      const riser = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 1.25), P.oak);
      riser.position.set(0, 0.325, -0.15);
      g.add(riser);

      // 2 3D brass & red oil lanterns
      for (const lx of [-0.95, 0.1]) {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 10), P.crimson);
        base.position.set(lx, 0.76, 0.12);
        g.add(base);
        const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), P.lampShadeGlow);
        globe.scale.set(0.9, 1.25, 0.9);
        globe.position.set(lx, 1.12, 0.12);
        g.add(globe);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.18, 10), P.crimson);
        cap.position.set(lx, 1.46, 0.12);
        g.add(cap);
      }

      // Galvanized steel bucket
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.78, 12), P.galvanized);
      bucket.position.set(1.05, 1.04, 0.05);
      g.add(bucket);

      // Upright wooden-handle shovel & coiled rope
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.1, 6), P.pine);
      handle.position.set(-1.55, 1.75, -0.35);
      handle.rotation.z = -0.16;
      g.add(handle);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.06), P.iron);
      blade.position.set(-1.32, 0.42, -0.35);
      g.add(blade);

      for (let i = 0; i < 3; i++) {
        const rope = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 6, 12), P.burlap);
        rope.rotation.x = Math.PI / 2;
        rope.position.set(1.45, 0.07 + i * 0.11, 0.42);
        g.add(rope);
      }
      break;
    }

    case 'cafe':
    case 'candy': {
      // Wooden tiered bakery/sweet-shop counter
      const tier = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 1.25), P.oak);
      tier.position.set(0, 0.36, -0.05);
      g.add(tier);

      // 2 glass cake domes over golden pies / frosted cakes
      for (const cx2 of [-1.05, 0.05]) {
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.22, 0.22, 12), P.cream);
        stand.position.set(cx2, 0.83, 0.08);
        g.add(stand);
        const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.28, 12), cx2 < 0 ? P.pastryGold : P.cream);
        cake.position.set(cx2, 1.08, 0.08);
        g.add(cake);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), P.clearGlass);
        dome.position.set(cx2, 0.96, 0.08);
        g.add(dome);
      }

      if (category === 'cafe') {
        // Polished brass coffee urn
        const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 1.25, 12), P.brass);
        urn.position.set(1.12, 1.35, -0.05);
        g.add(urn);
        const urnDome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), P.brass);
        urnDome.position.set(1.12, 1.98, -0.05);
        g.add(urnDome);
      } else {
        // Colorful glass apothecary candy jars
        const candyMats = [P.crimson, P.amberGlass, P.emeraldGlass];
        for (let i = 0; i < 3; i++) {
          const jx = 0.78 + i * 0.38;
          const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 10), candyMats[i]);
          jar.position.set(jx, 1.03, 0.1 + (i % 2) * 0.15);
          g.add(jar);
          const lid = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), P.brass);
          lid.position.set(jx, 1.38, 0.1 + (i % 2) * 0.15);
          g.add(lid);
        }
      }
      break;
    }

    case 'grocery': {
      // Tilted 3D wooden produce crates brimming with apples & oranges
      const crateSpecs = [
        { x: -1.1, fruit: P.crimson },
        { x: 0.0, fruit: P.pastryGold },
      ];
      for (const cs of crateSpecs) {
        const cr = new THREE.Group();
        cr.position.set(cs.x, 0.55, 0.05);
        cr.rotation.x = 0.38;
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 0.85), P.pine);
        cr.add(box);
        for (let fx = -0.32; fx <= 0.33; fx += 0.32) {
          for (let fz = -0.22; fz <= 0.23; fz += 0.22) {
            const apple = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), cs.fruit);
            apple.position.set(fx, 0.36, fz);
            cr.add(apple);
          }
        }
        g.add(cr);
      }

      // Plump burlap coffee sack
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.54, 10, 10), P.burlap);
      sack.scale.set(0.95, 1.35, 0.85);
      sack.position.set(1.18, 0.68, -0.1);
      g.add(sack);

      // Stacked vintage tin-can pyramid
      const pyX = 1.15;
      for (let row = 0; row < 3; row++) {
        const count = 3 - row;
        for (let c = 0; c < count; c++) {
          const can = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.32, 8), row === 1 ? P.cream : P.crimson);
          can.position.set(pyX - (count - 1) * 0.14 + c * 0.28, 0.16 + row * 0.32, 0.48);
          g.add(can);
        }
      }
      break;
    }

    case 'variety': {
      if (buildingId === 'w504') {
        // Woolworth's packed red-and-gold 5¢ & 10¢ counter trays + placards
        for (let t = 0; t < 3; t++) {
          const tx = -1.15 + t * 1.15;
          const tray = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.26, 1.15), P.crimson);
          tray.position.set(tx, 0.13 + (t === 1 ? 0.35 : 0), 0.05);
          g.add(tray);
          const trim = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 1.19), P.brass);
          trim.position.set(tx, 0.26 + (t === 1 ? 0.35 : 0), 0.05);
          g.add(trim);
          // Colorful variety items in tray
          for (let j = 0; j < 3; j++) {
            const item = new THREE.Mesh(
              new THREE.CylinderGeometry(0.13, 0.15, 0.38, 8),
              [P.amberGlass, P.cobaltGlass, P.cream][(t + j) % 3],
            );
            item.position.set(tx - 0.26 + j * 0.26, 0.48 + (t === 1 ? 0.35 : 0), 0.08);
            g.add(item);
          }
          // Upright price placard
          const sign = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.04), P.cream);
          sign.position.set(tx, 0.92 + (t === 1 ? 0.35 : 0), -0.2);
          g.add(sign);
        }
      } else {
        // Stacked colorful fabric bolts & ribbon spools (Dry Goods / Notions)
        const boltMats = [P.navy, P.crimson, P.ochre, P.forest, P.roseSilk];
        for (let i = 0; i < 5; i++) {
          const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.95, 10), boltMats[i]);
          bolt.position.set(-1.2 + i * 0.6, 0.98, -0.15 + (i % 2) * 0.28);
          bolt.rotation.z = (i - 2) * 0.06;
          g.add(bolt);
        }
      }
      break;
    }

    case 'shoes': {
      // Tiered wooden display risers lined with 3D leather oxfords & laced work boots
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.42, 1.2), P.oak);
      r1.position.set(0, 0.21, 0.05);
      g.add(r1);
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.45, 0.72), P.mahogany);
      r2.position.set(0, 0.64, -0.22);
      g.add(r2);

      for (let i = 0; i < 4; i++) {
        const sx = -1.15 + i * 0.76;
        const mat = i % 2 === 0 ? P.saddleLeather : P.darkLeather;
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.62), mat);
        shoe.position.set(sx, 0.54, 0.25);
        shoe.rotation.y = i < 2 ? 0.24 : -0.24;
        g.add(shoe);
      }
      for (const bx of [-0.68, 0.68]) {
        const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.78, 8), P.saddleLeather);
        bootShaft.position.set(bx, 1.26, -0.22);
        g.add(bootShaft);
        const bootFoot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.52), P.saddleLeather);
        bootFoot.position.set(bx, 0.96, -0.06);
        g.add(bootFoot);
      }
      break;
    }

    case 'jewelry': {
      // Deep velvet display risers + gleaming pocket watches + arched mahogany mantle clock
      const riser = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.55, 1.15), P.velvet);
      riser.position.set(0, 0.275, 0.0);
      g.add(riser);

      // Arched mahogany mantle clock
      const clockBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.92, 0.45), P.mahogany);
      clockBody.position.set(0, 1.02, -0.15);
      g.add(clockBody);
      const clockArch = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.45, 12, 1, false, 0, Math.PI), P.mahogany);
      clockArch.rotation.x = Math.PI / 2;
      clockArch.rotation.z = Math.PI / 2;
      clockArch.position.set(0, 1.48, -0.15);
      g.add(clockArch);
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 14), P.cream);
      dial.rotation.x = Math.PI / 2;
      dial.position.set(0, 1.18, 0.09);
      g.add(dial);

      // Velvet trays with gold pocket watches
      for (const tx of [-1.05, 1.05]) {
        const tray = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.62), P.navy);
        tray.position.set(tx, 0.62, 0.16);
        tray.rotation.x = 0.22;
        g.add(tray);
        const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 12), P.brass);
        watch.rotation.x = Math.PI / 2 + 0.22;
        watch.position.set(tx, 0.72, 0.2);
        g.add(watch);
      }
      break;
    }

    case 'books': {
      // Wooden display table with stacked hardcover books & brass-mounted globe
      const tbl = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.72, 1.2), P.oak);
      tbl.position.set(0, 0.36, -0.05);
      g.add(tbl);

      const bookMats = [P.crimson, P.navy, P.forest, P.ochre, P.mahogany];
      for (let i = 0; i < 5; i++) {
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.54), bookMats[i]);
        bk.position.set(-0.92, 0.8 + i * 0.165, 0.05);
        bk.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.14;
        g.add(bk);
      }

      // Brass-mounted terrestrial globe
      const gStand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.42, 10), P.brass);
      gStand.position.set(0.85, 0.93, 0.0);
      g.add(gStand);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), P.ochre);
      globe.position.set(0.85, 1.56, 0.0);
      g.add(globe);
      const meridian = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.035, 6, 16), P.brass);
      meridian.position.set(0.85, 1.56, 0.0);
      g.add(meridian);
      break;
    }

    case 'barber': {
      // Red-white-blue striped barber pole on brass pedestal
      const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.2, 10), P.brass);
      pBase.position.set(-0.88, 0.1, 0.05);
      g.add(pBase);
      for (let s = 0; s < 6; s++) {
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 0.42, 12),
          s % 3 === 0 ? P.crimson : s % 3 === 1 ? P.cream : P.navy,
        );
        seg.position.set(-0.88, 0.41 + s * 0.42, 0.05);
        g.add(seg);
      }
      const pTop = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), P.lampShadeGlow);
      pTop.position.set(-0.88, 3.05, 0.05);
      g.add(pTop);

      // Wooden shelf with tonic bottles & cigar boxes
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 1.0), P.mahogany);
      shelf.position.set(0.75, 0.325, 0.05);
      g.add(shelf);
      for (let i = 0; i < 3; i++) {
        const bot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.12, 0.56, 8),
          [P.amberGlass, P.emeraldGlass, P.cobaltGlass][i],
        );
        bot.position.set(0.28 + i * 0.44, 0.93, 0.12);
        g.add(bot);
      }
      break;
    }

    case 'office': {
      // Wooden easel holding Franklin County plat map + mahogany desk corner with green banker's lamp
      const mapBoard = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.35, 0.08), P.cream);
      mapBoard.position.set(-0.68, 1.72, -0.05);
      mapBoard.rotation.x = -0.18;
      g.add(mapBoard);
      const mapFrame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.48, 0.05), P.mahogany);
      mapFrame.position.set(-0.68, 1.72, -0.09);
      mapFrame.rotation.x = -0.18;
      g.add(mapFrame);
      for (const lx of [-0.55, 0.55]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.08), P.oak);
        leg.position.set(-0.68 + lx, 1.05, -0.02);
        leg.rotation.x = -0.18;
        g.add(leg);
      }

      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.15, 0.95), P.mahogany);
      desk.position.set(0.95, 0.575, 0.05);
      g.add(desk);
      const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.55, 8), P.brass);
      lBase.position.set(0.95, 1.42, 0.05);
      g.add(lBase);
      const lShade = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.34), P.greenLampGlow);
      lShade.position.set(0.95, 1.76, 0.08);
      g.add(lShade);
      break;
    }

    case 'undertaking': {
      // Dignified velvet drapes + classical stone floral urn with cream lilies
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.95), P.mahogany);
      ped.position.set(0, 0.575, 0.0);
      g.add(ped);
      const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.26, 0.85, 12), P.marble);
      urn.position.set(0, 1.58, 0.0);
      g.add(urn);
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), P.forest);
        leaf.position.set(Math.cos(ang) * 0.28, 2.15, Math.sin(ang) * 0.28);
        g.add(leaf);
        const lily = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), P.cream);
        lily.position.set(Math.cos(ang) * 0.22, 2.38, Math.sin(ang) * 0.22);
        g.add(lily);
      }
      for (const dx of [-1.45, 1.45]) {
        const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, Math.min(4.8, localCeilY - 0.3), 8), P.velvet);
        drape.position.set(dx, Math.min(2.4, (localCeilY - 0.3) / 2), -0.35);
        g.add(drape);
      }
      break;
    }

    case 'bank': {
      // 3D mahogany-and-marble teller counter + vertical brass teller grillwork + green banker's lamp
      const counter = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.25, 0.95), P.mahogany);
      counter.position.set(0, 0.625, -0.35);
      g.add(counter);
      const marbleTop = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.14, 1.1), P.marble);
      marbleTop.position.set(0, 1.32, -0.35);
      g.add(marbleTop);

      // Brass teller cage grillwork rising behind counter
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 0.1), P.brass);
      topRail.position.set(0, 2.85, -0.52);
      g.add(topRail);
      for (let i = 0; i <= 8; i++) {
        const bx = -1.55 + (3.1 * i) / 8;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), P.brass);
        bar.position.set(bx, 2.1, -0.52);
        g.add(bar);
      }

      // Green-glass banker's lamp on marble counter
      const bLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.45, 8), P.brass);
      bLamp.position.set(isRight ? -0.9 : 0.9, 1.62, -0.15);
      g.add(bLamp);
      const bShade = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.32), P.greenLampGlow);
      bShade.position.set(isRight ? -0.9 : 0.9, 1.92, -0.12);
      g.add(bShade);
      break;
    }

    default: {
      // Classic general-store tiered merchandise display
      const r = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.6, 1.1), P.oak);
      r.position.set(0, 0.3, 0);
      g.add(r);
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.55, 0.52), [P.crimson, P.cream, P.navy][i]);
        b.position.set(-0.85 + i * 0.85, 0.88, 0);
        g.add(b);
      }
      break;
    }
  }

  parent.add(g);
}
