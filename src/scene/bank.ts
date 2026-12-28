import * as THREE from 'three';
import type { BuildingSpec } from '../data/layout';
import { type TextureBank } from './textures';
import { LEAN_MOBILE } from './deviceProfile';
import type { BuiltBuilding } from './commercial';
import { addHangingBladeSign, type NightGlowEntry } from './storefrontDressing';
import { addFlatPhotographicWindow } from './windowDisplays';

/**
 * BoxGeometry maps every face to UV 0..1, so a long thin bulkhead shows stretched courses on its
 * long face and a compressed miniature grid on its end caps. Rescale each face's UVs by its real
 * size so the shared limestone ashlar keeps one consistent scale (texture repeat 2 -> ~8 ft tile).
 */
function scaleBoxUVsBySize(geo: THREE.BoxGeometry, sx: number, sy: number, sz: number, feetPerUv = 16): void {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const faces: Array<[number, number]> = [
    [sz, sy], [sz, sy], // +x, -x
    [sx, sz], [sx, sz], // +y, -y
    [sx, sy], [sx, sy], // +z, -z
  ];
  for (let f = 0; f < 6; f++) {
    const [fu, fv] = faces[f];
    for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, (uv.getX(k) * fu) / feetPerUv, (uv.getY(k) * fv) / feetPerUv);
    }
  }
  uv.needsUpdate = true;
}
function stoneBox(sx: number, sy: number, sz: number): THREE.BoxGeometry {
  const g = new THREE.BoxGeometry(sx, sy, sz);
  scaleBoxUVsBySize(g, sx, sy, sz);
  return g;
}

/**
 * Photo-matched 1919 6-story First National Bank Building (North Side, x = 25.6..74.5, z = -240.1..-154.1).
 * Modeled directly from Google Street View of the surviving red-brick & pale limestone Neoclassical bank tower,
 * with the surviving carved limestone "NATIONAL BANK BUILDING" frieze.
 */
export function buildFirstNationalBank(spec: BuildingSpec, bank: TextureBank): BuiltBuilding {
  const group = new THREE.Group();
  group.name = 'building-bank';
  group.userData.buildingId = spec.id;

  const w = spec.x1 - spec.x0; // ~48.9 ft (Sanborn ~50 ft)
  const d = spec.z1 - spec.z0; // ~86 ft
  const h = spec.height;       // 78 ft
  const cx = (spec.x0 + spec.x1) / 2;
  const cz = (spec.z0 + spec.z1) / 2;
  const zFront = spec.z1;
  const xWest = spec.x0;

  const brickMat = new THREE.MeshStandardMaterial({
    map: bank.brickFor(0xa85038),
    normalMap: bank.brickNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: bank.brickRoughness,
    roughness: 0.98,
    metalness: 0.02,
  });
  const limestone = new THREE.MeshStandardMaterial({
    map: bank.limestone,
    normalMap: bank.limestoneNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: bank.limestoneRoughness,
    roughness: 0.88,
    metalness: 0.03,
  });
  const darkBronze = new THREE.MeshStandardMaterial({
    color: 0x26221e,
    roughness: 0.5,
    metalness: 0.4,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: bank.roof,
    roughness: 0.85,
  });
  const winMat = new THREE.MeshStandardMaterial({
    map: bank.windowDay,
    roughness: 0.16,
    metalness: 0.16,
    envMapIntensity: 0.9,
  });

  const nightGlows: NightGlowEntry[] = [];

  const windows: THREE.Mesh[] = [];
  const storefronts: THREE.Mesh[] = [];

  // 1) Tall pale limestone Neoclassical 1st-floor base (y = 0..16.2), recessed 4.8 ft on South & West for deep 3D bank lobby!
  const baseH = 16.2;
  const bankRecess = 4.8;
  const baseBody = new THREE.Mesh(new THREE.BoxGeometry(w - bankRecess, baseH, d - bankRecess), limestone);
  baseBody.position.set(cx + bankRecess / 2, baseH / 2, cz - bankRecess / 2);
  baseBody.castShadow = true;
  baseBody.receiveShadow = true;
  baseBody.userData.buildingId = spec.id;
  group.add(baseBody);

  // Limestone corner piers + lower stone bulkheads + upper spandrels framing the recessed bank lobby
  const swPier = new THREE.Mesh(new THREE.BoxGeometry(3.2, baseH, 5.2), limestone);
  swPier.position.set(spec.x0 + 1.6, baseH / 2, zFront - 2.6);
  group.add(swPier);
  const sePier = new THREE.Mesh(new THREE.BoxGeometry(3.2, baseH, 5.2), limestone);
  sePier.position.set(spec.x1 - 1.6, baseH / 2, zFront - 2.6);
  group.add(sePier);
  const nwPier = new THREE.Mesh(new THREE.BoxGeometry(5.2, baseH, 5.4), limestone);
  nwPier.position.set(xWest + 2.6, baseH / 2, spec.z0 + 2.7);
  group.add(nwPier);

  // South stone bulkhead below windows & upper stone spandrel
  // South bulkhead: front face flush with the south stone plane (zFront), running between the SW/SE corner piers
  const sBulkX0 = spec.x0 + 3.1;
  const sBulkX1 = spec.x1 - 3.1;
  const sBulk = new THREE.Mesh(stoneBox(sBulkX1 - sBulkX0, 3.4, 1.2), limestone);
  sBulk.position.set((sBulkX0 + sBulkX1) / 2, 1.7, zFront - 0.6);
  group.add(sBulk);
  const sHead = new THREE.Mesh(stoneBox(w, 3.3, 5.2), limestone);
  sHead.position.set(cx, baseH - 1.65, zFront - 2.6);
  group.add(sHead);

  // West stone bulkhead below windows & upper stone spandrel
  // West bulkhead: outer face flush with the west stone plane (xWest), running between the NW pier and SW pier
  // (previously full depth d and 0.3 ft proud, so its end cap jutted past the NW corner).
  const wBulkZ0 = spec.z0 + 5.3;
  const wBulkZ1 = zFront - 5.1;
  const wBulk = new THREE.Mesh(stoneBox(1.2, 3.7, wBulkZ1 - wBulkZ0), limestone);
  wBulk.position.set(xWest + 0.6, 1.85, (wBulkZ0 + wBulkZ1) / 2);
  group.add(wBulk);
  const wHead = new THREE.Mesh(stoneBox(5.2, 3.6, d), limestone);
  wHead.position.set(xWest + 2.6, baseH - 1.8, cz);
  group.add(wHead);

  // 2) Red-orange brick upper shaft (Floors 2..6, y = 16.2..76.5)
  const shaftH = h - baseH - 1.5;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, shaftH, d - 0.6), brickMat);
  shaft.position.set(cx, baseH + shaftH / 2, cz);
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  shaft.userData.buildingId = spec.id;
  group.add(shaft);

  // Dark flat roof deck recessed cleanly inside the limestone parapet coping
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w - 2.6, 0.6, d - 2.6), roofMat);
  roof.position.set(cx, h + 1.35, cz);
  group.add(roof);

  // 3) Bold projecting limestone entablature / belt course above Floor 1
  const entab = new THREE.Mesh(new THREE.BoxGeometry(w + 2.0, 2.1, d + 2.0), limestone);
  entab.position.set(cx, baseH + 0.6, cz);
  entab.castShadow = true;
  group.add(entab);

  // Horizontal limestone stringcourse between Floor 5 and Floor 6 (matching Street View!)
  const stringCourse = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 1.35, d + 1.2), limestone);
  stringCourse.position.set(cx, 63.4, cz);
  group.add(stringCourse);

  // 4) Projecting classical limestone roof cornice + modillion dentils + parapet
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 3.4, 2.2, d + 3.4), limestone);
  cornice.position.set(cx, h - 0.4, cz);
  cornice.castShadow = true;
  group.add(cornice);

  // Hollow 4-sided limestone parapet coping around roof perimeter
  const pThick = 1.6;
  const pH = 2.2;
  for (const pz of [spec.z0 + pThick / 2, spec.z1 - pThick / 2]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, pH, pThick), limestone);
    wall.position.set(cx, h + 1.4, pz);
    group.add(wall);
  }
  for (const px of [spec.x0 + pThick / 2, spec.x1 - pThick / 2]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(pThick, pH, d + 0.8), limestone);
    wall.position.set(px, h + 1.4, cz);
    group.add(wall);
  }

  // Modillion brackets under south & west roof cornice
  for (let i = 0; i <= 12; i++) {
    const bx = spec.x0 + 1.5 + ((w - 3) * i) / 12;
    const mod = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 1.6), limestone);
    mod.position.set(bx, h - 1.8, zFront + 0.8);
    group.add(mod);
  }
  for (let i = 0; i <= 14; i++) {
    const bz = spec.z0 + 2 + ((d - 4) * i) / 14;
    const mod = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 0.9), limestone);
    mod.position.set(xWest - 0.8, h - 1.8, bz);
    group.add(mod);
  }

  // 5) Ground floor Neoclassical pilasters & 4 grand bays on South Front
  const bayCount = 4;
  const bayMargin = 3.2;
  const bayW = (w - bayMargin * 2) / bayCount;
  for (let i = 0; i <= bayCount; i++) {
    const px = spec.x0 + bayMargin + i * bayW;
    const pil = new THREE.Mesh(new THREE.BoxGeometry(1.8, baseH - 0.6, 1.4), limestone);
    pil.position.set(px, baseH / 2, zFront + 0.4);
    group.add(pil);
    // Pilaster capital
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.1, 1.8), limestone);
    cap.position.set(px, baseH - 1.0, zFront + 0.5);
    group.add(cap);
  }


  const addHollowBronzeFrame = (parent: THREE.Group, x: number, y: number, z: number, fw: number, fh: number, fd: number) => {
    const t = 0.55;
    const top = new THREE.Mesh(new THREE.BoxGeometry(fw, t, fd), darkBronze);
    top.position.set(x, y + fh / 2 - t / 2, z);
    parent.add(top);
    const bot = new THREE.Mesh(new THREE.BoxGeometry(fw, t, fd), darkBronze);
    bot.position.set(x, y - fh / 2 + t / 2, z);
    parent.add(bot);
    const left = new THREE.Mesh(new THREE.BoxGeometry(t, fh, fd), darkBronze);
    left.position.set(x - fw / 2 + t / 2, y, z);
    parent.add(left);
    const right = new THREE.Mesh(new THREE.BoxGeometry(t, fh, fd), darkBronze);
    right.position.set(x + fw / 2 - t / 2, y, z);
    parent.add(right);
  };

  for (let b = 0; b < bayCount; b++) {
    const bx = spec.x0 + bayMargin + (b + 0.5) * bayW;
    if (b === 1) {
      // Main recessed bronze/wood bank entrance (Bay 2, left-of-center as in Street View)
      addHollowBronzeFrame(group, bx, 6.2, zFront - 0.47, bayW - 3.6, 11.4, 0.9);
      addFlatPhotographicWindow(group, spec.id, bx, 6.2, zFront - 0.40, bayW - 4.6, 10.6, nightGlows, {
        isBank: true,
        showLettering: false,
        parallaxDepth: 4.5,
        uvRange: [b / bayCount, (b + 1) / bayCount],
        sideSlot: 'left',
        with3DRoom: true,
      });
    } else {
      // Tall recessed limestone-framed formal bank windows set high over stone bulkhead
      addHollowBronzeFrame(group, bx, 8.2, zFront - 0.47, bayW - 2.6, 10.2, 0.8);
      addFlatPhotographicWindow(group, spec.id, bx, 8.2, zFront - 0.40, bayW - 3.6, 9.4, nightGlows, {
        isBank: true,
        showLettering: true,
        parallaxDepth: 4.5,
        uvRange: [b / bayCount, (b + 1) / bayCount],
        sideSlot: b % 2 === 0 ? 'left' : 'right',
        with3DRoom: true,
      });
    }
  }

  // Carved cream terra-cotta entablature frieze: "FIRST • NATIONAL • BANK •"
  // Centered between flanking vertical triglyph brackets and circular metope medallions,
  // right beneath the dentil row and projecting mutule cornice blocks.
  const entabW = w - 0.6;
  const friezeW = Math.min(w - 11.2, 34.0);
  const friezeH = 2.55;
  const friezeY = baseH + 0.72;
  const friezeZ = zFront + 0.72;

  // Full-width cream terra-cotta entablature backing band
  const friezeBand = new THREE.Mesh(new THREE.BoxGeometry(entabW, friezeH, 0.85), limestone);
  friezeBand.position.set(cx, friezeY, friezeZ);
  friezeBand.castShadow = true;
  friezeBand.receiveShadow = true;
  group.add(friezeBand);

  // Lower architrave molding + upper cornice lip
  const lipBot = new THREE.Mesh(new THREE.BoxGeometry(entabW + 0.55, 0.32, 1.15), limestone);
  lipBot.position.set(cx, friezeY - friezeH / 2 - 0.12, friezeZ + 0.14);
  lipBot.castShadow = true;
  group.add(lipBot);

  const lipTop = new THREE.Mesh(new THREE.BoxGeometry(entabW + 0.9, 0.42, 1.48), limestone);
  lipTop.position.set(cx, friezeY + friezeH / 2 + 0.48, friezeZ + 0.30);
  lipTop.castShadow = true;
  group.add(lipTop);

  // Dentil row directly beneath the projecting cornice lip
  const dentilGeo = new THREE.BoxGeometry(0.28, 0.28, 0.32);
  for (let dx = -entabW / 2 + 0.7; dx <= entabW / 2 - 0.7; dx += 0.68) {
    const dent = new THREE.Mesh(dentilGeo, limestone);
    dent.position.set(cx + dx, friezeY + friezeH / 2 + 0.14, friezeZ + 0.56);
    group.add(dent);
  }

  // Projecting mutule cornice blocks along the top entablature overhang
  const mutuleGeo = new THREE.BoxGeometry(1.05, 0.24, 0.62);
  for (let mx = -entabW / 2 + 1.4; mx <= entabW / 2 - 1.4; mx += 2.72) {
    const mut = new THREE.Mesh(mutuleGeo, limestone);
    mut.position.set(cx + mx, friezeY + friezeH / 2 + 0.36, friezeZ + 0.72);
    group.add(mut);
  }

  // Flanking vertical triglyph brackets + circular metope medallions on left & right of frieze panel
  const triglyphBarGeo = new THREE.BoxGeometry(0.20, friezeH - 0.24, 0.22);
  const medallionOuterGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.20, 18);
  const medallionInnerGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.26, 16);
  for (const side of [-1, 1] as const) {
    // Inner triglyph bracket right next to the carved lettering panel
    const txInner = cx + side * (friezeW / 2 + 0.75);
    for (const barOff of [-0.30, 0, 0.30]) {
      const bar = new THREE.Mesh(triglyphBarGeo, limestone);
      bar.position.set(txInner + barOff, friezeY, friezeZ + 0.48);
      group.add(bar);
    }
    // Circular metope medallion centered between inner & outer triglyphs
    const mxMed = cx + side * (friezeW / 2 + 2.75);
    const medOut = new THREE.Mesh(medallionOuterGeo, limestone);
    medOut.rotation.x = Math.PI / 2;
    medOut.position.set(mxMed, friezeY, friezeZ + 0.46);
    group.add(medOut);
    const medIn = new THREE.Mesh(medallionInnerGeo, limestone);
    medIn.rotation.x = Math.PI / 2;
    medIn.position.set(mxMed, friezeY, friezeZ + 0.49);
    group.add(medIn);
    // Outer corner triglyph bracket
    const txOuter = cx + side * (friezeW / 2 + 4.75);
    for (const barOff of [-0.30, 0, 0.30]) {
      const bar = new THREE.Mesh(triglyphBarGeo, limestone);
      bar.position.set(txOuter + barOff, friezeY, friezeZ + 0.48);
      group.add(bar);
    }
  }

  // Lightweight incised classical serif frieze texture: "FIRST • NATIONAL • BANK •"
  const fw = LEAN_MOBILE ? 512 : 1024;
  const fh = LEAN_MOBILE ? 64 : 128;
  const fc = document.createElement('canvas');
  fc.width = fw;
  fc.height = fh;
  const fctx = fc.getContext('2d')!;
  const fg = fctx.createLinearGradient(0, 0, 0, fh);
  fg.addColorStop(0, '#ebe0cc');
  fg.addColorStop(0.5, '#dfd1b8');
  fg.addColorStop(1, '#cfc0a4');
  fctx.fillStyle = fg;
  fctx.fillRect(0, 0, fw, fh);

  // Subtle cream terra-cotta stone speckle
  for (let i = 0; i < (LEAN_MOBILE ? 500 : 1400); i++) {
    const sx = (i * 73.13) % fw;
    const sy = (i * 29.71) % fh;
    fctx.fillStyle = i % 2 === 0 ? 'rgba(255,250,238,0.18)' : 'rgba(105,88,64,0.10)';
    fctx.fillRect(sx, sy, 1.5, 1.5);
  }

  // Draw generously tracked uppercase classical serif letters + carved circular dots
  const tokens: Array<{ type: 'word'; text: string } | { type: 'dot' }> = [
    { type: 'word', text: 'FIRST' },
    { type: 'dot' },
    { type: 'word', text: 'NATIONAL' },
    { type: 'dot' },
    { type: 'word', text: 'BANK' },
    { type: 'dot' },
  ];
  const fontSize = Math.round(fh * 0.48);
  const tracking = fw * 0.0085;
  const dotSpace = fw * 0.036;
  const dotR = Math.max(2.6, fh * 0.055);
  fctx.font = `600 ${fontSize}px Georgia, "Times New Roman", serif`;
  fctx.textAlign = 'center';
  fctx.textBaseline = 'middle';

  const measureWord = (word: string) => {
    let total = 0;
    for (let i = 0; i < word.length; i++) {
      total += fctx.measureText(word[i]).width + (i < word.length - 1 ? tracking : 0);
    }
    return total;
  };
  let totalW = 0;
  for (let i = 0; i < tokens.length; i++) {
    const tk = tokens[i];
    totalW += tk.type === 'word' ? measureWord(tk.text) : dotSpace;
  }
  const cy = fh * 0.52;
  const ox = Math.max(1.2, fh * 0.022);

  const drawFriezePass = (dx: number, dy: number, fill: string) => {
    fctx.fillStyle = fill;
    let x = (fw - totalW) / 2;
    for (const tk of tokens) {
      if (tk.type === 'word') {
        for (let i = 0; i < tk.text.length; i++) {
          const ch = tk.text[i];
          const cw = fctx.measureText(ch).width;
          fctx.fillText(ch, x + cw / 2 + dx, cy + dy);
          x += cw + (i < tk.text.length - 1 ? tracking : 0);
        }
      } else {
        fctx.beginPath();
        fctx.arc(x + dotSpace / 2 + dx, cy + dy, dotR, 0, Math.PI * 2);
        fctx.fill();
        x += dotSpace;
      }
    }
  };
  // Incised V-cut chisel shadow (upper-left) + sunlit lip (lower-right) + warm recessed stone core
  drawFriezePass(-ox, -ox, 'rgba(54,42,28,0.82)');
  drawFriezePass(ox * 0.9, ox * 0.9, 'rgba(255,249,236,0.78)');
  drawFriezePass(0, 0, '#5a4935');

  const friezeTex = new THREE.CanvasTexture(fc);
  friezeTex.colorSpace = THREE.SRGBColorSpace;
  if (LEAN_MOBILE) {
    friezeTex.generateMipmaps = false;
    friezeTex.minFilter = THREE.LinearFilter;
  } else {
    friezeTex.anisotropy = 8;
  }

  const friezeFace = new THREE.Mesh(
    new THREE.PlaneGeometry(friezeW - 0.3, friezeH - 0.24),
    new THREE.MeshStandardMaterial({
      map: friezeTex,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );
  friezeFace.position.set(cx, friezeY, friezeZ + 0.44);
  group.add(friezeFace);

  // Helper to add a paired window bay on South or West facade
  const addPairedBay = (
    axis: 'south' | 'west',
    pos: number,
    y: number,
    isFloor2: boolean,
  ) => {
    const bg = new THREE.Group();
    if (axis === 'south') {
      bg.position.set(pos, y, zFront - 0.15);
    } else {
      bg.position.set(xWest + 0.15, y, pos);
      bg.rotation.y = -Math.PI / 2;
    }

    const pw = axis === 'south' ? 3.1 : 4.9;
    const ph = isFloor2 ? 8.2 : 7.6;
    const gap = axis === 'south' ? 0.55 : 0.7;
    const totalW = pw * 2 + gap;

    // Dark recessed window box
    const reveal = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.6, ph + 0.5, 0.5), darkBronze);
    reveal.position.z = 0.1;
    bg.add(reveal);

    for (const sx of [-(pw + gap) / 2, (pw + gap) / 2]) {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), winMat);
      pane.position.set(sx, 0, 0.44);
      pane.userData.buildingId = spec.id;
      bg.add(pane);
      windows.push(pane);
    }

    // Center limestone/wood mullion
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(gap, ph + 0.2, 0.55), limestone);
    mullion.position.set(0, 0, 0.28);
    bg.add(mullion);

    // Limestone sill
    const sill = new THREE.Mesh(new THREE.BoxGeometry(totalW + 1.5, 0.65, 0.9), limestone);
    sill.position.set(0, -ph / 2 - 0.3, 0.38);
    bg.add(sill);

    if (isFloor2) {
      // Floor 2 prominent limestone classical surround & cornice cap (matching Street View!)
      const cap = new THREE.Mesh(new THREE.BoxGeometry(totalW + 2.4, 1.2, 1.2), limestone);
      cap.position.set(0, ph / 2 + 0.65, 0.48);
      bg.add(cap);
      for (const sideX of [-(totalW / 2 + 0.65), totalW / 2 + 0.65]) {
        const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.95, ph + 1.2, 0.85), limestone);
        jamb.position.set(sideX, 0, 0.34);
        bg.add(jamb);
      }
    } else {
      // Crisp limestone lintel
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(totalW + 1.2, 0.75, 0.7), limestone);
      lintel.position.set(0, ph / 2 + 0.4, 0.34);
      bg.add(lintel);
    }

    group.add(bg);
  };

  // Floors 2..6 paired windows on South Front (4 bays x 5 upper floors)
  const floorYs = [22.8, 34.0, 45.2, 56.4, 69.8];
  for (let f = 0; f < floorYs.length; f++) {
    for (let b = 0; b < bayCount; b++) {
      const bx = spec.x0 + bayMargin + (b + 0.5) * bayW;
      addPairedBay('south', bx, floorYs[f], f === 0);
    }
  }

  // Exposed West Side (facing North Main St): ground floor limestone windows + 4 paired bays on Floors 2..6
  const westBayCount = 4;
  const westBayW = (d - 10) / westBayCount;
  for (let b = 0; b < westBayCount; b++) {
    const bz = spec.z0 + 5 + (b + 0.5) * westBayW;
    const westWinGroup = new THREE.Group();
    westWinGroup.position.set(xWest + 0.55, 8.2, bz);
    westWinGroup.rotation.y = -Math.PI / 2;
    addHollowBronzeFrame(westWinGroup, 0, 0, 0.2, westBayW - 4.2, 9.6, 0.8);
    addFlatPhotographicWindow(westWinGroup, spec.id, 0, 0, 0.35, westBayW - 5.2, 8.8, nightGlows, {
      isBank: true,
      showLettering: true,
      parallaxDepth: 4.5,
      uvRange: [b / westBayCount, (b + 1) / westBayCount],
      sideSlot: b % 2 === 0 ? 'left' : 'right',
      with3DRoom: true,
    });
    group.add(westWinGroup);

    for (let f = 0; f < floorYs.length; f++) {
      addPairedBay('west', bz, floorYs[f], f === 0);
    }
  }

  // Solid limestone infill between the ground-floor openings: the 1st-floor lobby wall is recessed
  // 4.8 ft behind the corner piers, so without these panels the gaps beside each bronze frame opened
  // straight into the showcase rooms when viewed obliquely. Panels sit flush with the outer stone plane.
  const addInfill = (axis: 'south' | 'west', a0: number, a1: number, y0: number, y1: number) => {
    if (a1 - a0 < 0.05) return;
    const len = a1 - a0;
    const m = axis === 'south'
      ? new THREE.Mesh(stoneBox(len, y1 - y0, bankRecess), limestone)
      : new THREE.Mesh(stoneBox(bankRecess, y1 - y0, len), limestone);
    if (axis === 'south') m.position.set((a0 + a1) / 2, (y0 + y1) / 2, zFront - bankRecess / 2);
    else m.position.set(xWest + bankRecess / 2, (y0 + y1) / 2, (a0 + a1) / 2);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  };
  {
    // South front: openings are the hollow bronze frames (depth 0.9 entrance / 0.8 windows)
    const spans: Array<[number, number]> = [];
    for (let b = 0; b < bayCount; b++) {
      const bx = spec.x0 + bayMargin + (b + 0.5) * bayW;
      const fw = b === 1 ? bayW - 3.6 : bayW - 2.6;
      spans.push([bx - fw / 2, bx + fw / 2]);
    }
    let cursor = spec.x0 + 3.2; // east face of SW corner pier
    for (const [a0, a1] of spans) {
      addInfill('south', cursor, a0 + 0.05, 3.4, 12.9);
      cursor = a1 - 0.05;
    }
    addInfill('south', cursor, spec.x1 - 3.2, 3.4, 12.9); // to west face of SE corner pier
    // West flank (N. Main St.)
    const wSpans: Array<[number, number]> = [];
    for (let b = 0; b < westBayCount; b++) {
      const bz = spec.z0 + 5 + (b + 0.5) * westBayW;
      const fw = westBayW - 4.2;
      wSpans.push([bz - fw / 2, bz + fw / 2]);
    }
    let wc = spec.z0 + 5.4; // south face of NW corner pier
    for (const [a0, a1] of wSpans) {
      addInfill('west', wc, a0 + 0.05, 3.7, 12.6);
      wc = a1 - 0.05;
    }
    addInfill('west', wc, zFront, 3.7, 12.6); // continues to the SW corner (south bulkhead/pier meet it)
  }

  // 1920s Sesquicentennial photo: tall, plain light-brick east side wall rising above the
  // neighbouring 2-story stores (visible above their roofs).
  const lightSideMat = new THREE.MeshStandardMaterial({
    map: bank.brickFor(0xc9a27e),
    bumpMap: bank.brickBump,
    bumpScale: 0.12,
    roughness: 0.88,
  });
  const eastSkin = new THREE.Mesh(new THREE.PlaneGeometry(d - 1.0, h - baseH - 2.0), lightSideMat);
  eastSkin.rotation.y = Math.PI / 2;
  eastSkin.position.set(spec.x1 + 0.06, baseH + 1.2 + (h - baseH - 2.0) / 2, cz);

  // Field notes (north-square-national-bank-front.md): cream terra-cotta diamond accents on the corner piers
  for (const px of [spec.x0 + 1.45, spec.x1 - 1.45]) {
    for (const fy of [29.0, 40.2, 51.4, 62.6]) {
      const dia = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.24), limestone);
      dia.rotation.z = Math.PI / 4;
      dia.position.set(px, fy, zFront - 0.22);
      group.add(dia);
    }
  }

  // Field notes (1919 postcard in lobby poster): striped canvas awnings over the 4 West (N. Main St.) ground-floor bays
  const westAwnMat = new THREE.MeshStandardMaterial({ map: bank.awningTan, roughness: 0.78, side: THREE.DoubleSide });
  for (let b = 0; b < westBayCount; b++) {
    const bz = spec.z0 + 5 + (b + 0.5) * westBayW;
    const aw = westBayW - 3.8;
    const slope = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, aw), westAwnMat);
    slope.position.set(xWest - 2.2, 12.6, bz);
    slope.rotation.z = 0.28;
    slope.castShadow = true;
    group.add(slope);
    const val = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, aw), westAwnMat);
    val.position.set(xWest - 4.35, 11.55, bz);
    group.add(val);
  }

  // Field notes (north-square-national-bank-east-flank.md): verified east-flank segmental-arch windows
  // above the adjacent 2-story building — all restored to real 1925 glazed windows.
  const addEastFlankArch = (zPos: number, yPos: number, ww: number, wh: number) => {
    const eg = new THREE.Group();
    eg.position.set(spec.x1 + 0.24, yPos, zPos); // cleanly proud of eastSkin (+0.06)
    eg.rotation.y = Math.PI / 2;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.44, wh + 0.34, 0.28), darkBronze);
    eg.add(frame);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(ww - 0.1, wh - 0.1), winMat);
    face.position.z = 0.20;
    face.userData.buildingId = spec.id;
    windows.push(face);
    eg.add(face);
    const archCap = new THREE.Mesh(
      new THREE.CylinderGeometry((ww + 0.55) / 2, (ww + 0.55) / 2, 0.32, 10, 1, false, 0, Math.PI),
      brickMat,
    );
    archCap.rotation.z = Math.PI / 2;
    archCap.rotation.y = Math.PI / 2;
    archCap.scale.set(1, 0.36, 1);
    archCap.position.set(0, wh / 2 + 0.14, 0.12);
    eg.add(archCap);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.85, 0.48, 0.62), limestone);
    sill.position.set(0, -wh / 2 - 0.24, 0.22);
    eg.add(sill);
    group.add(eg);
  };
  // Front (south) upper floors above adjacent 2-story building (floors 3-6)
  for (const fy of [34.0, 45.2, 56.4, 69.8]) {
    addEastFlankArch(zFront - 14.0, fy, 5.2, 7.0); // wide paired glazed segmental arch
    addEastFlankArch(zFront - 27.5, fy, 3.2, 7.0); // narrower single glazed segmental arch
  }
  // Rear (north) 3 columns across floors 3, 4, 5, 6 (all open glazed 1925 segmental arches)
  for (const fy of [34.0, 45.2, 56.4, 69.8]) {
    addEastFlankArch(spec.z0 + 36.0, fy, 5.0, 7.0); // south column: wide paired glazed
    addEastFlankArch(spec.z0 + 23.0, fy, 4.4, 7.0); // center column: restored 1925 glazed arch
    addEastFlankArch(spec.z0 + 11.0, fy, 2.9, 7.0); // north column: narrow single glazed
  }
  group.add(eastSkin);

  // Classical fluted stone columns framing the ground-floor banking entrance (bay 2)
  const flutedCol = (x: number) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, baseH - 4.2, 18), limestone);
    col.position.set(x, 1.6 + (baseH - 4.2) / 2, zFront + 0.75);
    col.castShadow = true;
    group.add(col);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI - Math.PI / 2;
      const flute = new THREE.Mesh(new THREE.BoxGeometry(0.09, baseH - 5.0, 0.09), darkBronze);
      flute.position.set(x + Math.cos(a) * 0.65, 1.6 + (baseH - 4.2) / 2, zFront + 0.75 + Math.sin(a) * 0.65);
      group.add(flute);
    }
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.6, 1.8), limestone);
    colBase.position.set(x, 0.8, zFront + 0.75);
    group.add(colBase);
    const colCap = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.9, 1.9), limestone);
    colCap.position.set(x, baseH - 2.15, zFront + 0.75);
    group.add(colCap);
  };
  const entranceX = spec.x0 + bayMargin + 1.5 * bayW;
  // Field notes (north-square-national-bank-front.md): paired freestanding round fluted columns flanking center entrance
  flutedCol(entranceX - (bayW / 2 - 0.65));
  flutedCol(entranceX - (bayW / 2 - 2.35));
  flutedCol(entranceX + (bayW / 2 - 2.35));
  flutedCol(entranceX + (bayW / 2 - 0.65));
  // Low light-gray granite threshold step + classical door hood & medallion
  const graniteMat = new THREE.MeshStandardMaterial({ color: 0xbcbab4, roughness: 0.72 });
  const entryStep = new THREE.Mesh(new THREE.BoxGeometry(bayW - 1.6, 0.52, 2.8), graniteMat);
  entryStep.position.set(entranceX, 0.26, zFront + 0.9);
  group.add(entryStep);
  const doorHood = new THREE.Mesh(new THREE.BoxGeometry(bayW - 3.0, 0.85, 1.1), limestone);
  doorHood.position.set(entranceX, 12.25, zFront + 0.45);
  group.add(doorHood);
  const doorMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.3, 14), limestone);
  doorMedallion.rotation.x = Math.PI / 2;
  doorMedallion.position.set(entranceX, 13.05, zFront + 0.55);
  group.add(doorMedallion);

  // Right-hand (east bay) storefront awning on the south front, as in the 1920s bunting photo
  const bankAwnMat = new THREE.MeshStandardMaterial({ map: bank.awningDark, roughness: 0.8, side: THREE.DoubleSide });
  const rightBayX = spec.x0 + bayMargin + 3.5 * bayW;
  const awnW = bayW - 2.2;
  const awnSlope = new THREE.Mesh(new THREE.BoxGeometry(awnW, 0.2, 5.0), bankAwnMat);
  awnSlope.position.set(rightBayX, 12.4, zFront + 2.5);
  awnSlope.rotation.x = 0.28;
  awnSlope.castShadow = true;
  group.add(awnSlope);
  const awnVal = new THREE.Mesh(new THREE.BoxGeometry(awnW, 1.0, 0.14), bankAwnMat);
  awnVal.position.set(rightBayX, 11.25, zFront + 4.95);
  group.add(awnVal);

  for (const s of storefronts) s.userData.storeTheme = 'bank';

  // Projecting wrought-iron BANK blade sign on the South front near the SW corner pier (y = 14.2 ft)
  const bankBladeHolder = new THREE.Group();
  bankBladeHolder.position.set(xWest + 3.2, 0, zFront);
  addHangingBladeSign(
    bankBladeHolder,
    { title: 'BANK', subtitle: 'FIRST NATL', bg: '#1a1f28', fg: '#f4d678' },
    darkBronze,
    0,
    14.2,
    nightGlows,
  );
  group.add(bankBladeHolder);

  return { spec, group, windows, storefronts, wallMats: [brickMat, limestone], nightGlows };
}
