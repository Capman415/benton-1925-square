import * as THREE from 'three';
import { assetUrl } from '../assetUrl';

/**
 * 1925 painted-brick side-wall advertisements, styled after Christopher's photo of the
 * Howard & Casey Wholesale Grocers warehouse in Benton. Each sign has its own 1920s
 * sign-painter ("walldog") identity: distinct period typography, layout and palette.
 *
 * Font reliability: the lettering is pre-rendered offline (Python/Pillow) with real
 * open-license period fonts (Oswald, Alfa Slab One, Ultra, Yellowtail, Limelight,
 * Playfair Display, Josefin Sans) into transparent .webp artwork in public/signs/.
 * The browser never lays out text for these signs, so Safari and Chromium show the
 * exact same lettering with no font fallback and no font-loading flicker.
 */

export interface PaintedBrickAdSpec {
  id: string;
  building: string;
  wall: string;
  /** Pre-rendered sign artwork (transparent background; brick shows through the paint). */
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
    building: 'n301 (Rea Realty, NE corner of North Side on N. Main)',
    wall: 'east return wall facing North Main Street',
    texture: 'signs/painted-brick-howard-casey.webp',
    position: [-26.6 + 0.1, 15.8, -174.5],
    rotationY: Math.PI / 2,
    width: 32,
    height: 15,
  },
  {
    id: 'campbell',
    building: 'e1106 (1106 East Side bank, corner on E. Main)',
    wall: 'north return wall facing East Main Street',
    texture: 'signs/painted-brick-campbell.webp',
    position: [216.5, 15.6, 31.5 - 0.1],
    rotationY: Math.PI,
    width: 34,
    height: 14,
  },
  {
    id: 'jackson',
    building: 'w601 (Hart Building, SW corner on W. Main)',
    wall: 'north return wall facing West Main Street',
    texture: 'signs/painted-brick-jackson.webp',
    position: [-218.5, 15.8, 32.4 - 0.1],
    rotationY: Math.PI,
    width: 24,
    height: 12,
  },
  {
    id: 'walker',
    building: 'w506 (506 West Side, NW corner on W. Main)',
    wall: 'south return wall facing West Main Street (west/rear portion)',
    texture: 'signs/painted-brick-walker.webp',
    position: [-219, 15.6, -17.8 + 0.1],
    rotationY: 0,
    width: 28,
    height: 13,
  },
];

const loader = new THREE.TextureLoader();

function loadSignTexture(path: string): THREE.Texture {
  const tex = loader.load(assetUrl(path));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function buildPaintedBrickAds(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'painted-brick-ads-1925';
  for (const spec of PAINTED_BRICK_ADS) {
    const mat = new THREE.MeshStandardMaterial({
      map: loadSignTexture(spec.texture),
      transparent: true,
      roughness: 0.9,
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
