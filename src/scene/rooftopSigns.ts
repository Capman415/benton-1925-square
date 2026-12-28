import * as THREE from 'three';

/**
 * 1919–1920 Square rooftop parapet signboards, adapted from the framed multi-panel
 * boards on the Benton Hardware & Furniture Co. front (Franklin County War History, p. 320)
 * and the wide cornice lettering of A. D. Jackson Saddlery (p. 309).
 *
 * Boards sit on the front parapet, above the coping, with short rear braces down to the roof.
 * Lettering names only documented April 1925 Square tenants.
 */

interface RooftopBoard {
  id: string;
  panels: string[];
  side: 'west' | 'east' | 'north' | 'south';
  along: number;
  width: number;
  height: number;
  buildingHeight: number;
  /** Extra rise so the board clears a raised parapet (Campbell front). */
  lift?: number;
  bg: string;
  fg: string;
}

const WF = -161.6;
const EF = 161.2;
const NF = -154.1;
const SF = 168.3;

// All 7 unproven extrapolated rooftop parapet signboards removed (Dec 28, 2026)
// so only historically verified signage and real engraved building stonework remain on the Square.
const BOARDS: RooftopBoard[] = [];

function boardTexture(panels: string[], bg: string, fg: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 220;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  const n = panels.length;
  const gap = 10;
  const panelW = (c.width - gap * (n + 1)) / n;
  for (let i = 0; i < n; i++) {
    const x = gap + i * (panelW + gap);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 8;
    ctx.strokeRect(x, 12, panelW, c.height - 24);
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 10, 22, panelW - 20, c.height - 44);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = panels[i];
    const size = text.length > 18 ? 52 : text.length > 12 ? 64 : 78;
    ctx.font = 'bold ' + size + 'px Georgia, "Times New Roman", serif';
    ctx.fillText(text, x + panelW / 2, c.height / 2 + 2, panelW - 36);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function frontPlacement(side: RooftopBoard['side'], along: number, out: number): { x: number; z: number; rotY: number } {
  if (side === 'west') return { x: WF + out, z: along, rotY: Math.PI / 2 };
  if (side === 'east') return { x: EF - out, z: along, rotY: -Math.PI / 2 };
  if (side === 'north') return { x: along, z: NF + out, rotY: 0 };
  return { x: along, z: SF - out, rotY: Math.PI };
}

export function buildRooftopSignboards(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'rooftop-parapet-signboards-1920';
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3a2c22, roughness: 0.7 });
  const braceMat = new THREE.MeshStandardMaterial({ color: 0x2c241c, roughness: 0.75 });

  for (const spec of BOARDS) {
    const holder = new THREE.Group();
    holder.name = 'rooftop-sign-' + spec.id;
    const place = frontPlacement(spec.side, spec.along, 0.42);
    const y = spec.buildingHeight + 1.25 + spec.height / 2 + (spec.lift ?? 0);
    holder.position.set(place.x, y, place.z);
    holder.rotation.y = place.rotY;

    const face = new THREE.MeshStandardMaterial({ map: boardTexture(spec.panels, spec.bg, spec.fg), roughness: 0.62 });
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width, spec.height, 0.28),
      [frameMat, frameMat, frameMat, frameMat, face, frameMat],
    );
    board.castShadow = true;
    holder.add(board);

    for (const sx of [-spec.width * 0.32, spec.width * 0.32]) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.16, spec.height * 0.85, 0.16), braceMat);
      brace.position.set(sx, -spec.height * 0.15, -1.15);
      brace.rotation.x = -0.55;
      holder.add(brace);
    }
    group.add(holder);
  }
  return group;
}
