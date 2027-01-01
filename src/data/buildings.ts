import { LAYOUT, type ArchivalPhoto, type BuildingSpec } from './layout';
import { assetUrl } from '../assetUrl';

const NF = LAYOUT.northFront;
const SF = LAYOUT.southFront;
const WF = LAYOUT.westFront;
const EF = LAYOUT.eastFront;

function north(
  partial: Omit<BuildingSpec, 'side' | 'z0' | 'z1'> & { depth?: number; setback?: number },
): BuildingSpec {
  const depth = partial.depth ?? 72;
  const setback = partial.setback ?? 0;
  const { depth: _d, setback: _s, ...rest } = partial;
  return { ...rest, side: 'north', z1: NF - setback, z0: NF - setback - depth };
}

function south(
  partial: Omit<BuildingSpec, 'side' | 'z0' | 'z1'> & { depth?: number },
): BuildingSpec {
  const depth = partial.depth ?? 78;
  const { depth: _d, ...rest } = partial;
  return { ...rest, side: 'south', z0: SF, z1: SF + depth };
}

function west(
  partial: Omit<BuildingSpec, 'side' | 'x0' | 'x1'> & { depth?: number },
): BuildingSpec {
  const depth = partial.depth ?? 74;
  const { depth: _d, ...rest } = partial;
  return { ...rest, side: 'west', x1: WF, x0: WF - depth };
}

function east(
  partial: Omit<BuildingSpec, 'side' | 'x0' | 'x1'> & { depth?: number },
): BuildingSpec {
  const depth = partial.depth ?? 74;
  const { depth: _d, ...rest } = partial;
  return { ...rest, side: 'east', x0: EF, x1: EF + depth };
}

const COURTHOUSE_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/courthouse-1874.webp'),
    caption: 'Archival photograph of the Franklin County Courthouse.',
    source: 'Archival photograph',
  },
  {
    src: assetUrl('archival/courthouse-1916.webp'),
    caption: 'Postcard view of the Franklin County Courthouse, with the globe entrance lamps.',
    year: 'c. 1916',
    source: 'Period postcard, “Franklin County Courthouse, Benton, Ill.”',
  },
  {
    src: assetUrl('archival/courthouse-1912-prospects.webp'),
    caption: '“Franklin County Court House, Benton”: elevated three-quarter view showing the lawn, straight concrete perimeter sidewalk and perpendicular entry walks, and young lawn trees.',
    year: '1912',
    source: 'Prospects of Franklin County, Illinois (1912), p. 32',
  },
  {
    src: assetUrl('archival/south-main-street-paving-1912.webp'),
    caption: '“South Main Street, Benton (Paving)”: looking north up South Main to the Courthouse south entrance and south lawn, with the tall flagpole right of the entrance.',
    year: '1912',
    source: 'Prospects of Franklin County, Illinois (1912), p. 36',
  },
  {
    src: assetUrl('archival/courthouse-wpa-1941-basement.webp'),
    caption: 'Measured floor plan: Basement (Junk Room, Toilet, Furnace Room). The WPA notes no material changes were ever made to the building.',
    year: '1941',
    source: 'WPA, Inventory of the County Archives of Illinois, No. 28: Franklin County (1941), p. 87',
  },
  {
    src: assetUrl('archival/courthouse-wpa-1941-first-floor.webp'),
    caption: 'Measured floor plan: First Floor, with the north–south central hall, county offices and vaults, and the twin spiral stairs at the south entrance.',
    year: '1941',
    source: 'WPA, Inventory of the County Archives of Illinois, No. 28: Franklin County (1941), p. 88',
  },
  {
    src: assetUrl('archival/courthouse-wpa-1941-second-floor.webp'),
    caption: 'Measured floor plan: Second Floor, with the central Court Room, jurors’ rooms, and Judges’ Room.',
    year: '1941',
    source: 'WPA, Inventory of the County Archives of Illinois, No. 28: Franklin County (1941), p. 89',
  },
  {
    src: assetUrl('archival/courthouse-wpa-1941-attic-mezzanine.webp'),
    caption: 'Measured floor plan: Attic and the Highway Commissioner’s Office mezzanine in the south entrance tower.',
    year: '1941',
    source: 'WPA, Inventory of the County Archives of Illinois, No. 28: Franklin County (1941), p. 90',
  },
  {
    src: assetUrl('archival/benton-square-aerial-1938.webp'),
    caption: 'July 6, 1938 aerial photograph of the Public Square and the courthouse, north-up. 1938 aerial reference evidence (not 1925): used for roof footprints, alleys, and the blocks around the Square.',
    year: 'July 6, 1938',
    source: 'ISGS Illinois Historical Aerial Photographs (ILHAP), frame BGM-1-99, 750 dpi — 1938 reference, not 1925',
  },
  {
    src: assetUrl('archival/benton-downtown-aerial-1938-wide.webp'),
    caption: 'July 6, 1938 wide aerial view of downtown Benton, with the Public Square near the center and the East Main corridor. 1938 aerial reference evidence (not 1925).',
    year: 'July 6, 1938',
    source: 'ISGS Illinois Historical Aerial Photographs (ILHAP), frame BGM-1-99, 750 dpi — 1938 reference, not 1925',
  },
  {
    src: assetUrl('archival/museum/courthouse-1876-pen-and-ink.webp'),
    caption: 'Pen-and-ink print of the Franklin County Courthouse (1876), with light brick, corner quoins, paired arched windows and a mansard roof.',
    year: '1876',
    source: 'Franklin County Historic Jail Museum, photographed December 31, 2026',
  },
  {
    src: assetUrl('archival/museum/courthouse-lawn-1920s-crowd-cars.webp'),
    caption: 'A crowd on the courthouse lawn, with 1920s automobiles parked along the curb.',
    year: '1920s',
    source: 'Franklin County Historic Jail Museum, photographed December 31, 2026, restored',
  },
  {
    src: assetUrl('archival/county-building-jail-1912.webp'),
    caption: '“County Building, Benton”: the two-story brick county building and jail, with dormers, quoined corners and a columned front porch.',
    year: '1912',
    source: 'Prospects of Franklin County, Illinois (1912), book p. 33',
  },
];

const WARD_BLOCK_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/ward-building-street-scene-1912.webp'),
    caption: '“A Street Scene in Benton Today”: the 3-story Ward Building with its carved WARD BUILDING band, round 3rd-floor bullseye window and corbeled cornice, and the neighboring South Side storefronts with sidewalk canopies.',
    year: '1912',
    source: 'Prospects of Franklin County, Illinois (1912), PDF p. 4',
  },
];

const WARREN_BURKETT_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/warren-burkett-1912.webp'),
    caption: '“Warren and Burkett”: 2-story corner commercial block with a wraparound post-supported sidewalk canopy, stepped parapet, and projecting 2nd-floor bay windows.',
    year: '1912',
    source: 'Prospects of Franklin County, Illinois (1912), p. 42',
  },
  {
    src: assetUrl('archival/nw-square-webster-1880s.webp'),
    caption: 'Earlier on this northwest corner: wooden false-front shops, including Webster’s Drug Store, overlooking the unpaved Square.',
    year: '1880s–1890s',
    source: 'Archival photograph of the NW corner of the Square',
  },
  {
    src: assetUrl('archival/west-main-from-square-snow.webp'),
    caption: 'Looking down West Main from the Benton Public Square, winter postcard',
    source: 'Historic winter postcard “West Main St., Benton, Ill.”',
  },
];

const HART_BUILDING_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/hart-building-1912.webp'),
    caption: 'Hart Building / Nolen Mercantile, 1912: front elevation of the 2-story, 3-bay brick block.',
    year: '1912',
    source: 'Archival photograph, 1912',
  },
  {
    src: assetUrl('archival/hart-williams-1912-prospects.webp'),
    caption: '“Hart and Williams”: corner view of the 2-story dark brick Hart Building with three wide Chicago-style upper window bays and striped awnings.',
    year: '1912',
    source: 'Prospects of Franklin County, Illinois (1912), p. 42',
  },
  {
    src: assetUrl('archival/west-main-from-square-snow.webp'),
    caption: 'Looking down West Main from the Benton Public Square, winter postcard',
    source: 'Historic winter postcard “West Main St., Benton, Ill.”',
  },
  {
    src: assetUrl('archival/ads/hart-and-hart-ad-1918.webp'),
    caption: 'Vintage advertisement: Hart & Hart, Lawyers — Hart Building, West Side of Square, Benton, Illinois.',
    year: '1918',
    source: 'Benton Township High School Yearbook (1918), p. 79',
  },
];

const SOUTH_MAIN_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/south-main-street-paving-1912.webp'),
    caption: '“South Main Street, Benton (Paving)”: the South Main approach to the Square, with the corner buildings flanking the street, brick paving, and the Courthouse south entrance beyond.',
    year: '1912',
    source: 'Prospects of Franklin County, Illinois (1912), p. 36',
  },
];

const CAPITOL_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/capitol-theatre.webp'),
    caption: 'Archival photograph of the Capitol Theatre, with a matinee crowd outside.',
    year: 'c. 1920s',
    source: 'Archival photograph',
  },
  {
    src: assetUrl('archival/capitol-theatre-exterior-1924.webp'),
    caption: 'Exterior of the Capitol Theatre, showing the “Capitol Theatre” marquee.',
    year: '1924',
    source: 'Archival exterior photograph, 1924',
  },
  {
    src: assetUrl('archival/hotel-mccreery-post-office-1912.webp'),
    caption: 'Predecessor on this site: “Hotel McCreery, Benton”, the 3-story U-shaped brick courtyard block with the POST OFFICE in its center bay. It burned before November 1915 and the site was later rebuilt as the Capitol Theatre.',
    year: '1912',
    source: 'Prospects of Franklin County, Illinois (1912), p. 36',
  },
  {
    src: assetUrl('archival/museum/capitol-theatre-flyer-1938.webp'),
    caption: 'Capitol Theatre program, “Egypt’s Most Beautiful Theatre,” for the week of February 20, 1938: The Hurricane, Wise Girl with Sue Ward’s Dance Revue on stage, First Lady and Quick Money, and Invisible Menace with Partners of the Plains.',
    year: '1938',
    source: 'Franklin County Historic Jail Museum, photographed December 31, 2026',
  },
  {
    src: assetUrl('archival/museum/se-corner-square-c1940-capitol-ward.webp'),
    caption: 'Southeast corner around 1940: the Capitol Theatre front beside the Ward Building block, with cars parked nose-in at an angle along the curb.',
    year: 'c. 1940',
    source: 'Franklin County Historic Jail Museum, photographed December 31, 2026, restored',
  },
  {
    src: assetUrl('archival/museum/capitol-theatre-now-showing-sign.webp'),
    caption: '“CAPITOL THEATRE — NOW SHOWING” sign from the Capitol.',
    year: 'Mid-20th century',
    source: 'Franklin County Historic Jail Museum, photographed December 31, 2026, restored',
  },
];

const FIRST_NATIONAL_BANK_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/first-national-bank-1920s.webp'),
    caption: 'The First National Bank Building in the 1920s, draped in bunting with Model Ts parked around the Square (1991 Sesquicentennial book).',
    year: '1920s',
    source: 'Benton Sesquicentennial (1991)',
  },
  {
    src: assetUrl('archival/ads/first-national-bank-ad-1920.webp'),
    caption: 'Vintage advertisement: First National Bank — Capital, Surplus and Undivided Profits $250,000.00; lists officers (W. W. McFall, Pres.; Geo. A. Powers, Cashier) and directors.',
    year: '1920',
    source: 'The Scarab (Benton Township High School Yearbook, 1920), p. 83',
  },
  {
    src: assetUrl('archival/museum/first-national-bank-plate-1920.webp'),
    caption: 'First National Bank of Benton, “Erected A.D. 1919,” with portraits of its directors and officers.',
    year: 'c. 1920',
    source: 'Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 288',
  },
];

const REA_REALTY_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/ads/rea-bros-realty-ad-1920.webp'),
    caption: 'Vintage advertisement: Rea Bros. Realty Co., Real Estate and General Insurance, 301 North Side Square, Benton, Illinois.',
    year: '1920',
    source: 'The Scarab (Benton Township High School Yearbook, 1920), p. 72',
  },
];

const MCFALL_HARDWARE_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/ads/mcfall-hardware-ad-1919.webp'),
    caption: 'Vintage advertisement: McFall Hardware Company, North Side Square, demonstrating Edison’s New Diamond Disc Machine (“Music’s Recreation”).',
    year: '1919',
    source: 'The Scarab (Benton Township High School Yearbook, 1919), p. 86',
  },
  {
    src: assetUrl('archival/museum/mcfall-hardware-plate-1920.webp'),
    caption: 'W. W. McFall, A. L. Eskew and interior views of the McFall Hardware Company.',
    year: 'c. 1920',
    source: 'Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 310',
  },
];

const BROWNING_BOOK_STORE_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/ads/brownings-book-store-ad-1918.webp'),
    caption: 'Vintage advertisement: Browning’s Book Store, West Side Square — School Supplies, Magazines, Fine Stationery, Spaulding Athletic Goods.',
    year: '1918',
    source: 'Benton Township High School Yearbook (1918), p. 87',
  },
  ...WARREN_BURKETT_PHOTOS,
  {
    src: assetUrl('archival/museum/southwest-corner-1893-as-it-used-to-look.webp'),
    caption: '“As It Used to Look”: the southwest corner of the Square in 1893, where the caption places Browning’s Book Store between the Levi Browning General Store and B. E. Webster’s Drug Store.',
    year: '1893',
    source: 'Clara Lu Keener, “Yankee”—And Proud of It! (1953)',
  },
];

const METROPOLITAN_CANDY_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/ads/metropolitan-candy-ad-1920.webp'),
    caption: 'Vintage advertisement: Metropolitan Candy Company, East Side of Square — “The Only Confectionery In Town For Home Made Candies.”',
    year: '1920',
    source: 'The Scarab (Benton Township High School Yearbook, 1920), p. 77',
  },
];

const MERCANTILE_BANK_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/ads/mercantile-bank-ad-1919.webp'),
    caption: 'Vintage advertisement: Mercantile Bank & Trust Company, Benton, Illinois — “Plant Your Dollars in This Institution of Finance and Cultivate Your Account.”',
    year: '1919',
    source: 'The Scarab (Benton Township High School Yearbook, 1919), p. 95',
  },
];

const CAMPBELL_HARDWARE_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/ads/campbell-hardware-ad-1919.webp'),
    caption: 'Vintage advertisement: Campbell Hardware Co., Phone 37 — “Big Furniture Room on E. Main St.; Hardware Room S. E. Cor. Public Square.”',
    year: '1919',
    source: 'The Scarab (Benton Township High School Yearbook, 1919), p. 98',
  },
];

const MCREYNOLDS_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/ads/pope-mcreynolds-ad-1919.webp'),
    caption: 'Vintage advertisement: Pope & McReynolds (forerunner to George McReynolds on the South Side Square) — King Quality Shoes, Shymanski Clothes, Star Brand Hats.',
    year: '1919',
    source: 'The Scarab (Benton Township High School Yearbook, 1919), p. 90',
  },
];

const JACKSON_SADDLERY_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/ads/jackson-saddlery-ad-1920.webp'),
    caption: 'Vintage advertisement: A. D. Jackson Saddlery Company (“1855 — 65 Years — 1920”) — Harness, Saddles, Collars, Auto/Steamer/Carriage Robes, Horse Blankets.',
    year: '1920',
    source: 'The Scarab (Benton Township High School Yearbook, 1920), p. 65',
  },
  {
    src: assetUrl('archival/museum/jackson-saddlery-plate-1920.webp'),
    caption: 'A. D. Jackson Saddlery Co. block and portraits of its founder and officers, from the 1920 county war history.',
    year: 'c. 1920',
    source: 'Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 309',
  },
];

const WILSON_JEWELER_PHOTOS: ArchivalPhoto[] = [
  {
    src: assetUrl('archival/ads/ellis-wilson-jewelers-ad-1920.webp'),
    caption: 'Vintage advertisement: Ellis and Wilson, “The Up-to-date Jewelers and Opticians” (O. Q. Wilson’s earlier Benton jewelry and optical partnership).',
    year: '1920',
    source: 'The Scarab (Benton Township High School Yearbook, 1920), p. 67',
  },
  ...SOUTH_MAIN_PHOTOS,
  {
    src: assetUrl('archival/museum/wilsons-jeweler-hand-fan.webp'),
    caption: 'Advertising hand fan: “Wilson’s — The Up-to-Date Jeweler — Diamonds, Watches, Jewelry, Clocks and Silverware; Eyes Tested, Glasses Fitted; South Side Square, Benton, Ill.”',
    year: 'Undated',
    source: 'Franklin County Historic Jail Museum, photographed December 31, 2026',
  },
];

const WARD_BUILDING_PHOTOS: ArchivalPhoto[] = [
  ...WARD_BLOCK_PHOTOS,
  {
    src: assetUrl('archival/ads/franklin-county-abstract-ward-ad-1916.webp'),
    caption: 'Vintage advertisement: Franklin County Abstract Co., Ward Building, Room 33 — one of the many law and abstract offices housed upstairs in the Ward Building.',
    year: '1916',
    source: 'The Notneb (Benton Township High School Yearbook, 1916), p. 96',
  },
  {
    src: assetUrl('archival/museum/benton-state-bank-plate-1920.webp'),
    caption: 'The Benton State Bank, “Established 1875,” with founders Wm. R. Ward and Carroll Moore, president Rob’t R. Ward, vice president W. C. Ludwig, and cashier Carl Burkhart.',
    year: 'c. 1920',
    source: 'Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 292',
  },
  {
    src: assetUrl('archival/museum/robert-r-ward-studio-portrait.webp'),
    caption: 'Studio portrait of Robert R. Ward, president of the Benton State Bank.',
    year: 'Undated',
    source: 'Franklin County Historic Jail Museum, photographed December 31, 2026, restored',
  },
];

export const BUILDINGS: BuildingSpec[] = [
  {
    id: 'courthouse',
    address: 'Public Square',
    title: 'Franklin County Courthouse',
    side: 'center',
    x0: -42,
    x1: 42,
    z0: -46,
    z1: 46,
    stories: 2.5,
    height: 38,
    material: 'brick',
    occupancy: 'Court House, 2 stories + open attic, 84 × 92 ft (285,000 cu ft)',
    business: 'Franklin County Courthouse',
    businessNote: 'The 1874–75 Franklin County Courthouse replaced Benton’s earlier 1845 brick courthouse. On January 6, 1874, the county board adopted plans and specifications submitted by Peter Hyate (transcribed as “Peter Ityate” / Ryan) of Benton and contracted with Benton builder John J. St. Clair for $23,750 with furniture; formally accepted September 1, 1875 (total cost under $25,000, with county officers moving in September 2, 1875). Built in a stepped-cross (cruciform) Second Empire brick-and-stone-trim form measuring 84 ft East–West × 92 ft North–South (285,000 cu ft), with 14-ft ceilings on both stories, an open attic (90 × 80 × 11 ft), a South entrance tower mezzanine Highway Commissioner’s Office (10 × 12 × 24 ft), and no bell tower or cupola.',
    evidence: 'A',
    sign: '',
    awning: false,
    canopy: false,
    brick: 0xd8c4a4,
    notes: 'Primary architectural source: 1941 WPA Inventory of the County Archives of Illinois, No. 28: Franklin County (pp. 78–90), which includes measured floor plans of the Basement, First Floor, Second Floor, and Attic/Mezzanine plus full depository dimension tables and explicitly confirms that “no material changes were ever made to this building” across its sixty-five years of use—meaning the 1941 WPA plans match 1925 exactly. Exterior massing and fenestration are also verified against the 1912 Prospects of Franklin County photographs (pp. 32 & 36) and the c.1916 courthouse postcard. First Floor (14 ft ceilings): full North–South central hall flanked at the South entrance by twin curved walnut spiral staircases; West side houses West Wash Room (14×13×7), County Clerk’s Office (14×20×18, 4 windows), County Clerk’s East & West Vaults (12×18×21 & 12×21×21, concrete floors), and Tax Commission Office / Co. Clerk’s Workroom; East side houses East Wash Room (14×13×7), Circuit Clerk’s Office (14×20×18, 4 windows), Circuit Clerk’s South & East Vaults (12×18×11 & 14×21×12), Sheriff’s Office (14×14×18), and Sheriff’s South Room (14×18×6). Second Floor (14 ft+ ceiling): grand central Court Room flanked by North Jurors’ Room (14×26×12, 3 windows) + small washroom, West Jurors’ Room (14×21×13, 4 windows), and Judges’ Room (east wing, 4 windows), with the Highway Commissioner’s Office (10×12×24, 4 windows) on the South tower mezzanine between the 2nd floor and attic. Streetscape: 1912 Prospects notes the Square and thoroughfares were newly paved; c.1916 postcard shows 3-globe cast-iron entrance lamps and the tall white south-lawn flagpole.',
    businessBullets: [
      "Replaced Benton’s earlier 1845 brick courthouse with the 1874–75 Franklin County Courthouse.",
      "Construction: on January 6, 1874, the county board adopted plans and specifications by Peter Hyate (transcribed as “Peter Ityate” / Ryan) of Benton and contracted with Benton builder John J. St. Clair for $23,750 with furniture; formally accepted September 1, 1875 (total cost under $25,000; county officers moved in September 2, 1875).",
      "Architecture: stepped-cross (cruciform) Second Empire brick-and-stone-trim building measuring 84 ft East–West × 92 ft North–South (285,000 cu ft), with 14-ft ceilings on both stories, an open attic (90 × 80 × 11 ft), a South entrance tower mezzanine Highway Commissioner’s Office (10 × 12 × 24 ft), and no bell tower or cupola.",
      "Square founding: commissioners marked the center of the public square with a stake at the root of a forked hickory tree. John Ewing and Walter S. Akin donated the town-site land (Goodspeed, 1887, p. 363; Aiken, 1918, pp. 82–84).",
      "First town-lot sale: 33 lots brought $2,620.62 in all. Lot 38, with a well, sold for $235; typical lots brought $15–$50. Goodspeed dates that sale to October 28, 1839 (p. 364); Aiken’s account is grouped with the 1841 opening of court.",
      "First courthouse: a small frame courthouse and clerk’s office, contracted for $539.50, was put up on the square in the spring of 1841; court opened April 19, 1841. The 1845 brick courthouse was Benton’s first brick building (Aiken pp. 82–84; Goodspeed pp. 365–366).",
      "Railroads: the first locomotive to reach Benton, the “General Gibson,” arrived September 23, 1879 (Aiken pp. 118–119).",
      "World War I: the local draft board moved to Judge Thomas J. Myers’s law office on the north side of the Square. With 13,936 registrants, about one-third foreign-born, it was the fifth-largest draft board in Illinois (Baird & Frier, 1920, p. 55).",
      "May 30, 1920: on Decoration Day, Pvt. Walter Z. Baker of the U.S. Marines lay in state in the courthouse yard. At 2:15 p.m., 250 uniformed veterans and the Benton Concert Band formed the procession on the Public Square (Baird & Frier, 1920, pp. 228–229).",
      "1925 county officers (1925–1926 Illinois Blue Book, pp. 583 & 676): County Judge Sidney M. Ward · County Clerk Fred Bagley · Circuit Clerk Mary Y. Runnels — Franklin County’s 1925 Circuit Clerk was a woman · State’s Attorney Roy C. Martin · Sheriff Henry Dorris · Treasurer Ona M. Kirk · Superintendent of Schools Elmer B. Swofford · Coroner Joe Hill · Superintendent of Highways W. E. Moore · Master in Chancery William D. Seeber · Benton City Court Judge W. Joe Hill · Circuit Judge Charles H. Miller (Benton), one of the three judges of the Second Judicial Circuit.",
      "Sheriff: the 1925–1926 Illinois Blue Book (p. 583) lists Henry Dorris as Franklin County Sheriff. Robert S. Watkins served as sheriff earlier, in 1917–1918.",
      "March 18, 1925 Tri-State Tornado relief: the Illinois National Guard dispatched troops from Carbondale and Benton, and an Illinois Central special train left East St. Louis late on March 18 carrying 17 physicians, with a second train readied with doctors, supplies, and food.",
      "Coal (44th Annual Coal Report of Illinois, fiscal year ending June 30, 1925, pp. 263–264): Franklin County produced 13,082,622 tons, with 15,007 employees averaging 160 days worked. Benton-addressed operating shipping mines: Franklin Co. Mining Co. (569 employees, 153 days, 434,272 tons); Chicago, Wilmington & Franklin Coal Co. B-1 (509 employees, 44 days, 118,223 tons); U.S. Fuel Co. Middlefork (701 employees, 2 days, 4,808 tons).",
    ],
    noteBullets: [
      "Primary source: 1941 WPA Inventory of the County Archives of Illinois, No. 28: Franklin County (pp. 78–90), with measured floor plans (Basement, First Floor, Second Floor, Attic/Mezzanine) and dimension tables confirming “no material changes were ever made to this building” across 65 years—matching 1925.",
      "Exterior verification: massing and fenestration verified against the 1912 Prospects of Franklin County photographs (pp. 32 & 36) and the c. 1916 courthouse postcard.",
      "First Floor (14-ft ceilings): full North–South central hall flanked at the South entrance by twin curved walnut spiral staircases. West side: West Wash Room (14×13×7), County Clerk’s Office (14×20×18, 4 windows), County Clerk’s East & West Vaults (12×18×21 & 12×21×21, concrete floors), and Tax Commission Office / Co. Clerk’s Workroom. East side: East Wash Room (14×13×7), Circuit Clerk’s Office (14×20×18, 4 windows), Circuit Clerk’s South & East Vaults (12×18×11 & 14×21×12), Sheriff’s Office (14×14×18), and Sheriff’s South Room (14×18×6).",
      "Second Floor (14-ft+ ceiling): grand central Court Room flanked by North Jurors’ Room (14×26×12, 3 windows) + small washroom, West Jurors’ Room (14×21×13, 4 windows), and Judges’ Room (east wing, 4 windows), plus the Highway Commissioner’s Office (10×12×24, 4 windows) on the South tower mezzanine.",
      "Streetscape: 1912 Prospects notes the Square and thoroughfares were newly paved; the c. 1916 postcard shows 3-globe cast-iron entrance lamps and the tall white south-lawn flagpole.",
    ],
    after1925: [
      "The 1875 courthouse was demolished in August 2020. A new Franklin County courthouse was inaugurated April 22, 2022.",
    ],
    photoRefs: COURTHOUSE_PHOTOS,
  },

  north({
    id: 'n307', address: '307 Public Square', title: '307 North Side', x0: -144.4, x1: -121.6,
    stories: 2, height: 26, material: 'brick', occupancy: 'S (store)', business: 'Unnamed storefront',
    businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name. Earlier in the 1880s–1890s, wooden false-front shops including Webster’s Drug Store stood on this northwest corner overlooking the unpaved Square.',
    evidence: 'C', sign: 'STORE', awning: false, canopy: false, brick: 0x9a4a3a,
    notes: '2-story brick, 26 ft walls.',
    businessBullets: [
      "1925 Sanborn: labeled only “S” (store); no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.",
      "Earlier site history: in the 1880s–1890s, wooden false-front shops including Webster’s Drug Store stood on this northwest corner overlooking the unpaved Square.",
      "Northwest corner (1925): Bass Fashion Shop (I. Bass) and Union House Furnishing Co. (Nolen Building, Phone 600) both advertised the northwest corner in 1925, alongside Browning-Threewitt Undertaking. The exact split of these businesses between 307 and 501 is unproven.",
    ],
    photoRef: assetUrl('archival/nw-square-webster-1880s.webp'),
    photoCaption: 'Earlier on This Site (1880s–1890s) · Webster’s Drug Store & NW Square',
  }),
  north({
    id: 'n305', address: '305 Public Square', title: '305 North Side', x0: -121.6, x1: -102.6,
    stories: 2, height: 26, material: 'brick', occupancy: 'S; yellow canopy shared with 303',
    business: 'Unnamed storefront', businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: true, canopy: true, brick: 0x8e4536,
    notes: '2-story brick with sidewalk canopy.',
  }),
  north({
    id: 'n303', address: '303 Public Square', title: '303 North Side', x0: -102.6, x1: -70.2,
    stories: 2, height: 26, material: 'brick', occupancy: 'S; yellow canopy',
    business: 'Unnamed storefront', businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: true, canopy: true, brick: 0xa35340,
    notes: '2-story brick, 32.4 ft frontage.',
  }),
  north({
    id: 'n302', address: '302 Public Square', title: '302 North Side', x0: -70.2, x1: -46.9,
    stories: 2, height: 27, material: 'brick', occupancy: 'S (store)', business: 'Unnamed storefront',
    businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: false, canopy: false, brick: 0x934838,
    notes: '2-story brick, 27 ft walls.',
  }),
  north({
    id: 'n301', address: '301 Public Square', title: 'Rea Realty / 301', x0: -46.9, x1: -25.6,
    stories: 2, height: 28, material: 'brick', occupancy: 'OFF. (offices)',
    business: 'S. C. D. Rea Realty',
    businessNote: 'Rea Bros. Realty, 301 North Side Square (1921); S. C. D. Rea Realty, 301 Public Square (1926–29).',
    evidence: 'B', sign: 'REA REALTY', awning: false, canopy: false, brick: 0x8a4032,
    notes: 'Corner offices on N. Main. 2 stories, 28 ft.',
    businessBullets: [
      "1920–21: Rea Bros. Realty Co., Real Estate & General Insurance, 301 North Side Square.",
      "1926–29: S. C. D. Rea Realty, 301 Public Square.",
      "1920 War History: Rea Bros. Realty was in the “old quarters of the First National Bank” (Baird & Frier p. 327).",
      "Founded in 1911 by S. C. D. Rea (S. C. D. Rea & Sons agency history).",
      "Full name: S. C. D. Rea was Spruel Camden DeKalb Rea.",
    ],
    after1925: [
      "The agency S. C. D. Rea founded in 1911 continued as a four-generation family business, later S. C. D. Rea & Son and S. C. D. Rea & Sons.",
    ],
    photoRefs: REA_REALTY_PHOTOS,
  }),
  north({
    id: 'bank', address: '204–205 Public Square', title: 'First National Bank Building',
    photoRefs: FIRST_NATIONAL_BANK_PHOTOS,
    x0: 25.6, x1: 74.5, stories: 6, height: 78, material: 'fireproof', depth: 86,
    occupancy: 'Bank Bldg. Built 1919. Fireproof. Brick walls, reinforced concrete frame.',
    business: 'First National Bank',
    businessNote: 'The First National Bank of Benton opened for business on April 17, 1902; W. W. McFall, its first vice-president, was president from 1912 until his death on December 22, 1922. Its six-story fireproof bank and office building was erected in 1918–20 on the lot of the old “White Row,” and the 1920 county history called it “the highest and best building in Southern Illinois.” It had 45 office suites (nine per floor) on its five upper floors, elevator service, and a banking room with brown mahogany woodwork, a marble floor and a concrete-and-steel vault with an 8½-ton door. A Western Union office and a cigar stand sat in the lobby, and the ground floor included a restaurant room 20 × 90 ft. Moore Hospital, Benton’s first official hospital, opened on the sixth floor in 1920 and ran there until 1926, when Dr. John Beverly Moore moved it to a standalone hospital on North Main Street. In 1925 the September Sanborn map (Sheet 2) numbers the building 204–205 Public Square; 207 Public Square is its later address in the 1948 City Directory. The First National Bank of Benton (Charter #6136) closed in 1930, In 1925 it was the First National Bank Building; it was renamed the Wood Building only later, sometime after 1935 and by 1945 (the 1935 Scarab still calls it the First National Bank Building, while the 1945 Scarab lists the same tenant in the Wood Building). The 1991 Sesquicentennial book shows it in the 1920s draped in bunting for a special occasion, with Model Ts parked nose-in around the Square; the caption notes “the square was beset by traffic problems in those days too.” A later postcard is labeled “WOOD BLD’G BENTON, ILL.” and the 1948 City Directory lists it as 207 Public Square, Wood Building (formerly First National Bank Building). 1920 Scarab: First National Bank capital, surplus and undivided profits $250,000; W. W. McFall, president; Geo. A. Powers, cashier. 1925 resources over $1,600,000.',
    evidence: 'A', sign: 'FIRST NATIONAL BANK', awning: true, canopy: false, brick: 0x5a322c,
    notes: 'Tallest building on the square — confirmed six stories (1919 Benton CLG Landmark, first 100% fire-resistive reinforced concrete building in Benton). Cream glazed Beaux-Arts terra-cotta ground floor with paired fluted columns, carved FIRST NATIONAL BANK entablature, five red tapestry-brick upper floors of paired windows with terra-cotta diamond accents, west-elevation striped canvas awnings, and east-flank segmental-arch windows. The 1920 Scarab ads and the 1925 Scarab and Benton Evening News name the lawyers, doctors, dentists, shops and the Moonlight Cafe that kept offices in the building (see roster).',
    businessBullets: [
      "Founding & leadership: First National Bank of Benton opened April 17, 1902; W. W. McFall (first vice-president) served as president from 1912 until his death on December 22, 1922 (Daily American, Dec. 28, 1922). 1920 Scarab: capital, surplus and undivided profits $250,000; W. W. McFall, president; Geo. A. Powers, cashier. 1925 resources exceeded $1,600,000.",
      "Building (1918–20): six-story fireproof bank and office building erected on the lot of the old “White Row”—called “the highest and best building in Southern Illinois” in the 1920 county history.",
      "Interior features: 45 office suites (nine per floor) on five upper floors, elevator service, banking room with brown mahogany woodwork, marble floor, concrete-and-steel vault with an 8½-ton door and triple time lock, lobby Western Union office and cigar stand, plus a 20 × 90 ft ground-floor restaurant room.",
      "Moore Hospital: Benton’s first official hospital opened on the sixth floor in 1920 and ran there until 1926, when Dr. John Beverly Moore moved it to a standalone hospital on North Main Street.",
      "March 18, 1925 Tri-State Tornado: when West Frankfort’s Union Hospital reached capacity, overflow casualties were brought to Moore Hospital on the sixth floor (America’s Deadliest Twister: The Tri-State Tornado of 1925).",
      "Logan miners: from 1923 to July 1, 1925, Dr. John Beverly Moore treated injured employees of the Black Star Coal Co. mine at Logan, Illinois, at the request of its workers’ compensation carrier; when the carrier became insolvent about July 1, 1925, he was owed $999.40 (Moore v. Black Star Coal Co., 249 Ill. App. 313).",
      "Name & address verification: September 1925 Sanborn (Sheet 2) numbers it 204–205 Public Square (207 Public Square in the 1948 City Directory). Charter #6136 closed in 1930; renamed the Wood Building only after 1935 and by 1945 (1935 Scarab still says First National Bank Building; 1945 Scarab and 1948 Directory say Wood Building).",
      "Archival photo: 1991 Sesquicentennial book shows it in the 1920s draped in bunting with Model Ts parked nose-in around the Square (“the square was beset by traffic problems in those days too”).",
      "1920 War History: the six-story fireproof building had a 19-ft ground floor and a 50 × 90 ft bank room. By 1920 the bank reported $100,000 capital, $100,000 surplus, and $1,375,196.62 in resources (Baird & Frier pp. 288–289).",
      "White Row: before this bank, the lot held the “White Row”—a frame house on Lot 24, later joined by buildings east to the alley across the fronts of Lots 23 and 24 (Goodspeed, 1887, p. 408).",
      "Confirmed 1925 upstairs suite directory: W. P. Seeber (203), Logan (210), Hickmans (403/404), Pickard (417), Stilley (508), Pulverman & Cantrell (605), Nello (606–608), Dr. Johnson (eye, ear, nose & throat), Purcell (6th floor), plus Moore Hospital.",
      "Neighbor (June 1925): Lu Rose Toggery advertised “On the Square Next to First National Bank,” with its grand opening on Saturday, June 27, 1925 (Benton Evening News, June 26, 1925, p. 3). No street number was printed.",
    ],
    noteBullets: [
      "September 1925 Sanborn: 6 stories, 75 ft tall, fireproof concrete and tile.",
      "Upper-floor detailing: four bays of paired Chicago-style windows per floor, belt courses above the 1st and 5th floors, and a heavy bracketed cornice matching the 1920s archival photograph.",
    ],
    after1925: [
      "Moore Hospital remained on the sixth floor until 1926, when Dr. John Beverly Moore moved it to North Main Street.",
      "The First National Bank failed to open on November 28, 1930, with about $2,000,000 in resources; G. C. Cantrell was president and George A. Powers cashier. The closing temporarily left Benton, a city of about 8,000, without a bank (Belleville News-Democrat, Nov. 28, 1930).",
      "The building was renamed the Wood Building only after 1935 and by 1945.",
      "The building was restored in 2006–2009.",
    ],
    tenantSource: 'Sources: 1925 Scarab and 1925 Benton Evening News for tenants confirmed in 1925; 1920 Scarab (plus the 1923 Moonlight Cafe ad) for earlier listings. Entries marked “(1920 listing)” are documented only in 1920 and are not confirmed for 1925. Suite numbers are given only where the source printed them.',
    tenants: [
      { name: 'First National Bank', detail: 'Ground floor · Banking rooms; capital, surplus & undivided profits $250,000. Opened April 17, 1902; W. W. McFall, president from 1912 until his death on December 22, 1922', source: '1920 Scarab; 1920 Franklin County War History; Daily American, Dec. 28, 1922' },
      { name: 'Moonlight Cafe', detail: 'Probably the ground floor in 1925 (in the building in 1920, 1921 and 1923 ads; still operating in Benton in March 1925, but its 1925 location in this building is probable, not proven) · Zougles Bros., props.; “The Best and Most Sanitary Place in Southern Illinois.” Opened January 1920 by Theodore Zougles, a Greek immigrant from Argos who had served four years in the Greek army; still operating in 1925', source: '1920 & 1923 Scarab; 1920 Franklin County War History; 1925 Benton Evening News' },
      { name: 'Moore Hospital', detail: 'Sixth floor · Benton’s first official hospital, opened 1920 by Dr. John Beverly Moore Jr. and his brothers; still operating here in 1925 and moved to North Main Street in 1926', source: 'Franklin Hospital history; 1925 Benton Evening News' },
      { name: 'J. A. Logan, Attorney', detail: 'Suite 210', source: '1925 Scarab' },
      { name: 'Geo. A. Hickman, Attorney', detail: 'Suite 403', source: '1925 Scarab' },
      { name: 'R. E. Hickman, Attorney', detail: 'Suite 404', source: '1925 Scarab' },
      { name: 'Dr. J. L. Pickard, Dentist', detail: 'Suite 417 (Dr. Gilbert H. White’s 1920 suite)', source: '1925 Scarab' },
      { name: 'Dr. C. N. Stilley, Dentist', detail: 'Suite 508', source: '1925 Scarab' },
      { name: 'Pulverman & Cantrell, Attorneys', detail: 'Suite 605', source: '1925 Scarab' },
      { name: 'Nello Beauty and Art Shoppe', detail: 'Suites 606–608', source: '1925 Scarab' },
      { name: 'Dr. J. A. Johnson’s Eye, Ear, Nose & Throat Hospital', detail: 'In the First National Bank Building', source: '1925 Benton Evening News' },
      { name: 'N. G. Purcell', detail: 'North American Life Insurance · sixth floor', source: '1925 Benton Evening News' },
      { name: 'Johnson’s Hat Shop (1920 listing)', detail: 'Room 206 · “First Class Millinery”', source: '1920 Scarab' , era: 'earlier' },
      { name: 'W. P. Seeber, Lawyer', detail: 'Suite 203 · formerly in the Ward Building (1916–1919 ads) · William P. Seeber, state’s attorney elected 1904 and the first local attorney for the United Mine Workers (1916–1918); still at 203 in 1925', source: '1920 Scarab; 1920 Franklin County War History; 1925 Scarab' },
      { name: 'O. C. Smith, Lawyer (1920 listing)', detail: 'Suites 217–220 · Oscar C. Smith, Judge of the Benton City Court from 1919; in WWI an Army Judge Advocate who was severely gassed at the front on Sept 15, 1918', source: '1920 Scarab; 1920 Franklin County War History' , era: 'earlier' },
      { name: 'Dr. E. Austin (1920 listing)', detail: 'Rooms 308–309 · Dr. Edgar L. Austin, who practiced in Benton until 1926', source: '1920 Scarab' , era: 'earlier' },
      { name: 'W. J. Hill, Attorney at Law (1920 listing)', detail: 'Suites 401–402', source: '1920 Scarab' , era: 'earlier' },
      { name: 'J. P. Mooneyham, Lawyer (1920 listing)', detail: 'Suite 406 · James P. Mooneyham, elected Franklin County judge in 1902 and to the Illinois General Assembly in 1918', source: '1920 Scarab; 1920 Franklin County War History' , era: 'earlier' },
      { name: 'R. E. Smith, Attorney at Law (1920 listing)', detail: 'Suite 408 · formerly in the Swofford Building (1918 yearbook) · Robert E. Smith, Benton city attorney 1913–1915; from 1916 a district inheritance-tax attorney under the Illinois Attorney General', source: '1920 Scarab; 1920 Franklin County War History' , era: 'earlier' },
      { name: 'Dr. H. A. Vise', detail: 'Suite 412 (Browning Building in 1917–1919 ads) · Dr. Hosea August Vise, president of the Benton school board in 1925', source: '1920 Scarab; 1925 Scarab' },
      { name: 'W. F. Spiller, Attorney at Law', detail: 'Suite 415 · formerly in the Browning Building (1918) · William F. Spiller, state’s attorney elected 1892; died April 1925, when his obituary called him the oldest member of the Franklin County bar', source: '1920 Scarab; 1925 Benton Evening News' },
      { name: 'Dr. Gilbert H. White, Osteopath (1920 listing)', detail: 'Suite 417 · thanked in the 1921 Scarab as “one of our loyal supporters” of Benton High athletics, and pictured with the football team', source: '1920 Scarab; 1921 Scarab' , era: 'earlier' },
      { name: 'N. I. Glenn, Attorney at Law', detail: 'Room 608 (Swofford Building in 1918–1919 ads) · Nealy I. Glenn, Franklin County judge 1914–1918 and assistant state’s attorney in 1925', source: '1920 Scarab; 1920 Franklin County War History; 1925 Benton Evening News' },
      { name: 'Benjamin Eovaldi (1920 listing)', detail: 'Suite 619 · formerly “Over Mercantile Bank” (1919 Scarab) · Court reporting & public stenographer', source: '1920 Scarab' , era: 'earlier' },
      { name: 'John Beverly Moore, M.D.', detail: 'Physician · opened Moore Hospital, Benton’s first official hospital, on the sixth floor in 1920; built a new hospital on North Main Street in 1926', source: '1920 Scarab; Franklin Hospital history; 1925 Benton Evening News' },
      { name: 'Wilbur Hawley Gilmore, M.D.', detail: 'Roentgenologist (X-ray)', source: '1920 Scarab; April 1925 Benton Evening News (“Apply W. H. Gilmore, First National Bank Building”)' },
      { name: 'Louis Kelamba Tailoring Company (1920 listing)', detail: '“Young Men’s Suits A Specialty”', source: '1920 Scarab' , era: 'earlier' },
    ],
  }),
  north({
    id: 'n203', address: '203 Public Square', title: 'Lu Rose Toggery / 203', x0: 74.5, x1: 94.8,
    stories: 2, height: 28, material: 'brick', occupancy: 'S (store)', business: 'Lu Rose Toggery',
    businessNote: 'June 1925 Benton Evening News ad: “Lu ROSE TOGGERY — On the Square Next to First National Bank.” 203 is the storefront immediately east of the First National Bank Building (204–205 in 1925), so it is the likely location, but the ad gives no street number. Placement tentative.',
    evidence: 'B', sign: 'LU ROSE TOGGERY', awning: false, canopy: false, brick: 0x9c4c3c,
    notes: '2-story brick beside the bank building.',
    businessBullets: [
      "June 1925 Benton Evening News ad: “Lu ROSE TOGGERY — On the Square Next to First National Bank.”",
      "Placement (tentative): 203 is the storefront immediately east of the First National Bank Building (204–205 in 1925), making it the likely location, though the ad prints no street number.",
      "Page-image check: the Benton Evening News of Friday, June 26, 1925 (p. 3) announced “Grand Opening! … Lu Rose Toggery / Opens Saturday, June 27,” for “Benton’s newest store for Ladies, Misses and Infants,” naming dresses, infants’ wear, ladies’ hats, lingerie and hosiery. The grand opening was Saturday, June 27, 1925.",
      "Address & proprietor caveat: the ad prints no street number and no proprietor. Placing Lu Rose at 203 is a Sanborn-adjacency inference (the store unit beside the 204–205 First National Bank mass), and the occupant of this front before June 27, 1925 is unknown.",
    ],
  }),
  north({
    id: 'n202', address: '202 Public Square', title: 'McFall Hardware / 202', x0: 94.8, x1: 119.8,
    stories: 2, height: 28, material: 'brick', occupancy: 'S (store)', business: 'McFall Hardware Co.',
    businessNote: '1924 Scarab ad: “McFall Hardware Co. … N. Side Square, Phone Main 1.” 1925 Scarab ad: “If It’s Anything in Hardware, Tinware or Furniture and House Furnishings We Have It — McFall Hardware Co.” (no side printed in 1925). North side verified in 1924; exact door not printed, so placement on 202 is tentative. 1917–1919 yearbook ads place McFall Hardware Co. on the North Side Square and promote “EDISON’S New Diamond Disc Machine — Music’s Recreation”; by 1920 the ads give North Main Street. 1916 ad: “The Best of Everything in Hardware, Furniture, Rugs and All Kinds of Household Furnishings.”',
    evidence: 'B', sign: 'McFALL HARDWARE', awning: true, canopy: false, brick: 0x8f4636,
    notes: '2-story brick, 28 ft walls.',
    businessBullets: [
      "1924 Scarab ad: “McFall Hardware Co. … N. Side Square, Phone Main 1.”",
      "1925 Scarab ad: “If It’s Anything in Hardware, Tinware or Furniture and House Furnishings We Have It — McFall Hardware Co.” (no side printed in 1925).",
      "Earlier yearbook ads: 1917–1919 ads place McFall Hardware Co. on the North Side Square promoting “EDISON’S New Diamond Disc Machine — Music’s Recreation” (1916 ad: hardware, furniture, rugs, household furnishings; 1920 ad gives North Main Street).",
      "Verification: North side verified in 1924; exact door not printed, so placement on 202 is tentative.",
      "1897: W. W. McFall went into general hardware and implements and incorporated the McFall Hardware Company, with McFall as president and A. L. Eskew as vice-president and general manager — called the largest of its kind in Franklin County (Smith, 1912, Vol. III, p. 1323).",
      "Founder: W. W. McFall died December 22, 1922 (Daily American, Dec. 28, 1922). The store kept the McFall Hardware Co. name in its 1924 and 1925 Scarab ads.",
      "1920 county war history (p. 310): plate of W. W. McFall, A. L. Eskew and interior views of the McFall Hardware Company.",
      "North-side block: the 1918 county history places the McFall Hardware brick block on the north side, about 1894 (Aiken pp. 89, 91).",
    ],
    photoRefs: MCFALL_HARDWARE_PHOTOS,
  }),
  north({
    id: 'n201', address: '201 Public Square', title: '201 North Side kiosk', x0: 119.8, x1: 142.4,
    stories: 1, height: 10, material: 'mixed', depth: 28, setback: 10,
    occupancy: 'Small irregular 1-story building, frame parts',
    business: 'Unnamed small structure',
    businessNote: 'Sanborn shows a small set-back building on the St. Clair Alley lot.',
    evidence: 'C', sign: '', awning: false, canopy: false, brick: 0xb08958,
    notes: '1 story, about 10 ft. Frame and brick mixed.',
  }),
  north({
    id: 'n101', address: '101 Public Square', title: 'Abney Drug Co.', x0: 161.7, x1: 186.2, depth: 56, setback: 18,
    stories: 2, height: 30, material: 'brick', occupancy: 'Drugs',
    business: 'Abney Drug Co.',
    businessNote: '1925 and 1927 Scarab: Abney Drug Co., N. E. Cor. Square, Phone 715. The northeast corner had more than one storefront, and Lovan & Williams Barber Shop advertised the NE corner alongside Abney Drug in 1925. The only signage the sources support for Abney in 1925 is “Abney Drug Co. / N. E. Cor. Square / Phone 715”; no source names its owner or pharmacist, and none mentions a soda fountain or Kodak counter there. The 1948 directory lists the Martin Building with Abney Drug Co. at 101 Public Square. An early scrapbook photo shows a canvas-topped cafe on the northeast corner of the Square run by the parents of Louie Martin, with steak at 25 cents on the bill of fare.',
    evidence: 'B', sign: 'ABNEY DRUG CO.', awning: true, canopy: false, brick: 0x7e3c30,
    notes: 'Northeast corner drug store. 2-story brick.',
    businessBullets: [
      "1925 & 1927 Scarab: “Abney Drug Co., N. E. Cor. Square, Phone 715.”",
      "Signage & scope: only “Abney Drug Co. / N. E. Cor. Square / Phone 715” is documented for 1925; no source names its owner or pharmacist, and none mentions a soda fountain or Kodak counter there.",
      "Neighboring NE corner business: Lovan & Williams Barber Shop also advertised the northeast corner alongside Abney Drug in 1925.",
      "Advertising blotters: surviving Wampole’s ink blotters are imprinted “Abney Drug Company / N.E. Cor. Square / Benton, Illinois.”",
      "Later & earlier records: 1948 directory lists the Martin Building with Abney Drug Co. at 101 Public Square; an early scrapbook photo shows a canvas-topped cafe on this corner run by Louie Martin’s parents with 25-cent steak on the bill of fare.",
      "Northeast-corner neighbor (1925): the Benton Evening News of March 28, 1925 (p. 2) reported that Warren Brothers had purchased the American Cafe on the northeast corner of the Square, formerly owned by Robert Hawkins, and would reopen Monday, March 30, 1925, serving a regular dinner at 50¢ and short orders. The cafe’s exact storefront number is unproven.",
    ],
  }),
  north({
    id: 'n105', address: '105 Public Square', title: '105 North Side', x0: 186.2, x1: 206.1, depth: 56, setback: 18,
    stories: 2, height: 26, material: 'brick', occupancy: 'S (store)', business: 'Unnamed storefront',
    businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: false, canopy: false, brick: 0x964838,
    notes: '2-story brick.',
  }),
  north({
    id: 'n107', address: '107 Public Square', title: '107 North Side', x0: 206.1, x1: 225.5,
    stories: 1, height: 14, material: 'mixed', depth: 42, setback: 18,
    occupancy: 'S; brick with frame rear', business: 'Unnamed storefront',
    businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: false, canopy: false, brick: 0xa05640,
    notes: 'Low 1-story shop at the east end of the north row.',
    businessBullets: [
      "September 1925 Sanborn: 107 Public Square is one story only, so no upstairs existed here in 1925.",
    ],
  }),

  west({
    id: 'w501', address: '501 Public Square', title: 'Nolen Building', z0: -153.9, z1: -138.1,
    stories: 2, height: 24, material: 'brick', occupancy: 'S (store)',
    business: 'Nolen Building / Union House Furnishing Co.',
    businessNote: '1925: Union House Furnishing Co., N. W. Corner Square, Nolen Bldg. Browning-Threewitt Undertaking Co. also advertised the northwest corner. Which storefront is which is not certain.',
    evidence: 'B', sign: 'NOLEN BLDG.', awning: false, canopy: false, brick: 0x8c4434,
    notes: 'Northwest corner, 2 stories, 24 ft.',
    businessBullets: [
      "1925: Union House Furnishing Co., N. W. Corner Square, Nolen Building.",
      "Verification: Browning-Threewitt Undertaking Co. also advertised the northwest corner; which storefront was which is not certain.",
      "E. B. Nolen: the 1918 county history places E. B. Nolen’s department store on the west side; the undertaking business was established about 1908 (Aiken p. 89; Baird & Frier p. 315).",
      "Northwest corner (1925): Bass Fashion Shop (I. Bass) and Union House Furnishing Co. (Nolen Building, Phone 600) both advertised the northwest corner in 1925, alongside Browning-Threewitt Undertaking. The exact split of these businesses between 307 and 501 is unproven.",
    ],
  }),
  west({
    id: 'w502', address: '502 Public Square', title: 'Browning-Threewitt', z0: -138.1, z1: -118.6,
    stories: 2, height: 26, material: 'brick', occupancy: 'S (store)',
    business: 'Browning-Threewitt Undertaking Co.',
    businessNote: '1925–26 Scarab: Browning-Threewitt Undertaking Co., Northwest Corner Square, Phone 358. G. E. Browning (born 1878) was one partner; the partnership was formed between 1920 and 1925, and the business was sold in August 1928 to W. W. Drake. Exact door is uncertain.',
    evidence: 'B', sign: 'BROWNING-THREEWITT', awning: false, canopy: false, brick: 0x7a3c2e,
    notes: 'West side, 2-story brick.',
    businessBullets: [
      "1925–26 Scarab: Browning-Threewitt Undertaking Co., Northwest Corner Square, Phone 358.",
      "History: G. E. Browning (born 1878) was one partner; partnership formed between 1920 and 1925 and sold in August 1928 to W. W. Drake.",
      "Verification: exact northwest-corner door is uncertain.",
      "Disambiguation: Browning-Threewitt Undertaking Co. (G. E. Browning & Threewitt) is a different business from J. L. Browning’s Book Store in the Browning Building.",
      "Northwest-corner claimants (1925): Bass Fashion Shop (I. Bass) and Union House Furnishing Co. (Nolen Building, Phone 600) also advertised the northwest corner in 1925. The exact split of the northwest-corner businesses between 307 and 501 is unproven.",
    ],
    after1925: [
      "Sold to W. W. Drake in August 1928, becoming Drake Funeral Home.",
      "Lowell Hobbs joined in 1938, and the firm became Drake-Hobbs Funeral Home.",
      "Charles M. Johnson Jr. bought the Drake interest in 1963, and it became Hobbs-Johnson Funeral Home.",
      "Pate Funeral Home took over the business in December 2015.",
    ],
  }),
  west({
    id: 'w503', address: '503 Public Square', title: 'Christy’s / 503', z0: -118.6, z1: -98.4,
    stories: 2, height: 26, material: 'brick', occupancy: 'S (store)',
    business: 'Christy’s (ladies’ wear)',
    businessNote: 'February 1925 Benton Evening News ad: spring coats, dresses, ensemble suits and “The Latest Creations in Hats” — “Christy’s, West Side Square.” January 1925 reported a Christy store that bought the remaining stock of the Ligon store. West side verified; exact door not printed, so placement next to Woolworth’s at 504 is tentative.',
    evidence: 'B', sign: 'CHRISTY\'S', awning: true, canopy: false, brick: 0x9a4c3a,
    notes: 'No west-side facade photo survives in the research dossier.',
    businessBullets: [
      "February 1925 Benton Evening News ad: spring coats, dresses, ensemble suits, and “The Latest Creations in Hats” — “Christy’s, West Side Square.”",
      "January 1925 news item: reported a Christy store that bought the remaining stock of the Ligon store.",
      "Verification: West side verified; exact door not printed, so placement next to Woolworth’s at 504 is tentative.",
      "Proprietor: an April 1925 Benton Evening News society item identifies the proprietor as Mrs. Christy — “Mrs. Christy is in St. Louis today buying stock for her store.”",
      "Removal (January 1925): a Benton Evening News removal-sale ad, checked on the page image, announced that on Monday, January 12, Christy’s would start moving its recently purchased stock of ladies’ and children’s ready-to-wear from the Hochman building “to our new location on the west side of the square.” The ad prints no street number.",
    ],
  }),
  west({
    id: 'w504', address: '504 Public Square', title: 'F. W. Woolworth Co. / 504', z0: -98.4, z1: -78.8,
    stories: 2, height: 26, material: 'brick', occupancy: 'S (store), lot 34',
    business: 'F. W. Woolworth Co. (5 and 10c store)', businessNote: 'April 1925 Benton Evening News ad: “F. W. WOOLWORTH CO. — 504 West Side Square — The Only Strictly 5 and 10c Store in Benton.” An April 1925 news item says the new Woolworth store (No. 1386 of the chain) was in the building formerly occupied by the Benton Hardware and Furniture Company on the west side of the square. The new store opened for inspection on Friday, April 24, 1925, and held its grand opening on Saturday, April 25, 1925 at 8 a.m., with orchestra music and balloons for the children. Exact Sanborn address verified. (The Sesquicentennial caption says Woolworth later occupied the Hart Building at 602; the April 1925 ad places the new Woolworth store at 504.)',
    evidence: 'B', sign: 'WOOLWORTH 5 & 10', awning: false, canopy: false, brick: 0x8e4636,
    notes: '2-story brick.',
    businessBullets: [
      "April 1925 Benton Evening News ad: “F. W. WOOLWORTH CO. — 504 West Side Square — The Only Strictly 5 and 10c Store in Benton.”",
      "Previous occupant: an April 1925 news item states Woolworth Store No. 1386 opened in the building formerly occupied by the Benton Hardware and Furniture Company on the west side of the square.",
      "Grand opening: opened for inspection Friday, April 24, 1925, and held its grand opening Saturday, April 25, 1925 at 8 a.m., with orchestra music and balloons for the children.",
      "Address verification: exact Sanborn address (504) verified. (The Sesquicentennial caption notes Woolworth later occupied the Hart Building at 602, but the April 1925 ad places the new store at 504.)",
      "Former occupant: Benton Hardware & Furniture Co. was organized in June 1918, with M. G. Monroe president. The 1920 War History places it at the northwest corner on West Main Street, in the former Burkett store (Baird & Frier p. 320).",
      "Store manager: H. R. Haycroft, formerly manager of Woolworth stores at Hopkinsville, Ky., managed Woolworth Store No. 1386 at its April 25, 1925 opening.",
      "Upstairs use: an April 1925 news story says that on the second floor “is located the stock room and the ladies’ rest room” — stock and customer space, not living quarters.",
    ],
  }),
  west({
    id: 'w505', address: '505 Public Square', title: 'J. L. Browning’s Book Store / 505', z0: -78.8, z1: -40.8,
    stories: 2, height: 28, material: 'brick', occupancy: 'S; blue strip at front; 1-row iron posts',
    business: 'J. L. Browning’s Book Store (Browning Bldg.)',
    businessNote: 'June 1925 Benton Evening News ad: “J. L. BROWNING’S BOOK STORE — Browning Bldg., W. Side Square.” West side verified; the Browning Building’s exact Sanborn number is not stated. 505 is the wide west-side front with iron posts. Placement tentative. 1917–1918 yearbook ads: “Browning’s Book Store — West Side Square — School Supplies, Magazines, Fine Stationery, Spaulding Athletic Goods.” 1919 Scarab: “WE ALL GO THERE.”',
    tenantSource: 'Upstairs tenants named in the 1917–1919 yearbook / Scarab ads. No 1925 upstairs roster for the Browning Building has been found; Dr. Vise and W. F. Spiller had moved to the First National Bank Building by 1920.',
    tenants: [
      { name: 'Dr. H. A. Vise', detail: '“Browning Building” (moved to Suite 412, First National Bank Bldg. by 1920)', source: '1917–1919 ads' , era: 'earlier' },
      { name: 'W. F. Spiller, Lawyer', detail: '“Browning Building” (Suite 415, First National Bank Bldg. by 1920)', source: '1918 yearbook' , era: 'earlier' },
      { name: 'Mrs. J. W. Johnson', detail: '“First Class Millinery — Up-Stairs Browning Bldg.”', source: '1919 Scarab' , era: 'earlier' },
    ],
    evidence: 'B', sign: 'BROWNING\'S BOOKS', awning: false, canopy: false, brick: 0x844032,
    notes: 'Blue Sanborn strip at the front; iron posts inside.',
    businessBullets: [
      "June 1925 Benton Evening News ad: “J. L. BROWNING’S BOOK STORE — Browning Bldg., W. Side Square.”",
      "1925 Publishers’ Weekly directory: lists “Browning’s Book Store (J. L. Browning)” as Benton’s only bookstore, under General, News, Educational, Juvenile, and Gift.",
      "Earlier yearbook ads: 1917–1918 ads list “Browning’s Book Store — West Side Square — School Supplies, Magazines, Fine Stationery, Spaulding Athletic Goods”; 1919 Scarab adds “WE ALL GO THERE.”",
      "Verification: West side verified; exact Sanborn number of the Browning Building is not stated, so placement at 505 (the wide west-side front with iron posts) is tentative.",
      "Browning corner: the 1920 War History associates Thomas S. Browning with the Levi Browning Building, the “old Browning corner” (Baird & Frier p. 327).",
      "1893 view: Clara Lu Keener’s 1953 sketch captions an 1893 photograph of the southwest corner of the Square, naming Browning’s Book Store between the Levi Browning General Store and B. E. Webster’s Drug Store. That is an earlier location; the 1925 ads place J. L. Browning’s Book Store on the West Side.",
      "Early hotel prices: William R. Browning kept Benton’s first hotel, charging 10 cents a meal and 25 cents for supper, lodging, and breakfast (Aiken p. 85; Goodspeed p. 408). That hotel stood on Lot 39, west of the public square, not necessarily in this bookstore.",
      "Disambiguation: J. L. Browning’s Book Store is a different business from Browning-Threewitt Undertaking Co. at 502 Public Square.",
      "Vital record: J. L. Browning was John Levi Browning (Benton Township High School class of 1885), who died December 27, 1940 in Benton, Illinois Death Certificate No. 327 (death-certificate index). His birth date and home street address remain open.",
    ],
    photoRefs: BROWNING_BOOK_STORE_PHOTOS,
  }),
  west({
    id: 'w506', address: '506 Public Square', title: '506 West Side', z0: -40.8, z1: -17.8,
    stories: 2, height: 28, material: 'brick', occupancy: 'S; small frame addition at SE corner',
    business: 'West-side storefront', businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'A', sign: 'STORE', awning: false, canopy: true, brick: 0x7c3c2e,
    notes: '2 stories, 28 ft, corner on W. Main. Archival “Looking down West Main from Benton Square” photo confirms dark brick, projecting 2nd-floor bay window, dark canvas awning, and 3-light crossbar sidewalk lamps.',
    noteBullets: [
      "Sanborn: 2 stories, 28 ft, corner on West Main Street.",
      "Archival photo: “Looking down West Main from Benton Square” winter postcard confirms dark brick, projecting 2nd-floor bay window, dark canvas awning, and 3-light crossbar sidewalk lamps.",
    ],
    photoRefs: WARREN_BURKETT_PHOTOS,
  }),
  west({
    id: 'w601', address: '602 Public Square', title: 'Hart Building', z0: 32.4, z1: 92.0,
    photoRefs: HART_BUILDING_PHOTOS,
    stories: 2, height: 28, material: 'brick', occupancy: 'S; 2-rows iron posts, lot 46',
    business: 'Hart Building (Hart block)',
    businessNote: 'West Side of the Square, just south of West Main. The 1912 photo in the 1991 Sesquicentennial book shows this two-story, three-bay brick building as Nolen Mercantile Co., with window lettering “LADIES READY-TO-WEAR, DRY GOODS, SHOES” and “MENS FURNISHINGS, GROCERIES, FURNITURE.” The book notes it was later F. W. Woolworth and, by 1991, Hart & Hart Attorneys and Hart’s Hallmark. The 1918–1920 Scarab ads list Hart & Hart, Lawyers, “Hart Building, West Side of Square.” Hart & Hart was founded by William Henry Hart (born 1862), admitted to the bar in the late 1880s and elected county judge in 1898; his son William W. was the junior member around 1920, and City Attorney Marion Hart was in the city’s January 1925 delegation to the Illinois Firemen’s Convention. 1923: Dr. Hart’s Drug Store, “New Building, W. Side Square.” The 1948 directory lists the Hart Building at 602 Public Square.',
    evidence: 'A', sign: 'HART BLOCK', awning: false, canopy: true, brick: 0x6f3126,
    tenantSource: 'Upstairs offices named in the 1918–1919 Benton yearbook / Scarab ads. These listings run through the 1920 Scarab at the latest and are not confirmed for 1925.',
    tenants: [
      { name: 'Hart & Hart, Lawyers', detail: '“Hart Building, West Side of Square”', source: '1918 yearbook, 1919 & 1920 Scarab' , era: 'earlier' },
      { name: 'Roy C. Martin, Lawyer', detail: '“Hart Bldg.”', source: '1918 yearbook & 1919 Scarab' , era: 'earlier' },
    ],
    notes: '1912 Prospects of Franklin County (Hart & Williams) elevation: dark brick 2-story corner block with three wide Chicago-style second-floor window bays, striped awnings over all three bays, stone-capped pilasters, decorative parapet panels, and continuous ground-floor striped awning over wide display windows. Field-verified three-bay variegated tapestry-brick front crowned by carved stone nameplates (WALTER W. WILLIAMS, HART-WILLIAMS COAL CO, WILLIAM H. HART) above Chicago windows, white steel I-beam lintel with rosette bolt washers, fluted cast-iron corner pilasters, and a nine-window segmental-arch north flank along W. Main St.', depth: 82,
    businessBullets: [
      "Location: West Side of the Square, just south of West Main (listed as Hart Building, 602 Public Square, in the 1948 directory).",
      "1912 archival photo (1991 Sesquicentennial book): shows this 2-story, 3-bay brick building as Nolen Mercantile Co., with window lettering “LADIES READY-TO-WEAR, DRY GOODS, SHOES” and “MENS FURNISHINGS, GROCERIES, FURNITURE.”",
      "Hart & Hart, Lawyers: 1918–1920 Scarab ads list “Hart Building, West Side of Square.” Founded by William Henry Hart (b. 1862; admitted to the bar late 1880s, county judge 1898), with son William W. as junior member c. 1920 and City Attorney Marion Hart in the January 1925 Illinois Firemen’s Convention delegation.",
      "Later & 1923 occupants: 1923 lists Dr. Hart’s Drug Store (“New Building, W. Side Square”); Sesquicentennial notes it later housed F. W. Woolworth and, by 1991, Hart & Hart Attorneys and Hart’s Hallmark.",
      "Owner residence: William H. Hart did not live above the Hart Building; he lived off the Square at 803 South Main St., Benton. The building held the law offices of Hart & Hart; no residential quarters are confirmed.",
    ],
    noteBullets: [
      "Sanborn: 2 stories, 28 ft, corner on West Main; 2 rows of iron posts, lot 46.",
      "Photo-verified: 1912 “Hart and Williams” / Nolen Mercantile photographs and the West Main winter postcard confirm dark brick, three wide Chicago-style upper window bays, striped awnings, and 3-light crossbar lamps.",
    ],
  }),
  west({
    id: 'w603', address: '603 Public Square', title: '603 West Side', z0: 92.0, z1: 112.2,
    stories: 2, height: 28, material: 'brick', occupancy: 'S (store)',
    business: 'West-side storefront',
    businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: false, canopy: false, brick: 0x9a4a38,
    notes: '2-story brick.',
  }),
  west({
    id: 'w605', address: '605 Public Square', title: '605 West Side', z0: 112.2, z1: 131.6,
    stories: 2, height: 30, material: 'brick', occupancy: 'S, lot 51, skylights',
    business: 'West-side storefront', businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: false, canopy: false, brick: 0x8a4434,
    notes: '2 stories, 30 ft.',
  }),
  west({
    id: 'w606', address: '606 Public Square', title: '606 Southwest corner', z0: 131.6, z1: 152.3,
    stories: 2, height: 28, material: 'brick', occupancy: 'S; yellow canopy wrapping the SW corner',
    business: 'Southwest corner store',
    businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: true, canopy: true, brick: 0x7c3c2e,
    notes: 'Canopy wraps the southwest corner.',
  }),

  east({
    id: 'e1207', address: '1207 Public Square', title: 'Hudson Hotel', z0: -167.2, z1: -154.6,
    stories: 3, height: 40, material: 'brick', occupancy: 'S HUDSON HOTEL, lot 35',
    business: 'Hudson Hotel Building',
    businessNote: 'Northeast corner of the Square. The Hudson Hotel was established by Joseph J. Hudson, who came to Benton in 1877; the county history places its construction shortly after 1897–98, and a county biography describes it as a two-story, twenty-eight-room hotel. An early scrapbook photo shows the Old Hudson House as a two-story brick corner building with a bracketed cornice, a roof sign reading “HUDSON HOUSE,” and a wraparound wooden porch, when the Square was still a dirt road. The 1925 Sanborn shows the HUDSON HOTEL as a three-story block, and the hotel was operating in 1925 under proprietor Amy Groverman. A Benton News photo of 11 March 1950 shows the ruins after fire destroyed the 72-room hotel. Hudson Hotel Bldg.: W. B. Martin & Co. (1921–22), Epstein’s shoes (1922), Pope’s shoes (1926–27).',
    evidence: 'B', sign: 'HUDSON HOTEL', awning: false, canopy: false, brick: 0x6e342c,
    notes: 'Only 3-story row on the east side north of E. Main. Standpipe and fire escape noted.',
    businessBullets: [
      "Founding & early hotel: established by Joseph J. Hudson (who came to Benton in 1877) on the northeast corner of the Square; county history places construction shortly after 1897–98 as a 2-story, 28-room brick hotel.",
      "Early archival photo: shows the “Old Hudson House” as a 2-story brick corner building with bracketed cornice, “HUDSON HOUSE” roof sign, and wraparound wooden porch overlooking the unpaved Square.",
      "1925 status: September 1925 Sanborn shows the HUDSON HOTEL as a 3-story block, operating in 1925 under proprietor Amy Groverman.",
      "Ground-floor & building tenants: W. B. Martin & Co. (1921–22), Epstein’s shoes (1922), Pope’s shoes (1926–27).",
      "Later history: fire destroyed the 72-room hotel in March 1950 (Benton News photo, March 11, 1950).",
      "Nearby cafes: Aiken’s 1918 history names Allen’s cafe on East Street and Jed’s cafe in the McCreery block, on the southeast corner, as leading cafes near the Hudson Hotel.",
    ],
    after1925: [
      "A three-building fire on March 10, 1950, destroyed the 72-room Hudson Hotel; firefighters battled it for nine hours, and two guests died (The Bend Bulletin, Mar. 10, 1950, p. 6).",
      "A Benton News photograph of March 11, 1950, shows the ruins afterward.",
    ],
    noteBullets: [
      "Only 3-story row on the east side north of East Main.",
      "Sanborn notes standpipe and fire escape.",
    ],
  }),
  east({
    id: 'e1206', address: '1206 Public Square', title: 'Hudson Hotel', z0: -154.6, z1: -138.8,
    stories: 3, height: 40, material: 'brick', occupancy: 'S HUDSON HOTEL',
    business: 'Hudson Hotel Building', businessNote: 'Part of the 3-story Hudson Hotel block.',
    evidence: 'B', sign: 'HUDSON HOTEL', awning: false, canopy: false, brick: 0x6e342c,
    notes: '3 stories, 40 ft.',
    after1925: [
      "A three-building fire on March 10, 1950, destroyed the 72-room Hudson Hotel; firefighters battled it for nine hours, and two guests died (The Bend Bulletin, Mar. 10, 1950, p. 6).",
      "A Benton News photograph of March 11, 1950, shows the ruins afterward.",
    ],
  }),
  east({
    id: 'e1205', address: '1205 Public Square', title: 'Pope’s shoes / Hudson Hotel', z0: -138.8, z1: -118.3,
    stories: 3, height: 40, material: 'brick', occupancy: 'S HUDSON HOTEL',
    business: 'Pope’s shoe store (Hudson Hotel Bldg.)', businessNote: '1925 Scarab ad: “POPE’S — ‘We Fit Feet’ — The Place To Buy GOOD SHOES — Hudson Hotel Bldg., East Side Sq.” An April 1925 Benton Evening News item also places “J. Pope’s Shoe Store” in the Hudson Hotel Building. Building verified; which Hudson Hotel storefront is not stated.',
    evidence: 'B', sign: 'POPE\'S SHOES', awning: false, canopy: false, brick: 0x6e342c,
    notes: '3-story brick.',
    businessBullets: [
      "1925 Scarab ad: “POPE’S — ‘We Fit Feet’ — The Place To Buy GOOD SHOES — Hudson Hotel Bldg., East Side Sq.”",
      "April 1925 Benton Evening News: also places “J. Pope’s Shoe Store” in the Hudson Hotel Building.",
      "Verification: building verified; which Hudson Hotel storefront is not stated.",
      "Christmas Day 1924: wire reports say a fire believed to have started from an oil stove destroyed a business block on East Main Street in Benton, hitting the J. E. Pope shoe store, the Central Illinois Public Service office, Crista Ladies Wear, and H. A. Vise grocery (Quincy Daily Herald, Dec. 26, 1924; Murphysboro Daily Independent, Dec. 27, 1924). Those reports name East Main Street rather than the Public Square.",
    ],
  }),
  east({
    id: 'e1204', address: '1204 Public Square', title: 'Metropolitan Candy Co.', z0: -118.3, z1: -98.4,
    stories: 2, height: 28, material: 'brick', occupancy: 'S (store)',
    business: 'Metropolitan Candy Company',
    businessNote: 'Metropolitan Candy Co. advertised East Side Square, 1921–27. Exact door is not printed.',
    evidence: 'B', sign: 'METROPOLITAN CANDY', awning: true, canopy: false, brick: 0x8c4434,
    notes: '2-story brick.',
    businessBullets: [
      "1920 Scarab & 1921–27 ads: Metropolitan Candy Company advertised East Side of Square (“The Only Confectionery In Town For Home Made Candies”).",
      "Verification: East side verified; exact door number is not printed.",
      "Proprietors: the 1920 Franklin County War History (p. 322) names Tom Bastas, George Kladis, and Spiras Bastas as proprietors, who arrived in June 1919.",
      "Residence: Tom and Laura Bastas later lived in a separate two-story house next door to attorney Sid Ward, not above the store.",
    ],
    photoRefs: METROPOLITAN_CANDY_PHOTOS,
  }),
  east({
    id: 'e1203', address: '1203 Public Square', title: 'George Hale jewelry / 1203', z0: -98.4, z1: -59.1,
    stories: 2, height: 30, material: 'brick', occupancy: 'S (store)',
    business: 'George Hale jewelry store', businessNote: 'February 1925 Benton Evening News: “George Hale who conducts a jewelry store on the east side of the square,” whose plate-glass front was pierced by a bullet during a car-theft chase. East side verified; exact door not printed, so placement on 1203 is tentative. The parapet reads “SWOFFORD 1883”; the 1948 directory lists 1201–1203 as the Swofford Building.',
    tenantSource: 'Earlier upstairs tenants named in the 1918–1919 yearbook / Scarab ads (before several moved to the new First National Bank Building).',
    tenants: [
      { name: 'N. I. Glenn, Attorney at Law', detail: '“Swofford Building”', source: '1918 yearbook & 1919 Scarab' , era: 'earlier' },
      { name: 'R. E. Smith, Lawyer', detail: '“Swofford Building”', source: '1918 yearbook' , era: 'earlier' },
      { name: 'W. C. Choisser, Lawyer', detail: '“Swofford Building”', source: '1919 Scarab' , era: 'earlier' },
      { name: 'Burkhart’s Shoe Store', detail: '“Swofford Bldg., East Side Square — Pay Cash, Save Money”', source: '1917–1920 ads' , era: 'earlier' },
    ],
    evidence: 'B', sign: 'GEO. HALE JEWELER', awning: false, canopy: false, brick: 0x944838,
    notes: '2-story brick, about 39 ft front.',
    businessBullets: [
      "February 1925 Benton Evening News: “George Hale who conducts a jewelry store on the east side of the square,” whose plate-glass front was pierced by a bullet during a car-theft chase.",
      "Building identity: parapet reads “SWOFFORD 1883”; the 1948 directory lists 1201–1203 as the Swofford Building.",
      "Verification: East side verified; exact door not printed, so placement on 1203 is tentative.",
      "Name check: page images of the 1925 Benton Evening News read “GEO. L. HALE”; the earlier reading “O. L. Hale” was an OCR error.",
      "January–May 1925: a January 23, 1925 auction ad (“GEO. L. HALE, Jeweler, BENTON, ILLINOIS”) offered about $500 in diamonds, watches, jewelry, silverware and cut glass; on May 5, 1925 (p. 4) the paper reported Hale’s Jewel Shop on the east side of the square was moving to Wood River after five years in Benton. Hale fits January through early May 1925; the successor occupant was not found.",
      "Street number: no source prints a number for Hale’s shop, so Hale at 1203 specifically is unproven.",
    ],
  }),
  east({
    id: 'e1201', address: '1201 Public Square', title: '1201 East Side', z0: -59.1, z1: -18.2,
    stories: 2, height: 33, material: 'brick', occupancy: 'S (store)',
    business: 'East-side storefront', businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: true, canopy: false, brick: 0x7e3c30,
    notes: '2 stories, 33 ft, corner on E. Main.', depth: 80,
  }),
  east({
    id: 'e1106', address: '1106 Public Square', title: '1106 Bank', z0: 31.5, z1: 52.4,
    stories: 2, height: 28, material: 'brick', occupancy: 'Bank; yellow canopy along 1104–1106',
    business: 'Bank',
    businessNote: 'Sanborn labels a bank. Mercantile Bank advertised “on the square” without a side. 1917 yearbook: Mercantile Bank & Trust Company, “EDUCATION and FINANCE.” 1919 Scarab: “Plant Your Dollars in This Institution of Finance and Cultivate Your Account.” 1920 Scarab: 4% on time certificates and savings. Which east-side bank front was the Mercantile Bank in 1925 is not confirmed.',
    tenantSource: 'Offices “over Mercantile Bank” named in the 1916–1919 yearbook / Scarab ads; shown here because this is an east-side bank front, but the identification is not confirmed. None is confirmed here for 1925.',
    tenants: [
      { name: 'Clyde G. Heasley', detail: 'General insurance & real estate · “Office Over Mer. Bank Building”', source: '1916 Notneb' , era: 'earlier' },
      { name: 'Vincent Christian', detail: 'Tailoring · “Over Mercantile Bank, East Side Square”', source: '1918 yearbook' , era: 'earlier' },
      { name: 'Benj. Eovaldi', detail: 'Public stenographer & court reporting · “Over Mercantile Bank” (Suite 619, First National Bank Bldg. by 1920)', source: '1919 Scarab' , era: 'earlier' },
    ],
    evidence: 'C', sign: 'BANK', awning: true, canopy: true, brick: 0x6e4034,
    notes: 'Corner on E. Main. Canopy over the sidewalk.',
    businessBullets: [
      "1925 Sanborn: labels this storefront as a bank.",
      "Mercantile Bank & Trust Co. ads: advertised “on the square” without naming a side—1917 yearbook (“EDUCATION and FINANCE”), 1919 Scarab (“Plant Your Dollars in This Institution of Finance and Cultivate Your Account”), 1920 Scarab (4% on time certificates and savings).",
      "Verification: which east-side bank front was Mercantile Bank in 1925 is not confirmed. The storefront window on this front is lettered “Benton State Bank.”",
      "Benton State Bank, east side: grew out of Ward & Moore, the county’s first bank, begun on the south side in 1875. The bank moved to a dedicated building in 1883, incorporated January 2, 1898, and occupied the east side from 1902 (Baird & Frier, 1920, pp. 292–293; Aiken pp. 90, 92). Earlier ads say “Incorporated 1897.”",
      "World War I: the Franklin County Red Cross kept its headquarters room in the Benton State Bank (Baird & Frier, 1920, p. 37).",
      "1920 standing: $50,000 capital in 1918; resources of $1,119,524.07 on June 30, 1920 (Baird & Frier p. 293; Aiken p. 90).",
    ],
    after1925: [
      "Which east-side bank occupied 1103 and which occupied 1106 is still unconfirmed, so these later fates are not assigned to a specific front.",
      "Mercantile Bank & Trust Co. closed on September 30, 1927 (People v. Ohle, 345 Ill. 405).",
      "Benton State Bank became insolvent after its president, Robert R. Ward, died on October 19, 1929; its liabilities exceeded $1,000,000 (Branhorst v. Stamper, 271 Ill. App. 296).",
      "The successor Illinois Bank & Trust Co. operated from March 21 to September 24, 1930.",
    ],
    photoRefs: MERCANTILE_BANK_PHOTOS,
  }),
  east({
    id: 'e1105', address: '1105 Public Square', title: '1105 East Side', z0: 52.4, z1: 72.2,
    stories: 2, height: 28, material: 'brick', occupancy: 'S, lot 47',
    business: 'East-side storefront', businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: true, canopy: true, brick: 0x8a4434,
    notes: 'Canopy continues from 1106.',
  }),
  east({
    id: 'e1104', address: '1104 Public Square', title: '1104 East Side', z0: 72.2, z1: 92.8,
    stories: 2, height: 28, material: 'brick', occupancy: 'S; canopy',
    business: 'East-side storefront', businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: true, canopy: true, brick: 0x924838,
    notes: '2-story brick.',
  }),
  east({
    id: 'e1103', address: '1103 Public Square', title: '1103 Bank', z0: 92.8, z1: 112.9,
    stories: 2, height: 28, material: 'brick', occupancy: 'Bank',
    business: 'Bank', businessNote: 'Sanborn labels a bank; 1925 name not confirmed.',
    evidence: 'C', sign: 'BANK', awning: false, canopy: false, brick: 0x6a3c30,
    notes: '2-story bank front.',
    after1925: [
      "Which east-side bank occupied 1103 and which occupied 1106 is still unconfirmed, so these later fates are not assigned to a specific front.",
      "Mercantile Bank & Trust Co. closed on September 30, 1927 (People v. Ohle, 345 Ill. 405).",
      "Benton State Bank became insolvent after its president, Robert R. Ward, died on October 19, 1929; its liabilities exceeded $1,000,000 (Branhorst v. Stamper, 271 Ill. App. 296).",
      "The successor Illinois Bank & Trust Co. operated from March 21 to September 24, 1930.",
    ],
  }),
  east({
    id: 'e1102', address: '1102 Public Square', title: 'Stegmeyer-Woolard Drug', z0: 112.9, z1: 131.8,
    stories: 2, height: 28, material: 'brick', occupancy: 'Drugs, lot 50',
    business: 'Stegmeyer-Woolard Drug Company',
    businessNote: '1925–27: East Side Square, Phone Main 493. Drugs, Victrola Shop, ice cream. Probable match to the Sanborn drug store.',
    evidence: 'B', sign: 'STEGMEYER-WOOLARD', awning: true, canopy: false, brick: 0x7a3c30,
    notes: 'Drug store south of the east-side banks.',
    businessBullets: [
      "1925–27: Stegmeyer-Woolard Drug Company, East Side Square, Phone Main 493 — Drugs, Victrola Shop, ice cream.",
      "Verification: probable match to the Sanborn drug store at 1102.",
      "Proprietors: G. S. Stegmeyer and F. W. (Ford) Woolard, who rented the store from A. M. and Rosella Duncan (Duppe v. Duncan, 277 Ill. App. 41, 1934).",
    ],
  }),
  east({
    id: 'e1101', address: '1101 Public Square', title: 'W. E. Campbell Hardware', z0: 131.8, z1: 151.3,
    stories: 2, height: 28, material: 'brick', occupancy: 'S (store)',
    business: 'W. E. Campbell Hardware & Furniture',
    businessNote: '1923–27: hardware, S. E. Corner Square; furniture on Main; radios and radio supplies. Pope’s / Capitol Cafe also advertised the S. E. corner in 1925. 1919 Scarab: Campbell Hardware Co., “Big Furniture Room on E. Main St.; Hardware Room S. E. Cor. Public Square,” phone 37.',
    evidence: 'B', sign: 'W. E. CAMPBELL', awning: true, canopy: false, brick: 0x6e382c,
    notes: 'Southeast corner of the square. Surviving 1886 red-brick facade retains its arched stone I.O.O.F. 1886 datestone with three-link Odd Fellows emblem between two tall segmental-arch windows, corbeled brick dentil cornice, and a five-bay segmental-arch south flank facing the Capitol Theatre alley.',
    businessBullets: [
      "1923–27: W. E. Campbell Hardware & Furniture — hardware at S. E. Corner Square, furniture on Main, plus radios and radio supplies.",
      "1919 Scarab ad: Campbell Hardware Co., Phone 37 — “Big Furniture Room on E. Main St.; Hardware Room S. E. Cor. Public Square.”",
      "Neighboring SE corner listing: Pope’s / Capitol Cafe also advertised the S. E. corner in 1925.",
      "Odd Fellows’ Block: built about 1886 on the southeast corner and associated with Campbell Hardware (Aiken pp. 89, 91; Baird & Frier p. 298).",
      "Opening: W. E. Campbell Hardware & Furniture opened February 10, 1913; Campbell’s son Maurice was associated with the business (Southern Illinoisan, Feb. 13, 1977).",
      "Odd Fellows: the structure was originally built by the Odd Fellows around 1886. Whether an Odd Fellows hall was still active here in 1925 is not confirmed, so none is shown.",
    ],
    photoRefs: CAMPBELL_HARDWARE_PHOTOS,
  }),

  south({
    id: 's801', address: '801 Public Square', title: 'George McReynolds / 801', x0: -144.9, x1: -124.2,
    stories: 2, height: 28, material: 'brick', occupancy: 'S; blue strip at front corner',
    business: 'George McReynolds (men’s and boys’ clothing)', businessNote: '1925 Benton Evening News ads (January and March): George McReynolds, men’s and boys’ clothing and shoes, “South Side Square.” 1923 Scarab ad also “S. Side Square.” South side verified; exact door not printed, so placement on the southwest-corner storefront 801 is tentative. Earlier ads as Pope & McReynolds: “KING QUALITY Is the Shoe of Shoes” (1916 Notneb) and “Clothing, Shoes and Gent’s Furnishings” (1917–1918).',
    evidence: 'B', sign: 'GEO. McREYNOLDS', awning: false, canopy: false, brick: 0x8a4434,
    notes: '2-story brick.',
    businessBullets: [
      "1925 Benton Evening News (Jan & Mar) & 1923 Scarab: George McReynolds, men’s and boys’ clothing and shoes, “South Side Square.”",
      "Earlier partnership (Pope & McReynolds): “KING QUALITY Is the Shoe of Shoes” (1916 Notneb) and “Clothing, Shoes and Gent’s Furnishings” (1917–1919 yearbooks).",
      "Verification: South side verified; exact door not printed, so placement on southwest-corner storefront 801 is tentative.",
    ],
    photoRefs: MCREYNOLDS_PHOTOS,
  }),
  south({
    id: 's802', address: '802 Public Square', title: 'A. D. Jackson Saddlery', x0: -124.2, x1: -104.1,
    stories: 2, height: 30, material: 'brick', occupancy: 'S; canopy; factory label',
    business: 'A. D. Jackson Saddlery Co.',
    businessNote: 'Sanborn writes A. D. Jackson Saddlery Co. on the lawn: steam heat, electric lights, auto sprinklers, city water. Yearbook ads mark the firm’s founding: “1855 — 65 Years — 1920,” selling harness, collars, saddles, carriage robes and horse blankets — “Everything for the Horse.” An early reminiscence places the A. D. Jackson Saddlery factory east of Werner’s Meat Market. The 1918 county history says A. D. Jackson organized the firm “in a very early day,” that its old frame buildings burned in 1896 and a new building went up in 1897–98, and that it “manufactures more harness and collars than any institution of its kind in the Middle West.”',
    evidence: 'B', sign: 'A. D. JACKSON SADDLERY', awning: true, canopy: true, brick: 0x7a3c2e,
    notes: 'Long canopy over the sidewalk in front of 802–806.',
    businessBullets: [
      "1925 Sanborn: labels A. D. Jackson Saddlery Co. across the block, noting steam heat, electric lights, auto sprinklers, and city water.",
      "Yearbook ads: mark the firm’s founding (“1855 — 65 Years — 1920”), selling harness, collars, saddles, carriage robes, and horse blankets — “Everything for the Horse.”",
      "History (1918 county history & reminiscences): organized by A. D. Jackson “in a very early day” east of Werner’s Meat Market; old frame buildings burned in 1896, rebuilt in 1897–98, manufacturing “more harness and collars than any institution of its kind in the Middle West.”",
      "August 1855: encouraged by his friend Sam K. Casey, A. D. Jackson opened a small harness store in Benton, when “Benton was then a small town just starting to grow” (Smith, 1912, Vol. II, p. 810).",
      "Fire loss: Smith’s 1912 history dates the fire to 1897, a $40,000 loss with no insurance, and says the firm rebuilt covering practically a city block. Aiken’s 1918 history dates the burning of the old frame buildings to 1896.",
      "Officers around 1920: Charles A. Jackson, president and treasurer; Anna Belle Reed, vice-president; W. A. Gott, secretary (1920 county war history, p. 309).",
      "Werner Bros. Meat Market: established about 1887 “on the square,” with ammonia cold storage (Baird & Frier, 1920, p. 325). An early reminiscence places Jackson’s saddlery east of Werner’s Meat Market.",
      "Upstairs use: the September 1925 Sanborn map writes “FACTORY” across the saddlery block, and the 1910 Sanborn labels the second floor “Factory 2nd” — saddlery factory and stock space, not a family flat.",
    ],
    photoRefs: JACKSON_SADDLERY_PHOTOS,
  }),
  south({
    id: 's803', address: '803 Public Square', title: 'A. D. Jackson Saddlery', x0: -104.1, x1: -85.4,
    stories: 2, height: 32, material: 'brick', occupancy: 'S; canopy',
    business: 'A. D. Jackson Saddlery Co.', businessNote: 'Part of the saddlery front.',
    evidence: 'B', sign: '', awning: true, canopy: true, brick: 0x74382c,
    notes: '2 stories, 32 ft.',
    photoRefs: JACKSON_SADDLERY_PHOTOS,
    businessBullets: [
      "Upstairs use: the September 1925 Sanborn map writes “FACTORY” across the saddlery block, and the 1910 Sanborn labels the second floor “Factory 2nd” — saddlery factory and stock space, not a family flat.",
    ],
  }),
  south({
    id: 's804', address: '804 Public Square', title: 'A. D. Jackson Saddlery', x0: -85.4, x1: -66.2,
    stories: 2, height: 30, material: 'brick', occupancy: 'S; canopy',
    business: 'A. D. Jackson Saddlery Co.', businessNote: 'Part of the saddlery front.',
    evidence: 'B', sign: '', awning: true, canopy: true, brick: 0x7e3e30,
    notes: '2-story brick.',
    photoRefs: JACKSON_SADDLERY_PHOTOS,
    businessBullets: [
      "Upstairs use: the September 1925 Sanborn map writes “FACTORY” across the saddlery block, and the 1910 Sanborn labels the second floor “Factory 2nd” — saddlery factory and stock space, not a family flat.",
    ],
  }),
  south({
    id: 's806', address: '806 Public Square', title: 'A. D. Jackson Saddlery', x0: -66.2, x1: -46.7,
    stories: 2, height: 30, material: 'brick', occupancy: 'S; canopy',
    business: 'A. D. Jackson Saddlery Co.', businessNote: 'East end of the saddlery canopy. Founded by A. D. Jackson (1829–1906) in 1855 and operated in 1925 by his son Charles A. Jackson (born 1866).',
    evidence: 'B', sign: 'SADDLERY', awning: true, canopy: true, brick: 0x6e342a,
    notes: '2-story brick.',
    photoRefs: JACKSON_SADDLERY_PHOTOS,
    businessBullets: [
      "Upstairs use: the September 1925 Sanborn map writes “FACTORY” across the saddlery block, and the 1910 Sanborn labels the second floor “Factory 2nd” — saddlery factory and stock space, not a family flat.",
    ],
  }),
  south({
    id: 's807', address: '807 Public Square', title: 'O. Q. Wilson jeweler / 807', x0: -46.7, x1: -25.3,
    stories: 2, height: 32, material: 'brick', occupancy: 'S, lot 50',
    business: 'O. Q. Wilson, jeweler and optician', businessNote: 'May 1925 Benton Evening News ad: “O. Q. WILSON — The Up-to-Date Jeweler — South Side Square.” 1923 Scarab ad also S. Side Square. South side verified; exact door not printed, so placement on 807 (corner on S. Main) is tentative.',
    evidence: 'B', sign: 'O. Q. WILSON JEWELER', awning: false, canopy: true, brick: 0x8c4636,
    notes: '2 stories, 32 ft.',
    businessBullets: [
      "May 1925 Benton Evening News & 1923 Scarab: “O. Q. WILSON — The Up-to-Date Jeweler — South Side Square” (earlier partnered as Ellis & Wilson, Jewelers and Opticians, in 1919–1920 Scarab ads).",
      "Verification: South side verified; exact door not printed, so placement on 807 (corner on S. Main) is tentative.",
      "Advertising hand fan (Franklin County Historic Jail Museum): “WILSON’S — THE UP-TO-DATE JEWELER — Diamonds, Watches, Jewelry, Clocks and Silverware — Fine Watch and Jewelry Repairing — Eyes Tested, Glasses Fitted — South Side Square, Benton, Ill.” The same slogan and South Side Square location match O. Q. Wilson’s 1925 ads; the 1927 advertisers book lists O. Q. Wilson, Optician, on the South Side Square.",
    ],
    photoRefs: WILSON_JEWELER_PHOTOS,
  }),
  south({
    id: 's901', address: '901 Public Square', title: 'J. V. Walker & Sons', x0: 25.6, x1: 47.4,
    stories: 3, height: 36, material: 'brick', occupancy: 'S; HALL 3RD',
    business: 'J. V. Walker and Sons',
    businessNote: '1925–26: men’s clothing, So. Side Square, Phone 374. Walker was in the Ward Building in 1922.',
    evidence: 'B', sign: 'J. V. WALKER & SONS', awning: true, canopy: false, brick: 0x6a342c,
    notes: '3-story south-side row; hall on the 3rd floor.',
    businessBullets: [
      "1925–26: J. V. Walker & Sons — men’s clothing, South Side Square, Phone 374.",
      "Earlier location: Walker was in the Ward Building in 1922.",
      "Founder: J. Vince Walker (1858–1913) opened his Carterville clothing store in 1884 and directed the business until his death in October 1913; his eldest son, Fred Walker, then became head of the firm. When a Benton store opened, Mr. Brown of the Carterville store was sent to Benton (Marion Illinois History Preservation, “J.V. Walker and Sons”).",
    ],
    after1925: [
      "The final J. V. Walker & Sons stores, in Benton, Marion, and Herrin, were liquidated and closed on January 20, 1979 (Marion Daily Republican, Jan. 11, 1979).",
    ],
    photoRefs: SOUTH_MAIN_PHOTOS,
  }),
  south({
    id: 's902', address: '902–903 Public Square', title: 'Ward Building', x0: 47.4, x1: 84.7,
    stories: 3, height: 50, material: 'brick', occupancy: 'S; HALL 3RD, lot 61',
    business: 'Ward Building / Benton Public Library',
    businessNote: 'Largest building on the square. Benton’s first Public Library opened here August 15, 1924, in rooms 27–29, under librarian Miss Helen S. Dickson. The 1916–1920 yearbook ads name many lawyers, abstract companies and a dentist with offices in the Ward Building. The 1948 directory lists the Ward Building at 904–906 Public Square with the Masonic Temple upstairs.',
    tenantSource: '1925 roster: the Public Library (opened here August 1924) and the American Legion club room (recorded December 1925). Other offices were advertised in the 1916 Notneb, 1917–1918 yearbooks and 1919–1920 Scarab and are not confirmed here for 1925.',
    tenants: [
      { name: 'Benton Public Library', detail: 'Rooms 27–29, leased January 13, 1924, opened August 15, 1924 · librarian Miss Helen S. Dickson (hired spring 1924 at $1,500/yr)', source: '1924 records' },
      { name: 'American Legion Post 280', detail: 'Club room in the Ward Building (Dec. 1925)', source: 'Legion Centennial Archive' },
      { name: 'Hudson & Stilley', detail: 'Room 31 · Complete abstracts of title', source: '1916 Notneb' , era: 'earlier' },
      { name: 'Henry Hudson', detail: 'Room 32 · Abstracts, titles to land or lots', source: '1920 Scarab' , era: 'earlier' },
      { name: 'Franklin County Abstract Co.', detail: 'Room 33 · “Abstracts Correctly Made by Lawyers who Know How”', source: '1916 Notneb' , era: 'earlier' },
      { name: 'W. B. Martin', detail: 'Rooms 27–28 · General insurance', source: '1916 Notneb' , era: 'earlier' },
      { name: 'W. F. Dillon, Lawyer', detail: 'Room 35', source: '1920 Scarab' , era: 'earlier' },
      { name: 'Moses Pulverman, Lawyer', detail: '“Ward Building”', source: '1917–1919 ads' , era: 'earlier' },
      { name: 'W. P. Seeber, Lawyer', detail: '“Ward Building” (Suite 203, First National Bank Bldg. by 1920)', source: '1916–1919 ads' , era: 'earlier' },
      { name: 'W. A. McKee, Dentist', detail: '“Ward Building” in 1916 (later N. E. Corner / East Side Square)', source: '1916 Notneb' , era: 'earlier' },
    ],
    evidence: 'B', sign: 'WARD BUILDING', awning: false, canopy: false, brick: 0x5e3028,
    notes: '3 stories, 50 ft. Matched to 1912 Prospects of Franklin County street photo: carved WARD BUILDING limestone band above storefronts, round 3rd-floor bullseye window, wide Chicago-style window bays, and corbeled brick cornice.', depth: 92,
    businessBullets: [
      "Landmark scale: largest building on the Public Square (3 stories, 50 ft tall).",
      "Benton Public Library: Benton’s first Public Library opened upstairs in rooms 27–29 on August 15, 1924, under librarian Miss Helen S. Dickson, with about 3,000 books.",
      "American Legion Women’s Auxiliary: organized in the Ward Building club room on February 7, 1921.",
      "Upstairs offices (1916–1920 yearbooks): housed numerous lawyers, abstract companies (including Franklin County Abstract Co., Room 33), and a dentist.",
      "Later directory: 1948 directory lists the Ward Building at 904–906 Public Square with the Masonic Temple upstairs.",
      "Library lease: the library board leased Rooms 27–29 in January 1924; the library opened to the public on August 15, 1924.",
      "Family memorial: Robert R. Ward and his brother erected a large business block in honor of their father, William R. Ward (Smith, 1912, Vol. II, p. 1002).",
      "Southeast corner store: Aiken’s 1918 history says the Ward Building housed C. E. Seeber’s store in the southeast corner.",
      "First brick stores: Aiken (1918) calls Moore & Moore, built by John J. St. Clair on the south side, the first brick store on the Square, dated 1870. Goodspeed (1887, pp. 409–410) says the first brick business houses were the St. Clair & Cantrell block on the north side and the Ward & Moore block on the south side, both built in 1869.",
      "Confirmed upstairs tenants: Benton Public Library (Rooms 27–29, leased January 13, 1924; librarian Miss Helen S. Dickson, $1,500/yr), the Stanley McCollum American Legion Post 280 club room (from February 7, 1921), and the third-floor hall.",
      "Owner residence: Robert R. Ward did not live in the Ward Building; he lived off the Square on North McLeansboro St., Benton.",
    ],
    after1925: [
      "The public library later left Rooms 27–29 for 502 S. Main Street, where the new library was dedicated on September 20, 1930. The Cleveland home that housed it later burned in 1955.",
      "The 1948 directory lists the Masonic Temple upstairs in the Ward Building.",
    ],
    noteBullets: [
      "Photo-verified: 1912 Prospects of Franklin County (“A Street Scene in Benton Today”, PDF p. 4) confirms the carved WARD BUILDING frieze, round 3rd-floor bullseye window, corbeled cornice, and sidewalk canopy.",
      "Sanborn: 3 stories, 50 ft, masonry brick commercial block; wide Chicago-style window bays.",
    ],
    photoRefs: WARD_BUILDING_PHOTOS,
  }),
  south({
    id: 's904', address: '904 Public Square', title: 'Boys Candy Shop / Ward Building block', x0: 84.7, x1: 107.5,
    stories: 3, height: 42, material: 'brick', occupancy: 'S (store / hall block)',
    business: 'Boys Candy Shop', businessNote: 'May 1925 Benton Evening News ad: home-made candy, “Courtesy and Service Is Our Motto — Boys Candy Shop, South Side Square, Phone 70.” South side verified; exact door not printed. The ground-floor storefront sign previously read PUBLIC LIBRARY; the library occupied upstairs rooms 27–29 of the Ward Building from August 1924. Placement tentative.',
    evidence: 'B', sign: 'BOYS CANDY SHOP', awning: false, canopy: false, brick: 0x64342a,
    notes: 'Library rooms were upstairs in the Ward Building.',
    businessBullets: [
      "May 1925 Benton Evening News ad: home-made candy, “Courtesy and Service Is Our Motto — Boys Candy Shop, South Side Square, Phone 70.”",
      "Clarification: the ground-floor sign previously read PUBLIC LIBRARY, but the library occupied upstairs rooms 27–29 of the Ward Building from August 1924.",
      "Verification: South side verified; exact door not printed, so placement at 904 is tentative.",
    ],
    photoRefs: WARD_BLOCK_PHOTOS,
  }),
  south({
    id: 's905', address: '905–906 Public Square', title: 'Cline-Vick Drug / Ward Building block', x0: 107.5, x1: 144.9,
    stories: 3, height: 50, material: 'brick', occupancy: 'S, lot 62; stairs drawn',
    business: 'Cline-Vick Drug Co., The Rexall Store', businessNote: '1925 Scarab: “Dr. C. N. Stilley, Dentist, Located at Cline-Vick Drug Store, So. Side Square.” South side verified; exact door not printed. The 905–906 front previously had no sign. Placement tentative.',
    evidence: 'B', sign: 'CLINE-VICK DRUG', awning: false, canopy: false, brick: 0x5a2e26,
    notes: '3 stories, 50 ft.', depth: 90,
    businessBullets: [
      "1925 Scarab: “Dr. C. N. Stilley, Dentist, Located at Cline-Vick Drug Store, So. Side Square.”",
      "Verification: South side verified; exact door not printed (the 905–906 front previously had no sign; placement tentative).",
      "Opening: the Cline-Vick chain added its Benton store in 1924.",
    ],
    after1925: [
      "Charles Leich & Co. bought the Illinois Cline-Vick stores for $183,781.61, and they passed to H. A. Woods, Inc. in March 1929 (Charles Leich & Co. v. United States, 210 F.2d 901).",
      "On August 15, 1931, the stores were resold to a new Cline-Vick corporation.",
    ],
    photoRefs: WARD_BLOCK_PHOTOS,
  }),

  {
    id: 'cap-shops',
    address: '1001–1002 Public Square',
    title: 'Capitol Theatre shops',
    side: 'capitol',
    x0: 221,
    x1: 248,
    z0: 176,
    z1: 210,
    stories: 1,
    height: 16,
    material: 'brick',
    occupancy: '1-story brick stores on the theatre’s north front',
    business: 'Shops in front of the Capitol Theatre',
    businessNote: '1925 Sanborn: 1-story brick stores 1001 and 1002, 16 ft, with the theatre behind.',
    evidence: 'B',
    sign: 'CAPITOL SHOPS',
    awning: false,
    canopy: false,
    brick: 0x7a3c30,
    notes: 'Low shops along the north front of block 10.',
  },
  {
    id: 'capitol',
    address: '1001 Public Square',
    title: 'Capitol Theatre',
    side: 'capitol',
    x0: 175,
    x1: 221,
    z0: 176,
    z1: 252,
    stories: 3,
    height: 40,
    material: 'brick',
    occupancy: 'Capitol Theatre. Heat: steam, lights: elec., conc. floor, steel truss roof, pilastered walls.',
    business: 'Capitol Theatre — Reid, Yemm & Hayes',
    businessNote: 'Run in 1925 by Reid, Yemm & Hayes Theatres (also the Star); Fox bought the Capitol and the Star from them about 1929, so there was no Fox signage in 1925. Verified early-1925 programs: on Thursday–Friday in January 1925 the Capitol showed “Tarnish” with a Mack Sennett comedy, and on February 16–17, 1925 it showed “Abraham Lincoln” (recorded in a school diary). The Capitol’s own manager for 1924–26 is not documented; Will Keigley is named as manager of the Star Theatre in January 1925. 1924 exterior photo; 1925 ad: “Southern Illinois’ Most Beautiful Play-House.” Pictures, vaudeville, and road attractions. About 1,160 seats in later listings. The 1991 Sesquicentennial book shows a matinee crowd lined up before a movie, with the original ornate, dark-trimmed marquee, and the 1948 directory lists the Capitol Theatre Building at 1001 Public Square (Capitol Theatre, Capitol Barber Shop, Benton Bath House and offices). The September 1925 Sanborn map indexes the theatre at 1003 Public Square (Cinema Treasures gives 1001). The San Francisco House was a restaurant that moved into the building decades later, after the theatre and church years; it was not there in 1925. Earlier on this same SE corner site stood W. W. McCreery’s 3-story U-shaped brick courtyard Hotel McCreery & Post Office Block (built 1900–1910, photographed in the 1912 Prospects of Franklin County); it burned before November 1915, when 1-story brick stores and the early “Moving Pictures” house replaced it, and by 1925 the Benton Post Office had relocated to 108 N. Main Street.',
    evidence: 'A',
    sign: 'CAPITOL THEATRE',
    awning: false,
    canopy: false,
    brick: 0x6a3228,
    notes: '3 stories, 40 ft at the west office portion. Stage at the east end with asbestos curtain. Marquee on the north wall.',
    businessBullets: [
      "1925 operator: run by Reid, Yemm & Hayes Theatres (also the Star); Fox bought both theatres around 1929, so there was no Fox signage in 1925.",
      "Verified early-1925 programs: “Tarnish” with a Mack Sennett comedy (Thu–Fri, January 1925) and “Abraham Lincoln” (February 16–17, 1925, recorded in a school diary). Manager for 1924–26 is undocumented (Will Keigley managed the Star in Jan 1925).",
      "1924–25 promotion & seating: 1925 ad billed it “Southern Illinois’ Most Beautiful Play-House” for pictures, vaudeville, and road attractions (about 1,160 seats in later listings); 1924 exterior and Sesquicentennial matinee photos show the ornate dark-trimmed marquee.",
      "Address & later history: September 1925 Sanborn indexes the theatre at 1003 Public Square (Cinema Treasures & 1948 directory list 1001 Public Square with Capitol Barber Shop, Benton Bath House, and offices). The San Francisco House restaurant came decades later, not in 1925.",
      "Later slogan: a Capitol Theatre program for the week of February 20, 1938 is headed “CAPITOL — Egypt’s Most Beautiful Theatre,” with The Hurricane, Wise Girl with Sue Ward’s Dance Revue on stage, and Boris Karloff in Invisible Menace.",
      "Earlier site history: W. W. McCreery’s 3-story U-shaped brick Hotel McCreery & Post Office Block (built 1900–1910; photographed in 1912 Prospects) stood here until burning before November 1915, replaced by 1-story brick stores and an early “Moving Pictures” house; by 1925 the Post Office had moved to 108 N. Main Street.",
    ],
    noteBullets: [
      "Sanborn: 3 stories, 40 ft at the west office portion.",
      "Theatre features: stage at the east end with asbestos curtain; marquee on the north wall.",
    ],
    after1925: [
      "Reid, Yemm & Hayes sold their theatre chain, including the Capitol, to Fox West Coast on October 26, 1929, for $1.5 million.",
      "The 1951 Film Daily Yearbook lists the Capitol with 1,160 seats.",
      "During the January 25, 1952 Ward Building fire, the Capitol suffered heavy smoke and water damage and its electric sign was destroyed, but a firewall saved the auditorium. The theatre closed on February 27, 1952, for remodeling.",
      "The Capitol was later demolished. The site is now Capitol Park.",
    ],
    photoRefs: CAPITOL_PHOTOS,
  },
  {
    id: 'cap-west',
    address: '1003–1004 Ward Alley',
    title: 'Ward Alley shops',
    side: 'capitol',
    x0: 161.2,
    x1: 175,
    z0: 176,
    z1: 228,
    stories: 1,
    height: 16,
    material: 'frame',
    occupancy: '1-story frame building at the NW corner of block 10',
    business: 'Alley shops',
    businessNote: 'Sanborn shows 1-story frame construction on the Ward Alley side.',
    evidence: 'C',
    sign: 'WARD ALLEY SHOPS',
    awning: true,
    canopy: false,
    brick: 0xb08958,
    notes: 'Frame, 1 story.',
  },
];

export function buildingById(id: string): BuildingSpec | undefined {
  return BUILDINGS.find((b) => b.id === id);
}
