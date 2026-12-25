export interface Landmark {
  id: string;
  label: string;
  x: number;
  z: number;
  lookX: number;
  lookZ: number;
  yaw: number;
}

export const LANDMARKS: Landmark[] = [
  {
    id: 'courthouse',
    label: 'Courthouse Lawn',
    x: 0,
    z: 62,
    lookX: 0,
    lookZ: 0,
    yaw: Math.PI,
  },
  {
    id: 'capitol',
    label: 'Capitol Theatre',
    x: 198,
    z: 142,
    lookX: 198,
    lookZ: 176,
    yaw: 0,
  },
  {
    id: 'bank',
    label: 'North Side / First National Bank',
    x: 48,
    z: -118,
    lookX: 50,
    lookZ: -168,
    yaw: Math.PI,
  },
  {
    id: 'hudson',
    label: 'East Side / Hudson Hotel',
    x: 124,
    z: -142,
    lookX: 175,
    lookZ: -142,
    yaw: Math.PI / 2,
  },
  {
    id: 'ward',
    label: 'South Side / Ward Building',
    x: 66,
    z: 138,
    lookX: 66,
    lookZ: 182,
    yaw: 0,
  },
  {
    id: 'nolen',
    label: 'West Side / Nolen Building',
    x: -124,
    z: -146,
    lookX: -176,
    lookZ: -146,
    yaw: -Math.PI / 2,
  },
];
