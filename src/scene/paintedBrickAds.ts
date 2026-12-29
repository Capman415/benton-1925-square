import * as THREE from 'three';
import { assetUrl } from '../assetUrl';
import { downscaleTextureForMobile, LEAN_MOBILE, TIER_BUDGET } from './deviceProfile';

/**
 * 1925 painted-brick side-wall advertisements, styled after Christopher's photo of the
 * Howard & Casey Wholesale Grocers warehouse in Benton. Every sign is audited to sit on
 * a 100% unobstructed brick expanse with zero overlap against windows, doors, or trim.
 */

export interface PaintedBrickAdSpec {
  id: string;
  building: string;
  wall: string;
  /** Pre-rendered sign artwork (or 'procedural:coca-cola' for weathered 1920s Coca-Cola mural). */
  texture: string;
  /** World-space placement of the decal center. */
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
}

export const PAINTED_BRICK_ADS: PaintedBrickAdSpec[] = [
  {
    id: 'howard-casey',
    building: 'n301 (Rea Realty, NW corner of North Side on N. Main)',
    wall: 'east return wall facing North Main Street (unobstructed ground-floor brick well below 2nd-floor arched windows)',
    texture: 'signs/painted-brick-howard-casey.webp',
    position: [-25.6 + 0.12, 5.4, -175.0],
    rotationY: Math.PI / 2,
    width: 19.5,
    height: 7.4,
  },
  {
    id: 'campbell',
    building: 'e1106 (1106 East Side bank, corner on E. Main)',
    wall: 'north return wall facing East Main Street (unobstructed blind brick)',
    texture: 'signs/painted-brick-campbell.webp',
    position: [216.5, 15.6, 31.5 - 0.1],
    rotationY: Math.PI,
    width: 34,
    height: 14,
  },
  {
    id: 'walker',
    building: 'w506 (506 West Side, NW corner on W. Main)',
    wall: 'south return wall facing West Main Street (west/rear blind brick clear of 2nd-floor windows)',
    texture: 'signs/painted-brick-walker.webp',
    position: [-219, 15.6, -17.8 + 0.1],
    rotationY: 0,
    width: 28,
    height: 13,
  },
  {
    id: 'coca-cola-1925',
    building: 'e1101 (I.O.O.F. 1886 Building, SE corner facing Capitol Park)',
    wall: 'south blind ground-floor brick wall (100% unobstructed below 2nd-floor windows)',
    texture: 'procedural:coca-cola',
    position: [185.0, 6.6, 151.3 + 0.14],
    rotationY: 0,
    width: 25,
    height: 8.6,
  },
];

const loader = new THREE.TextureLoader();

function loadSignTexture(path: string): THREE.Texture {
  if (path === 'procedural:coca-cola') return createCocaColaBrickTexture();
  const tex = loader.load(assetUrl(path), (loaded) => { if (LEAN_MOBILE) downscaleTextureForMobile(loaded, TIER_BUDGET.signTexDim); });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Authentic weathered 1920s painted-on-brick "Drink Coca-Cola" advertisement:
 * classic vintage red banner, aged cream double pinstripe border, dark bottle-green
 * lower ribbon, flowing script lettering, and brick-mortar weathering knockouts so
 * the real PBR red brick and mortar lines show through the paint.
 */
function createCocaColaBrickTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 368;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  // Soft outer aged-cream painted backing margin
  ctx.fillStyle = 'rgba(235, 222, 194, 0.86)';
  ctx.fillRect(16, 14, W - 32, H - 28);

  // Classic 1920s Coca-Cola crimson-red painted brick field
  const bg = ctx.createLinearGradient(0, 24, 0, H - 24);
  bg.addColorStop(0, 'rgba(166, 30, 25, 0.90)');
  bg.addColorStop(0.55, 'rgba(150, 25, 22, 0.88)');
  bg.addColorStop(1, 'rgba(128, 22, 20, 0.90)');
  ctx.fillStyle = bg;
  ctx.fillRect(28, 26, W - 56, H - 52);

  // Dark bottle-green lower tagline ribbon
  ctx.fillStyle = 'rgba(24, 58, 38, 0.90)';
  ctx.fillRect(28, H - 88, W - 56, 62);

  // Double aged-cream vintage pinstripe border
  ctx.strokeStyle = 'rgba(242, 232, 204, 0.90)';
  ctx.lineWidth = 6;
  ctx.strokeRect(38, 36, W - 76, H - 72);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 46, W - 96, H - 92);

  // Corner ornaments
  for (const [cx, cy] of [
    [60, 58],
    [W - 60, 58],
    [60, H - 58],
    [W - 60, H - 58],
  ] as const) {
    ctx.fillStyle = 'rgba(242, 232, 204, 0.85)';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // "Drink" lead-in script above-left
  ctx.save();
  ctx.fillStyle = 'rgba(248, 240, 218, 0.94)';
  ctx.shadowColor = 'rgba(42, 10, 8, 0.55)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 3;
  ctx.font = 'italic 700 44px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Drink', 102, 92);

  // Classic flowing Spencerian-inspired "Coca-Cola" center script
  ctx.font = 'italic 700 132px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('Coca-Cola', W / 2 + 22, 178);

  // Signature sweeping ribbon flourish beneath "Coca-Cola"
  ctx.strokeStyle = 'rgba(248, 240, 218, 0.90)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(212, 236);
  ctx.bezierCurveTo(360, 258, 650, 214, 822, 240);
  ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(260, 250);
  ctx.bezierCurveTo(410, 266, 610, 234, 768, 252);
  ctx.stroke();

  // Period tagline in dark-green lower ribbon
  ctx.shadowBlur = 2;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1;
  ctx.font = '700 28px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(244, 234, 204, 0.92)';
  ctx.fillText('DELICIOUS  AND  REFRESHING   ·   5¢', W / 2, H - 56);
  ctx.restore();

  // Weathering pass: knock out subtle brick-mortar courses & sun-faded speckles so underlying brick shows through
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  // Horizontal mortar courses
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  for (let y = 0; y < H; y += 16) {
    ctx.fillRect(0, y, W, 2.2);
  }
  // Staggered vertical mortar joints
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let row = 0; row * 16 < H; row++) {
    const off = (row % 2) * 24;
    for (let x = off; x < W; x += 48) {
      ctx.fillRect(x, row * 16, 2, 16);
    }
  }
  // Natural aged paint-flake speckles (deterministic pseudo-random)
  for (let i = 0; i < 650; i++) {
    const rx = ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1;
    const ry = ((Math.sin(i * 311.7) * 43758.5453) % 1 + 1) % 1;
    const rad = 1.5 + (i % 5) * 1.1;
    ctx.fillStyle = `rgba(0, 0, 0, ${0.10 + (i % 4) * 0.05})`;
    ctx.fillRect(rx * W, ry * H, rad * 1.8, rad);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function buildPaintedBrickAds(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'painted-brick-ads-1925';
  for (const spec of PAINTED_BRICK_ADS) {
    const mat = new THREE.MeshStandardMaterial({
      map: loadSignTexture(spec.texture),
      transparent: true,
      roughness: 0.92,
      metalness: 0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.width, spec.height), mat);
    mesh.position.set(...spec.position);
    mesh.rotation.y = spec.rotationY;
    mesh.name = `painted-brick-ad-${spec.id}`;
    mesh.userData.paintedBrickAd = spec.id;
    group.add(mesh);
  }
  return group;
}
