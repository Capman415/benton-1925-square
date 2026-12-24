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
  /** Vintage dialogue portrait under public/portraits/. */
  portrait?: string;
  /** 'archival' = real historical photograph; 'portrait' = illustrated 1925-style portrait (not a photo of the person). */
  portraitKind?: 'archival' | 'portrait';
  /** Only visible during Golden Hour / 1925 Evening (hidden in bright daylight). */
  duskOnly?: boolean;
  /** Alternate stationary post during Golden Hour / 1925 Evening (e.g., Sheriff Watkins on the Courthouse lawn). */
  duskPos?: { x: number; z: number; y?: number; yaw: number };
}

export const NPCS: NpcSpec[] = [
  {
    id: 'sheriff',
    portrait: 'portraits/sheriff.webp',
    portraitKind: 'portrait',
    name: 'Sheriff Robert S. Watkins',
    role: 'Franklin County Sheriff · Age 64',
    x: -2.6,
    z: 54.5,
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
      [-2.6, 68],
      [-2.6, 48],
    ],
    duskPos: { x: -34, z: 96, y: 0.42, yaw: -0.16 },
  },
  {
    id: 'mayor',
    portrait: 'portraits/mayor.webp',
    portraitKind: 'archival',
    name: 'Mayor George N. Lampley',
    role: 'Mayor of Benton · Civic Plaza',
    x: 2.5,
    z: -54.5,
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
    portrait: 'portraits/saddler.webp',
    portraitKind: 'portrait',
    name: 'Charles A. Jackson',
    role: 'A. D. Jackson Saddlery Co. · South Side',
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
    portrait: 'portraits/clerk.webp',
    portraitKind: 'portrait',
    name: 'Courthouse Clerk',
    role: 'Franklin County Records · Courthouse Steps',
    x: 2.8,
    z: 53.5,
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
    portrait: 'portraits/usher.webp',
    portraitKind: 'portrait',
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
    portrait: 'portraits/miner.webp',
    portraitKind: 'portrait',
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
    portrait: 'portraits/newsboy.webp',
    portraitKind: 'portrait',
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
    portrait: 'portraits/sodajerk.webp',
    portraitKind: 'portrait',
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
  {
    id: 'librarian',
    name: 'Miss Helen S. Dickson',
    role: 'Librarian · Benton Public Library, Ward Building',
    x: 66,
    z: 162.3,
    y: 0.5,
    yaw: Math.PI,
    coat: 0x3d4a5c,
    hat: 'cloche',
    hatColor: 0x3a3246,
    dress: true,
    hairColor: 0x3a281c,
    portrait: 'portraits/librarian.webp',
    portraitKind: 'portrait',
  },
  {
    id: 'doctor',
    name: 'Dr. John B. Moore',
    role: 'Moore Hospital · First National Bank Building',
    x: 27.3,
    z: -148.0,
    y: 0.5,
    yaw: 0,
    coat: 0x33302c,
    pants: 0x2a2826,
    vest: 0x3e3a34,
    hat: 'fedora',
    hatColor: 0x2c2824,
    dress: false,
    hairColor: 0x3c3028,
    mustache: true,
    portrait: 'portraits/doctor.webp',
    portraitKind: 'portrait',
  },
  {
    id: 'birger',
    name: 'Charlie Birger',
    role: 'Shady Rest Roadhouse · Dusk Visitor',
    x: -44,
    z: 158.0,
    y: 0.5,
    yaw: Math.PI - 0.16,
    coat: 0x1a1c22,
    pants: 0x16171c,
    vest: 0x24262e,
    hat: 'fedora',
    hatColor: 0x16161a,
    dress: false,
    hairColor: 0x241d18,
    portrait: 'portraits/birger.webp',
    portraitKind: 'archival',
    duskOnly: true,
  },
];
