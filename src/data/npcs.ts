export type HatStyle = 'boater' | 'fedora' | 'cap' | 'cloche' | 'sodacap' | 'ushercap' | 'none';

export interface NpcSpec {
  id: string;
  name: string;
  role: string;
  x: number;
  z: number;
  y?: number; // sidewalk surface elevation (defaults to 0.50 storefront walk, 0.42 courthouse walk)
  yaw: number;
  coat: number;
  pants?: number;
  vest?: number;
  hat: HatStyle;
  hatColor?: number;
  dress: boolean;
  apron?: 'leather' | 'white';
  badge?: boolean;
  paperBag?: boolean;
  hairColor?: number;
  mustache?: boolean;
  goldTrim?: boolean;
  patrol?: ReadonlyArray<readonly [number, number]>;
}

export const NPCS: NpcSpec[] = [
  {
    id: 'sheriff',
    name: 'Sheriff Robert S. Watkins',
    role: 'Franklin County Sheriff · Age 64',
    x: -2.6,
    z: 48,
    y: 0.42,
    yaw: 0.15,
    coat: 0x242830,
    pants: 0x1c1e24,
    vest: 0x2e323c,
    hat: 'fedora',
    hatColor: 0x22201e,
    dress: false,
    badge: true,
    hairColor: 0xd0d0cc,
    mustache: true,
    patrol: [
      [-2.6, 48],
      [-2.6, 62],
      [-2.6, 48],
    ],
  },
  {
    id: 'mayor',
    name: 'Mayor George N. Lampley',
    role: 'Mayor of Benton · Civic Plaza',
    x: 2.5,
    z: -48,
    y: 0.42,
    yaw: Math.PI - 0.15,
    coat: 0x2a3342,
    pants: 0x222936,
    vest: 0x3b4454,
    hat: 'boater',
    dress: false,
    hairColor: 0x5c4a3a,
    patrol: [
      [2.5, -48],
      [2.5, -62],
      [2.5, -48],
    ],
  },
  {
    id: 'saddler',
    name: 'A. D. Jackson Harness Maker',
    role: 'Saddle & Harness Shop · South Side',
    x: -82,
    z: 162.3,
    y: 0.5,
    yaw: Math.PI,
    coat: 0xd8cdb8, // rolled shirtsleeves
    pants: 0x3c3024,
    hat: 'cap',
    hatColor: 0x4b3828,
    dress: false,
    apron: 'leather',
    hairColor: 0x4a3525,
  },
  {
    id: 'clerk',
    name: 'Courthouse Clerk',
    role: 'Franklin County Records · Courthouse Steps',
    x: 2.8,
    z: 46,
    y: 0.42,
    yaw: -0.2,
    coat: 0x3e3a34,
    pants: 0x2d2a26,
    vest: 0x524c42,
    hat: 'boater',
    dress: false,
    hairColor: 0x4a3c2e,
  },
  {
    id: 'usher',
    name: 'Capitol Theatre Usher',
    role: 'Capitol Theatre · Southeast Block',
    x: 194,
    z: 162.3,
    y: 0.5,
    yaw: Math.PI,
    coat: 0x622026,
    pants: 0x28181a,
    hat: 'ushercap',
    hatColor: 0x622026,
    dress: false,
    goldTrim: true,
    hairColor: 0x2a2018,
  },
  {
    id: 'miner',
    name: 'Off-Shift Coal Miner',
    role: 'Franklin County Shaft Mines · West Side',
    x: -155.6,
    z: -62,
    y: 0.5,
    yaw: Math.PI / 2,
    coat: 0x524c44,
    pants: 0x2e2c2a,
    vest: 0x36322c,
    hat: 'cap',
    hatColor: 0x2f2d2a,
    dress: false,
    hairColor: 0x382c22,
    patrol: [
      [-155.6, -62],
      [-155.6, -96],
      [-155.6, -62],
    ],
  },
  {
    id: 'newsboy',
    name: 'Benton Evening News Paperboy',
    role: 'Benton Evening News · Square Corner',
    x: 32,
    z: 162.3,
    y: 0.5,
    yaw: Math.PI - 0.3,
    coat: 0x4b5866,
    pants: 0x34383d,
    hat: 'cap',
    hatColor: 0x463c32,
    dress: false,
    paperBag: true,
    hairColor: 0x5a3e28,
  },
  {
    id: 'sodajerk',
    name: 'Abney Drug Soda Jerk',
    role: 'Abney Drug Co. · Northeast Corner',
    x: 170,
    z: -148.0,
    y: 0.5,
    yaw: 0,
    coat: 0xf2eee4,
    pants: 0x242428,
    hat: 'sodacap',
    dress: false,
    apron: 'white',
    hairColor: 0x3a281c,
  },
];
