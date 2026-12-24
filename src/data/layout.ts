/** Courthouse-centered coordinates in feet. +X = East, +Z = South, +Y = up. */

export const LAYOUT = {
  lawnWest: -130.5,
  lawnEast: 129.8,
  lawnNorth: -123.7,
  lawnSouth: 142.6,
  northFront: -154.1,
  westFront: -161.6,
  eastFront: 161.2,
  southFront: 168.3,
  nMainWest: -26.6,
  nMainEast: -2.6,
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
  evidence: EvidenceLevel;
  sign: string;
  awning: boolean;
  canopy: boolean;
  brick: number;
  notes: string;
  photoRef?: string;
  /** Caption shown beneath the archival photograph in the building info card. */
  photoCaption?: string;
  /** Verified upstairs / interior tenants, each with its archival source and year. */
  tenants?: BuildingTenant[];
  /** Short source note shown under the tenant roster heading. */
  tenantSource?: string;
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
