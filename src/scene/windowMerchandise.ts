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