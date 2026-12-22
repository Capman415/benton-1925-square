import { LAYOUT, type BuildingSpec } from './layout';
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

export const BUILDINGS: BuildingSpec[] = [
  {
    id: 'courthouse',
    address: 'Public Square',
    title: 'Franklin County Courthouse',
    side: 'center',
    x0: -40,
    x1: 40,
    z0: -38,
    z1: 38,
    stories: 2.5,
    height: 38,
    material: 'brick',
    occupancy: 'Court House, 2½ stories, 38 ft walls',
    business: 'Franklin County Courthouse',
    businessNote: 'Built 1874–75; contractor John J. St. Clair. Cross-plan brick Italianate. No cupola on the 1925 Sanborn or the 1916 postcard.',
    evidence: 'A',
    sign: '',
    awning: false,
    canopy: false,
    brick: 0xd8c4a4,
    notes: 'Main entrance face is not named on the postcard; the south steps are an informed placement. Interior evidence: Directly documented from the 1874–75 building (145: A Documentary, 2020) are the 1st-floor main hallway & wooden Court Docket counter, the Records Vault lined with olive-green metal cubby shelving, the sweeping spiral walnut staircase (rendered in 1925 natural dark varnished walnut rather than its later slate-blue paint), and the tall paired arched courtroom windows with wide wooden blinds (preserved above the 1970s drop ceiling). The 2nd-floor two-story 1925 courtroom furnishings (judge’s bench, jury box, witness box, counsel tables, bar railing, and spectator pews) are reconstructed from Poor White Trash (2000) and period Illinois county courthouses. Streetscape: Prospects of Franklin County, Illinois (1912) records that “the public square and the principal thoroughfares have recently been paved at a cost of $80,000.00,” and that plans were ready for “a complete chain of concrete sidewalks”; the Sept 1925 Sanborn index lists “Paving 15-miles” and “Public lights: electric,” and labels the streets around the square 50 ft (probably a right-of-way width, not a sidewalk width). The c.1916 postcard shows ornamental three-globe lamp posts at the courthouse entrance, recreated here. The rectangular brick-paver roadway follows the 1912 South Main Street paving photo, but no source names the paving material on the square itself. Exact sidewalk widths, the lawn-walk width, the 1925 lamp style around the square (the fluted globe-top lamps are period-accurate infill), and any 1925 traffic signs remain unverified; city council minutes and paving/sidewalk ordinances at the Benton City Clerk’s office would settle them.',
    photoRef: assetUrl('refs/courthouse-1916.jpg'),
  },

  north({
    id: 'n307', address: '307 Public Square', title: '307 North Side', x0: -145.4, x1: -123.9,
    stories: 2, height: 26, material: 'brick', occupancy: 'S (store)', business: 'Unnamed storefront',
    businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: false, canopy: false, brick: 0x9a4a3a,
    notes: '2-story brick, 26 ft walls.',
  }),
  north({
    id: 'n305', address: '305 Public Square', title: '305 North Side', x0: -121.4, x1: -103.6,
    stories: 2, height: 26, material: 'brick', occupancy: 'S; yellow canopy shared with 303',
    business: 'Unnamed storefront', businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: true, canopy: true, brick: 0x8e4536,
    notes: '2-story brick with sidewalk canopy.',
  }),
  north({
    id: 'n303', address: '303 Public Square', title: '303 North Side', x0: -103.6, x1: -71.2,
    stories: 2, height: 26, material: 'brick', occupancy: 'S; yellow canopy',
    business: 'Unnamed storefront', businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: true, canopy: true, brick: 0xa35340,
    notes: '2-story brick, 32.4 ft frontage.',
  }),
  north({
    id: 'n302', address: '302 Public Square', title: '302 North Side', x0: -71.2, x1: -47.9,
    stories: 2, height: 27, material: 'brick', occupancy: 'S (store)', business: 'Unnamed storefront',
    businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: false, canopy: false, brick: 0x934838,
    notes: '2-story brick, 27 ft walls.',
  }),
  north({
    id: 'n301', address: '301 Public Square', title: 'Rea Realty / 301', x0: -47.9, x1: -26.6,
    stories: 2, height: 28, material: 'brick', occupancy: 'OFF. (offices)',
    business: 'S. C. D. Rea Realty',
    businessNote: 'Rea Bros. Realty, 301 North Side Square (1921); S. C. D. Rea Realty, 301 Public Square (1926–29).',
    evidence: 'B', sign: 'REA REALTY', awning: false, canopy: false, brick: 0x8a4032,
    notes: 'Corner offices on N. Main. 2 stories, 28 ft.',
  }),
  north({
    id: 'bank', address: '204–205 Public Square', title: 'First National Bank Building',
    x0: -2.6, x1: 74.5, stories: 6, height: 78, material: 'fireproof', depth: 86,
    occupancy: 'Bank Bldg. Built 1919. Fireproof. Brick walls, reinforced concrete frame.',
    business: 'First National Bank',
    businessNote: '1922 Scarab halftone; 1923 Moonlight Cafe ad “First National Bank Bldg., N. Side Square”; 1925 resources over $1,600,000. Tenants included Moonlight Cafe.',
    evidence: 'A', sign: 'FIRST NATIONAL BANK', awning: true, canopy: false, brick: 0x5a322c,
    notes: 'Tallest building on the square. Dark brick, light stone bands, bracketed cornice. Wood Building identification is a hypothesis, not a confirmed fact.',
  }),
  north({
    id: 'n203', address: '203 Public Square', title: 'Lu Rose Toggery / 203', x0: 74.5, x1: 94.8,
    stories: 2, height: 28, material: 'brick', occupancy: 'S (store)', business: 'Lu Rose Toggery',
    businessNote: 'June 1925 Benton Evening News ad: “Lu ROSE TOGGERY — On the Square Next to First National Bank.” 203 is the storefront immediately east of the First National Bank Building, so it is the likely location, but the ad gives no street number. Placement tentative.',
    evidence: 'B', sign: 'LU ROSE TOGGERY', awning: false, canopy: false, brick: 0x9c4c3c,
    notes: '2-story brick beside the bank building.',
  }),
  north({
    id: 'n202', address: '202 Public Square', title: 'McFall Hardware / 202', x0: 94.8, x1: 119.8,
    stories: 2, height: 28, material: 'brick', occupancy: 'S (store)', business: 'McFall Hardware Co.',
    businessNote: '1924 Scarab ad: “McFall Hardware Co. … N. Side Square, Phone Main 1.” 1925 Scarab ad: “If It’s Anything in Hardware, Tinware or Furniture and House Furnishings We Have It — McFall Hardware Co.” (no side printed in 1925). North side verified in 1924; exact door not printed, so placement on 202 is tentative.',
    evidence: 'B', sign: 'McFALL HARDWARE', awning: true, canopy: false, brick: 0x8f4636,
    notes: '2-story brick, 28 ft walls.',
  }),
  north({
    id: 'n201', address: '201 Public Square', title: '201 North Side kiosk', x0: 122.5, x1: 142.4,
    stories: 1, height: 10, material: 'mixed', depth: 28, setback: 10,
    occupancy: 'Small irregular 1-story building, frame parts',
    business: 'Unnamed small structure',
    businessNote: 'Sanborn shows a small set-back building on the St. Clair Alley lot.',
    evidence: 'C', sign: '', awning: false, canopy: false, brick: 0xb08958,
    notes: '1 story, about 10 ft. Frame and brick mixed.',
  }),
  north({
    id: 'n101', address: '101 Public Square', title: 'Abney Drug Co.', x0: 161.7, x1: 186.2,
    stories: 2, height: 30, material: 'brick', occupancy: 'Drugs',
    business: 'Abney Drug Co.',
    businessNote: '1925 and 1927 Scarab: Abney Drug Co., N. E. Cor. Square, Phone 715. Lovan and Williams Barber Shop also advertised the NE corner.',
    evidence: 'B', sign: 'ABNEY DRUG CO.', awning: true, canopy: false, brick: 0x7e3c30,
    notes: 'Northeast corner drug store. 2-story brick.',
  }),
  north({
    id: 'n105', address: '105 Public Square', title: '105 North Side', x0: 186.2, x1: 206.1,
    stories: 2, height: 26, material: 'brick', occupancy: 'S (store)', business: 'Unnamed storefront',
    businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: false, canopy: false, brick: 0x964838,
    notes: '2-story brick.',
  }),
  north({
    id: 'n107', address: '107 Public Square', title: '107 North Side', x0: 206.1, x1: 225.5,
    stories: 1, height: 14, material: 'mixed', depth: 48,
    occupancy: 'S; brick with frame rear', business: 'Unnamed storefront',
    businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'C', sign: 'STORE', awning: false, canopy: false, brick: 0xa05640,
    notes: 'Low 1-story shop at the east end of the north row.',
  }),

  west({
    id: 'w501', address: '501 Public Square', title: 'Nolen Building', z0: -153.9, z1: -138.1,
    stories: 2, height: 24, material: 'brick', occupancy: 'S (store)',
    business: 'Nolen Building / Union House Furnishing Co.',
    businessNote: '1925: Union House Furnishing Co., N. W. Corner Square, Nolen Bldg. Browning-Threewitt Undertaking Co. also advertised the northwest corner. Which storefront is which is not certain.',
    evidence: 'B', sign: 'NOLEN BLDG.', awning: false, canopy: false, brick: 0x8c4434,
    notes: 'Northwest corner, 2 stories, 24 ft.',
  }),
  west({
    id: 'w502', address: '502 Public Square', title: 'Browning-Threewitt', z0: -138.1, z1: -118.6,
    stories: 2, height: 26, material: 'brick', occupancy: 'S (store)',
    business: 'Browning-Threewitt Undertaking Co.',
    businessNote: '1925–26 Scarab: Browning-Threewitt Undertaking Co., Northwest Corner Square. Exact door is uncertain.',
    evidence: 'B', sign: 'BROWNING-THREEWITT', awning: false, canopy: false, brick: 0x7a3c2e,
    notes: 'West side, 2-story brick.',
  }),
  west({
    id: 'w503', address: '503 Public Square', title: 'Christy’s / 503', z0: -118.6, z1: -98.4,
    stories: 2, height: 26, material: 'brick', occupancy: 'S (store)',
    business: 'Christy’s (ladies’ wear)',
    businessNote: 'February 1925 Benton Evening News ad: spring coats, dresses, ensemble suits and “The Latest Creations in Hats” — “Christy’s, West Side Square.” January 1925 reported a Christy store that bought the remaining stock of the Ligon store. West side verified; exact door not printed, so placement next to Woolworth’s at 504 is tentative.',
    evidence: 'B', sign: 'CHRISTY\'S', awning: true, canopy: false, brick: 0x9a4c3a,
    notes: 'No west-side facade photo survives in the research dossier.',
  }),
  west({
    id: 'w504', address: '504 Public Square', title: 'F. W. Woolworth Co. / 504', z0: -98.4, z1: -78.8,
    stories: 2, height: 26, material: 'brick', occupancy: 'S (store), lot 34',
    business: 'F. W. Woolworth Co. (5 and 10c store)', businessNote: 'April 1925 Benton Evening News ad: “F. W. WOOLWORTH CO. — 504 West Side Square — The Only Strictly 5 and 10c Store in Benton.” An April 1925 news item says the new Woolworth store (No. 1386 of the chain) was in the building formerly occupied by the Benton Hardware and Furniture Company on the west side of the square. Exact Sanborn address verified.',
    evidence: 'B', sign: 'WOOLWORTH 5 & 10', awning: false, canopy: false, brick: 0x8e4636,
    notes: '2-story brick.',
  }),
  west({
    id: 'w505', address: '505 Public Square', title: 'J. L. Browning’s Book Store / 505', z0: -78.8, z1: -40.8,
    stories: 2, height: 28, material: 'brick', occupancy: 'S; blue strip at front; 1-row iron posts',
    business: 'J. L. Browning’s Book Store (Browning Bldg.)',
    businessNote: 'June 1925 Benton Evening News ad: “J. L. BROWNING’S BOOK STORE — Browning Bldg., W. Side Square.” West side verified; the Browning Building’s exact Sanborn number is not stated. 505 is the wide west-side front with iron posts. Placement tentative.',
    evidence: 'B', sign: 'BROWNING\'S BOOKS', awning: false, canopy: false, brick: 0x844032,
    notes: 'Blue Sanborn strip at the front; iron posts inside.',
  }),
  west({
    id: 'w506', address: '506 Public Square', title: '506 West Side', z0: -40.8, z1: -17.8,
    stories: 2, height: 28, material: 'brick', occupancy: 'S; small frame addition at SE corner',
    business: 'West-side storefront', businessNote: 'The September 1925 Sanborn map labels this front only “S” (store) and no 1924–26 ad ties a proprietor to it, so the sign shows the Sanborn use rather than an invented business name.',
    evidence: 'A', sign: 'STORE', awning: true, canopy: false, brick: 0x6f3126,
    notes: '2 stories, 28 ft, corner on W. Main. Archival “Looking down West Main from Benton Square” photo confirms dark brick, projecting 2nd-floor bay window, dark canvas awning, and 3-light crossbar sidewalk lamps.',
  }),
  west({
    id: 'w601', address: '601–602 Public Square', title: '601–602 West Side', z0: 32.4, z1: 92.0,
    stories: 2, height: 28, material: 'brick', occupancy: 'S; 2-rows iron posts, lot 46',
    business: 'Hart block store',
    businessNote: 'West side south of W. Main historically the Hart block. 1923: Dr. Hart’s Drug Store, “New Building, W. Side Square.”',
    evidence: 'A', sign: 'HART BLOCK', awning: true, canopy: false, brick: 0x6f3126,
    notes: 'Wide 60 ft store with two rows of iron posts. Archival West Main photo confirms dark brick corner massing, projecting 2nd-floor bay windows, dark awnings, and glazed storefront transoms.', depth: 82,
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
    businessNote: 'Hudson Hotel Bldg.: W. B. Martin & Co. (1921–22), Epstein’s shoes (1922), Pope’s shoes (1926–27).',
    evidence: 'B', sign: 'HUDSON HOTEL', awning: false, canopy: false, brick: 0x6e342c,
    notes: 'Only 3-story row on the east side north of E. Main. Standpipe and fire escape noted.',
  }),
  east({
    id: 'e1206', address: '1206 Public Square', title: 'Hudson Hotel', z0: -154.6, z1: -138.8,
    stories: 3, height: 40, material: 'brick', occupancy: 'S HUDSON HOTEL',
    business: 'Hudson Hotel Building', businessNote: 'Part of the 3-story Hudson Hotel block.',
    evidence: 'B', sign: 'HUDSON HOTEL', awning: true, canopy: false, brick: 0x74382e,
    notes: '3 stories, 40 ft.',
  }),
  east({
    id: 'e1205', address: '1205 Public Square', title: 'Pope’s shoes / Hudson Hotel', z0: -138.8, z1: -118.3,
    stories: 3, height: 40, material: 'brick', occupancy: 'S HUDSON HOTEL',
    business: 'Pope’s shoe store (Hudson Hotel Bldg.)', businessNote: '1925 Scarab ad: “POPE’S — ‘We Fit Feet’ — The Place To Buy GOOD SHOES — Hudson Hotel Bldg., East Side Sq.” An April 1925 Benton Evening News item also places “J. Pope’s Shoe Store” in the Hudson Hotel Building. Building verified; which Hudson Hotel storefront is not stated.',
    evidence: 'B', sign: 'POPE\'S SHOES', awning: false, canopy: false, brick: 0x6a322a,
    notes: '3-story brick.',
  }),
  east({
    id: 'e1204', address: '1204 Public Square', title: 'Metropolitan Candy Co.', z0: -118.3, z1: -98.4,
    stories: 2, height: 28, material: 'brick', occupancy: 'S (store)',
    business: 'Metropolitan Candy Company',
    businessNote: 'Metropolitan Candy Co. advertised East Side Square, 1921–27. Exact door is not printed.',
    evidence: 'B', sign: 'METROPOLITAN CANDY', awning: true, canopy: false, brick: 0x8c4434,
    notes: '2-story brick.',
  }),
  east({
    id: 'e1203', address: '1203 Public Square', title: 'George Hale jewelry / 1203', z0: -98.4, z1: -59.1,
    stories: 2, height: 30, material: 'brick', occupancy: 'S (store)',
    business: 'George Hale jewelry store', businessNote: 'February 1925 Benton Evening News: “George Hale who conducts a jewelry store on the east side of the square,” whose plate-glass front was pierced by a bullet during a car-theft chase. East side verified; exact door not printed, so placement on 1203 is tentative.',
    evidence: 'B', sign: 'GEO. HALE JEWELER', awning: false, canopy: false, brick: 0x944838,
    notes: '2-story brick, about 39 ft front.',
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
    businessNote: 'Sanborn labels a bank. Mercantile Bank advertised “on the square” without a side.',
    evidence: 'C', sign: 'BANK', awning: true, canopy: true, brick: 0x6e4034,
    notes: 'Corner on E. Main. Canopy over the sidewalk.',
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
    id: 'e1103', address: '1103 Public Square', title: '1103 Bank', z0: 92.8, z1: 111.2,
    stories: 2, height: 28, material: 'brick', occupancy: 'Bank',
    business: 'Bank', businessNote: 'Sanborn labels a bank; 1925 name not confirmed.',
    evidence: 'C', sign: 'BANK', awning: false, canopy: false, brick: 0x6a3c30,
    notes: '2-story bank front.',
  }),
  east({
    id: 'e1102', address: '1102 Public Square', title: 'Stegmeyer-Woolard Drug', z0: 114.6, z1: 131.8,
    stories: 2, height: 28, material: 'brick', occupancy: 'Drugs, lot 50',
    business: 'Stegmeyer-Woolard Drug Company',
    businessNote: '1925–27: East Side Square, Phone Main 493. Drugs, Victrola Shop, ice cream. Probable match to the Sanborn drug store.',
    evidence: 'B', sign: 'STEGMEYER-WOOLARD', awning: true, canopy: false, brick: 0x7a3c30,
    notes: 'Drug store south of the east-side banks.',
  }),
  east({
    id: 'e1101', address: '1101 Public Square', title: 'W. E. Campbell Hardware', z0: 131.8, z1: 151.3,
    stories: 2, height: 28, material: 'brick', occupancy: 'S (store)',
    business: 'W. E. Campbell Hardware & Furniture',
    businessNote: '1923–27: hardware, S. E. Corner Square; furniture on Main; radios and radio supplies. Pope’s / Capitol Cafe also advertised the S. E. corner in 1925.',
    evidence: 'B', sign: 'W. E. CAMPBELL', awning: true, canopy: false, brick: 0x6e382c,
    notes: 'Southeast corner of the square.',
  }),

  south({
    id: 's801', address: '801 Public Square', title: 'George McReynolds / 801', x0: -144.9, x1: -124.2,
    stories: 2, height: 28, material: 'brick', occupancy: 'S; blue strip at front corner',
    business: 'George McReynolds (men’s and boys’ clothing)', businessNote: '1925 Benton Evening News ads (January and March): George McReynolds, men’s and boys’ clothing and shoes, “South Side Square.” 1923 Scarab ad also “S. Side Square.” South side verified; exact door not printed, so placement on the southwest-corner storefront 801 is tentative.',
    evidence: 'B', sign: 'GEO. McREYNOLDS', awning: false, canopy: false, brick: 0x8a4434,
    notes: '2-story brick.',
  }),
  south({
    id: 's802', address: '802 Public Square', title: 'A. D. Jackson Saddlery', x0: -124.2, x1: -104.1,
    stories: 2, height: 30, material: 'brick', occupancy: 'S; canopy; factory label',
    business: 'A. D. Jackson Saddlery Co.',
    businessNote: 'Sanborn writes A. D. Jackson Saddlery Co. on the lawn: steam heat, electric lights, auto sprinklers, city water.',
    evidence: 'B', sign: 'A. D. JACKSON SADDLERY', awning: true, canopy: true, brick: 0x7a3c2e,
    notes: 'Long canopy over the sidewalk in front of 802–806.',
  }),
  south({
    id: 's803', address: '803 Public Square', title: 'A. D. Jackson Saddlery', x0: -104.1, x1: -85.4,
    stories: 2, height: 32, material: 'brick', occupancy: 'S; canopy',
    business: 'A. D. Jackson Saddlery Co.', businessNote: 'Part of the saddlery front.',
    evidence: 'B', sign: '', awning: true, canopy: true, brick: 0x74382c,
    notes: '2 stories, 32 ft.',
  }),
  south({
    id: 's804', address: '804 Public Square', title: 'A. D. Jackson Saddlery', x0: -85.4, x1: -66.2,
    stories: 2, height: 30, material: 'brick', occupancy: 'S; canopy',
    business: 'A. D. Jackson Saddlery Co.', businessNote: 'Part of the saddlery front.',
    evidence: 'B', sign: '', awning: true, canopy: true, brick: 0x7e3e30,
    notes: '2-story brick.',
  }),
  south({
    id: 's806', address: '806 Public Square', title: 'A. D. Jackson Saddlery', x0: -66.2, x1: -46.7,
    stories: 2, height: 30, material: 'brick', occupancy: 'S; canopy',
    business: 'A. D. Jackson Saddlery Co.', businessNote: 'East end of the saddlery canopy.',
    evidence: 'B', sign: 'SADDLERY', awning: true, canopy: true, brick: 0x6e342a,
    notes: '2-story brick.',
  }),
  south({
    id: 's807', address: '807 Public Square', title: 'O. Q. Wilson jeweler / 807', x0: -46.7, x1: -25.3,
    stories: 2, height: 32, material: 'brick', occupancy: 'S, lot 50',
    business: 'O. Q. Wilson, jeweler and optician', businessNote: 'May 1925 Benton Evening News ad: “O. Q. WILSON — The Up-to-Date Jeweler — South Side Square.” 1923 Scarab ad also S. Side Square. South side verified; exact door not printed, so placement on 807 (corner on S. Main) is tentative.',
    evidence: 'B', sign: 'O. Q. WILSON JEWELER', awning: false, canopy: false, brick: 0x8c4636,
    notes: '2 stories, 32 ft.',
  }),
  south({
    id: 's901', address: '901 Public Square', title: 'J. V. Walker & Sons', x0: 25.6, x1: 47.4,
    stories: 3, height: 36, material: 'brick', occupancy: 'S; HALL 3RD',
    business: 'J. V. Walker and Sons',
    businessNote: '1925–26: men’s clothing, So. Side Square, Phone 374. Walker was in the Ward Building in 1922.',
    evidence: 'B', sign: 'J. V. WALKER & SONS', awning: true, canopy: false, brick: 0x6a342c,
    notes: '3-story south-side row; hall on the 3rd floor.',
  }),
  south({
    id: 's902', address: '902–903 Public Square', title: 'Ward Building', x0: 47.4, x1: 84.7,
    stories: 3, height: 50, material: 'brick', occupancy: 'S; HALL 3RD, lot 61',
    business: 'Ward Building / Benton Public Library',
    businessNote: 'Largest building on the square. First Benton Public Library opened here August 15, 1924, in rooms 27–29.',
    evidence: 'B', sign: 'WARD BUILDING', awning: false, canopy: false, brick: 0x5e3028,
    notes: '3 stories, 50 ft. Probable Ward Building identification.', depth: 92,
  }),
  south({
    id: 's904', address: '904 Public Square', title: 'Boys Candy Shop / Ward Building block', x0: 84.7, x1: 105.6,
    stories: 3, height: 42, material: 'brick', occupancy: 'S (store / hall block)',
    business: 'Boys Candy Shop', businessNote: 'May 1925 Benton Evening News ad: home-made candy, “Courtesy and Service Is Our Motto — Boys Candy Shop, South Side Square, Phone 70.” South side verified; exact door not printed. The ground-floor storefront sign previously read PUBLIC LIBRARY; the library occupied upstairs rooms 27–29 of the Ward Building from August 1924. Placement tentative.',
    evidence: 'B', sign: 'BOYS CANDY SHOP', awning: false, canopy: false, brick: 0x64342a,
    notes: 'Library rooms were upstairs in the Ward Building.',
  }),
  south({
    id: 's905', address: '905–906 Public Square', title: 'Cline-Vick Drug / Ward Building block', x0: 109.5, x1: 144.9,
    stories: 3, height: 50, material: 'brick', occupancy: 'S, lot 62; stairs drawn',
    business: 'Cline-Vick Drug Co., The Rexall Store', businessNote: '1925 Scarab: “Dr. C. N. Stilley, Dentist, Located at Cline-Vick Drug Store, So. Side Square.” South side verified; exact door not printed. The 905–906 front previously had no sign. Placement tentative.',
    evidence: 'B', sign: 'CLINE-VICK DRUG', awning: false, canopy: false, brick: 0x5a2e26,
    notes: '3 stories, 50 ft.', depth: 90,
  }),

  {
    id: 'cap-shops',
    address: '1001–1002 Public Square',
    title: 'Capitol Theatre shops',
    side: 'capitol',
    x0: 168,
    x1: 214,
    z0: 176,
    z1: 192,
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
    address: '1001–1002 Public Square',
    title: 'Capitol Theatre',
    side: 'capitol',
    x0: 168,
    x1: 248,
    z0: 192,
    z1: 252,
    stories: 3,
    height: 40,
    material: 'brick',
    occupancy: 'Capitol Theatre. Heat: steam, lights: elec., conc. floor, steel truss roof, pilastered walls.',
    business: 'Capitol Theatre — Reid, Yemm & Hayes',
    businessNote: '1924 exterior photo; 1925 ad: “Southern Illinois’ Most Beautiful Play-House.” Pictures, vaudeville, and road attractions. About 1,160 seats in later listings.',
    evidence: 'A',
    sign: 'CAPITOL THEATRE',
    awning: false,
    canopy: false,
    brick: 0x6a3228,
    notes: '3 stories, 40 ft at the west office portion. Stage at the east end with asbestos curtain. Marquee on the north wall.',
    photoRef: assetUrl('refs/capitol-theatre-exterior-1924.png'),
  },
  {
    id: 'cap-west',
    address: '1003–1004 Ward Alley',
    title: 'Ward Alley shops',
    side: 'capitol',
    x0: 162.2,
    x1: 176,
    z0: 192,
    z1: 228,
    stories: 1,
    height: 14,
    material: 'frame',
    occupancy: '1-story frame building at the NW corner of block 10',
    business: 'Alley shops',
    businessNote: 'Sanborn shows 1-story frame construction on the Ward Alley side.',
    evidence: 'C',
    sign: '',
    awning: false,
    canopy: false,
    brick: 0xb08958,
    notes: 'Frame, 1 story.',
  },
];

export function buildingById(id: string): BuildingSpec | undefined {
  return BUILDINGS.find((b) => b.id === id);
}
