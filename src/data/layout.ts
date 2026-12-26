/** Courthouse-centered coordinates in feet. +X = East, +Z = South, +Y = up. */

export const LAYOUT = {
  // Courthouse island measured from the July 6, 1938 ISGS aerial (benton-square-1938-crop.jpg):
  // building fronts x=554.5..690.5, y=505..640 px; island x=580.5..659.5, y=536.5..611.5 px.
  // 79/136 of 322.8 ft = 187.5 ft; 75/135 of 322.4 ft = 179.1 ft.
  // The courthouse sits approximately at the centre of the island in that aerial.
  // The larger dashed rectangle on the 1925 Sanborn map is an 8-inch water main, not the lawn.
  lawnWest: -93.75,
  lawnEast: 93.75,
  lawnNorth: -89.55,
  lawnSouth: 89.55,
  northFront: -154.1,
  westFront: -161.6,
  eastFront: 161.2,
  southFront: 168.3,
  nMainWest: -25.6,
  nMainEast: 25.6,
  sMainWest: -25.3,
  sMainEast: 25.6,
  wMainNorth: -17.8,
  wMainSouth: 32.4,
  eMainNorth: -18.2,
  eMainSouth: 31.5,
  sidewalk: 12,
  curb: 1.2,
} as const;

export const COURTHOUSE_OUTLINE: ReadonlyArray<readonly [number, number]> = [
  [-15, -46],
  [15, -46],
  [15, -32],
  [28, -32],
  [28, -12],
  [42, -12],
  [42, 12],
  [28, 12],
  [28, 32],
  [14, 32],
  [14, 46],
  [-14, 46],
  [-14, 32],
  [-28, 32],
  [-28, 12],
  [-42, 12],
  [-42, -12],
  [-28, -12],
  [-28, -32],
  [-15, -32],
];

export type EvidenceLevel = 'A' | 'B' | 'C';
export type BuildingSide = 'north' | 'south' | 'east' | 'west' | 'center' | 'capitol';
export type MaterialKind = 'brick' | 'fireproof' | 'frame' | 'mixed';

export interface BuildingTenant {
  name: string;
  /** Suite / room number and trade, as printed in the source. */
  detail?: string;
  /** Archival source and year, e.g. "1920 Scarab". */
  source: string;
  /**
   * Which roster the tenant belongs on:
   *  - '1925' (default): confirmed in this building c. 1925
   *  - 'earlier': documented here only before 1925, or moved elsewhere before 1925
   *  - 'later': documented here only after 1925
   */
  era?: '1925' | 'earlier' | 'later';
}

export interface ArchivalPhoto {
  src: string;
  caption: string;
  /** Year or date range of the photograph / plan, e.g. "1912" or "c. 1916". */
  year?: string;
  /** Archival source, e.g. "The Prospects of Franklin County, Illinois (1912), p. 32". */
  source?: string;
}

/**
 * Normalizes a building's archival imagery: prefers `photoRefs`, and falls back to the
 * legacy single `photoRef` / `photoCaption` pair so older entries keep working.
 */
export function archivalPhotos(
  spec: Pick<BuildingSpec, 'photoRef' | 'photoCaption' | 'photoRefs'>,
): ArchivalPhoto[] {
  if (spec.photoRefs && spec.photoRefs.length > 0) return spec.photoRefs;
  if (spec.photoRef) return [{ src: spec.photoRef, caption: spec.photoCaption ?? '' }];
  return [];
}

export interface BuildingSpec {
  id: string;
  address: string;
  title: string;
  side: BuildingSide;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  stories: number;
  height: number;
  material: MaterialKind;
  occupancy: string;
  business: string;
  businessNote: string;
  /** Scannable bullet-point breakdown of historical facts for the building info card. */
  businessBullets?: string[];
  /** Optional bullet-point breakdown of architectural / source notes. */
  noteBullets?: string[];
  evidence: EvidenceLevel;
  sign: string;
  awning: boolean;
  canopy: boolean;
  brick: number;
  notes: string;
  photoRef?: string;
  /** Caption shown beneath the archival photograph in the building info card. */
  photoCaption?: string;
  /**
   * Archival photographs / measured plans shown in the building info card gallery.
   * When present, these are shown instead of the legacy single `photoRef`.
   */
  photoRefs?: ArchivalPhoto[];
  /** Verified upstairs / interior tenants, each with its archival source and year. */
  tenants?: BuildingTenant[];
  /** Short source note shown under the tenant roster heading. */
  tenantSource?: string;
  /**
   * Verified post-1925 fate of this building. Shown only inside a collapsed
   * "After 1925" section on the building card, never in NPC speech.
   */
  after1925?: string[];
}

export function evidenceLabel(level: EvidenceLevel): string {
  if (level === 'A') return 'Photo-Verified';
  if (level === 'B') return 'Sanborn + Business Roster';
  return 'Sanborn Footprint + Period Infill';
}

export function evidenceColor(level: EvidenceLevel): number {
  if (level === 'A') return 0xd4a017;
  if (level === 'B') return 0x3d7ea6;
  return 0xb08968;
}
