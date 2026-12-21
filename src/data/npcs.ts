export interface NpcSpec {
  id: string;
  name: string;
  role: string;
  x: number;
  z: number;
  yaw: number;
  coat: number;
  hat: 'boater' | 'cap' | 'none';
  dress: boolean;
}

export const NPCS: NpcSpec[] = [
  {
    id: 'usher',
    name: 'Capitol Theatre Usher',
    role: 'Capitol Theatre',
    x: 188,
    z: 156,
    yaw: Math.PI,
    coat: 0x2c3a4a,
    hat: 'cap',
    dress: false,
  },
  {
    id: 'campbell',
    name: 'Hardware Clerk',
    role: 'W. E. Campbell, 1101',
    x: 148,
    z: 142,
    yaw: Math.PI / 2,
    coat: 0x4a3a2a,
    hat: 'boater',
    dress: false,
  },
  {
    id: 'teller',
    name: 'Bank Teller',
    role: 'First National Bank',
    x: 18,
    z: -148,
    yaw: Math.PI,
    coat: 0x2a2a32,
    hat: 'boater',
    dress: false,
  },
  {
    id: 'librarian',
    name: 'Library Clerk',
    role: 'Ward Building Library',
    x: 58,
    z: 160,
    yaw: 0,
    coat: 0x5a3a48,
    hat: 'none',
    dress: true,
  },
  {
    id: 'nolen',
    name: 'West Side Merchant',
    role: 'Nolen Building',
    x: -148,
    z: -146,
    yaw: -Math.PI / 2,
    coat: 0x3a3a28,
    hat: 'boater',
    dress: false,
  },
  {
    id: 'newsboy',
    name: 'Benton Evening News',
    role: 'Newsboy, courthouse steps',
    x: 8,
    z: 46,
    yaw: 0.2,
    coat: 0x3a4a5a,
    hat: 'cap',
    dress: false,
  },
];
