/**
 * Browse views for The Town Chronicler: full grouped directories and a chronological
 * Benton timeline built only from verified Living Benton Chronicle entries.
 *
 * Every year is labeled by the source's own year (1921 directory, 1920/1928 corporation
 * lists, 1894–1915 Sanborn maps) and never presented as 1925.
 */
import chronicleData from './benton-chronicle.json';
import type { ChronicleEntry } from './chronicleSearch';

const CHRONICLE_ENTRIES = (chronicleData as { entries: ChronicleEntry[] }).entries;

export type BrowseView = 'citizens' | 'stores' | 'officers' | 'timeline';

export interface BrowseItem {
  name: string;
  detail: string;
  /** Chronicle entry ids whose citations (and verified links) back this item. */
  refs: string[];
  /** Timeline only: sort year and display label. */
  year?: number;
  when?: string;
}

export interface BrowseGroup {
  title: string;
  items: BrowseItem[];
}

export interface BrowseResult {
  view: BrowseView;
  title: string;
  intro: string;
  groups: BrowseGroup[];
}

const BY_ID = new Map(CHRONICLE_ENTRIES.map((e) => [e.id, e]));

export function chronicleEntryById(id: string): ChronicleEntry | undefined {
  return BY_ID.get(id);
}

function norm(text: string): string {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// ---------------------------------------------------------------------------
// Citizens & Families
// ---------------------------------------------------------------------------

const CITIZENS: BrowseGroup[] = [
  {
    title: 'Franklin County & Benton City Officers, 1925–1926',
    items: [
      { name: 'Sidney M. Ward', detail: 'County Judge, Franklin County (1925–1926 Illinois Blue Book). Born June 2, 1893; died March 15, 1968, in Benton; buried in the Masonic and Odd Fellows Cemetery.', refs: ['blue-book-1925-county-officers', 'bio-sidney-m-ward'] },
      { name: 'Fred Bagley', detail: 'County Clerk, Franklin County (1925–1926 Illinois Blue Book). Born July 15, 1886, in Lola, Kentucky; elected County Clerk in 1918.', refs: ['blue-book-1925-county-officers', 'bio-fred-bagley'] },
      { name: 'Mary Y. Runnels', detail: 'Circuit Clerk and Recorder, Franklin County. Born 1880 near Ewing to George Young and Martha Seargeant; five children; elected in 1924 as a Democrat by more than 1,000 votes; re-elected 1928.', refs: ['circuit-clerk-mary-runnels', 'lineage-runnels-young'] },
      { name: 'Ona M. Kirk', detail: 'County Treasurer, Franklin County (1925–1926 Illinois Blue Book).', refs: ['blue-book-1925-county-officers'] },
      { name: 'Henry Dorris', detail: 'Sheriff, Franklin County (1925–1926 Illinois Blue Book).', refs: ['sheriff-henry-dorris'] },
      { name: 'Roy C. Martin', detail: 'State’s Attorney, Franklin County (1925–1926 Illinois Blue Book, p. 583; Chicago Daily News Almanac for 1926, p. 826).', refs: ['blue-book-1925-county-officers'] },
      { name: 'Elmer B. Swofford', detail: 'Superintendent of Schools, Franklin County (1925–1926 Illinois Blue Book).', refs: ['blue-book-1925-county-officers'] },
      { name: 'Joe Hill', detail: 'Coroner, Franklin County (1925–1926 Illinois Blue Book).', refs: ['blue-book-1925-county-officers'] },
      { name: 'Geoffrey Smith', detail: 'Surveyor, Franklin County (1925–1926 Illinois Blue Book, p. 583).', refs: ['blue-book-1925-county-officers'] },
      { name: 'W. E. Moore', detail: 'County Superintendent of Highways (1925–1926 Illinois Blue Book, p. 583).', refs: ['blue-book-1925-county-officers'] },
      { name: 'William D. Seeber', detail: 'Master in Chancery (1925–1926 Illinois Blue Book, p. 583).', refs: ['blue-book-1925-county-officers'] },
      { name: 'E. E. Glick', detail: 'County Agricultural Adviser (1925–1926 Illinois Blue Book, p. 583).', refs: ['blue-book-1925-county-officers'] },
      { name: 'Charles H. Miller', detail: 'Circuit Judge of the Second Judicial Circuit, of Benton (1925–1926 Illinois Blue Book, p. 676). Born August 6, 1884, in Cobden, Illinois.', refs: ['blue-book-1925-county-officers', 'bio-charles-h-miller'] },
      { name: 'George N. Lampley', detail: 'Mayor of Benton, 1923–1927 (1925–1926 Illinois Blue Book, p. 607). In 1921, he and his wife Mae had a dry-cleaning business at 1107½ E. Public Square.', refs: ['mayor-george-lampley', 'benton-city-officers-1925', 'bio-george-lampley-1921'] },
      { name: 'Jos. E. Mitchell', detail: 'City Clerk of Benton (1925–1926 Illinois Blue Book, p. 607).', refs: ['benton-city-officers-1925', 'mayor-george-lampley'] },
    ],
  },
  {
    title: 'Square Merchants & Business People',
    items: [
      { name: 'S. C. D. Rea (Spruel Camden DeKalb Rea)', detail: 'Real estate, 301 Public Square; founded his agency in 1911.', refs: ['square-n301', 'scd-rea-full-name'] },
      { name: 'Lu Rose Toggery', detail: '“On the Square Next to First National Bank,” grand opening June 27, 1925; no proprietor printed.', refs: ['square-n203'] },
      { name: 'McFall Hardware Co.', detail: 'Hardware, tinware and furniture, North Side Square (202).', refs: ['square-n202'] },
      { name: 'Abney Drug Co.', detail: 'N. E. Cor. Square (101), phone 715.', refs: ['square-n101'] },
      { name: 'Warren Brothers & Robert Hawkins', detail: 'American Cafe, Northeast corner of the Square; Warren Brothers bought it from Robert Hawkins and reopened March 30, 1925.', refs: ['american-cafe-ne-corner'] },
      { name: 'Union House Furnishing Co.', detail: 'Nolen Building, Northwest corner (1925 ads).', refs: ['square-w501'] },
      { name: 'I. Bass', detail: 'Bass Fashion Shop, Northwest Corner Square (1925 ads).', refs: ['bass-fashion-shop-nw-corner'] },
      { name: 'G. E. Browning & Threewitt', detail: 'Browning-Threewitt Undertaking Co., 502 Public Square.', refs: ['square-w502', 'browning-threewitt-vs-book-store'] },
      { name: 'Mrs. Christy', detail: 'Christy’s ladies’ wear, West Side Square (503).', refs: ['christys-mrs-christy', 'square-w503'] },
      { name: 'F. W. Woolworth Co.', detail: '5 and 10c store, 504 West Side Square.', refs: ['square-w504'] },
      { name: 'J. L. Browning (John Levi Browning)', detail: 'Browning’s Book Store, Browning Bldg., West Side Square. 1921 directory: store “604 N Public Square,” home 216 W. Webster av. Died December 27, 1940.', refs: ['square-w505', 'browning-threewitt-vs-book-store'] },
      { name: 'William H. Hart', detail: 'Hart & Hart, lawyers; Hart Building.', refs: ['william-h-hart-residence', 'square-w601'] },
      { name: 'Joseph J. Hudson', detail: 'Founder of the Hudson Hotel, northeast corner of the Square.', refs: ['square-e1207'] },
      { name: 'J. Pope', detail: 'Pope’s shoe store, Hudson Hotel Building, East Side (1205).', refs: ['square-e1205'] },
      { name: 'Metropolitan Candy Company', detail: 'Proprietors of the confectionery on the East Side (1204).', refs: ['metropolitan-candy-proprietors'] },
      { name: 'Geo. L. Hale (George Hale)', detail: 'Jeweler, east side of the Square, January–early May 1925; moved to Wood River.', refs: ['square-e1203'] },
      { name: 'Stegmeyer-Woolard Drug Company', detail: 'East Side Square (1102); G. S. Stegmeyer and F. W. (Ford) Woolard.', refs: ['stegmeyer-woolard-proprietors', 'mercantile-bank-closing-1927'] },
      { name: 'W. E. Campbell', detail: 'Campbell Hardware & Furniture, S. E. Corner Square (1101). 1921 directory: home 709 S. Main.', refs: ['square-e1101', 'campbell-hardware-opening', 'directory-1921-square-addresses'] },
      { name: 'George McReynolds', detail: 'Men’s and boys’ clothing and shoes, South Side Square (801).', refs: ['square-s801'] },
      { name: 'Charles A. Jackson', detail: 'A. D. Jackson Saddlery Co. (founded 1855 by A. D. Jackson, 1829–1906).', refs: ['charles-a-jackson', 'square-s802'] },
      { name: 'O. Q. Wilson', detail: 'Jeweler and optician, South Side Square (807).', refs: ['square-s807'] },
      { name: 'J. V. Walker and Sons', detail: 'Men’s clothing, South Side Square (901).', refs: ['square-s901'] },
      { name: 'Robert R. Ward', detail: 'Ward Building; president of Benton State Bank.', refs: ['robert-r-ward-residence'] },
      { name: 'Boys Candy Shop', detail: 'Home-made candy, South Side Square (904).', refs: ['square-s904'] },
      { name: 'Cline-Vick Drug Co.', detail: 'The Rexall Store, South Side Square (905–906).', refs: ['square-s905'] },
      { name: 'Werner Bros.', detail: 'Werner Bros. Meat Market, “On the Square, Phone 2.”', refs: ['werner-bros-meat-market'] },
      { name: 'Virgil H. Center', detail: 'Center Dry Goods Co.; opened its ready-to-wear department April 24, 1925.', refs: ['center-dry-goods-ready-to-wear'] },
      { name: 'Reid, Yemm & Hayes; Will Keigley', detail: 'Operators of the Capitol and Star theatres; Will Keigley (“Just ‘Keig’”), manager, per the 1925 Scarab.', refs: ['square-capitol', 'benton-theatres-seating-1926'] },
      { name: 'August and Netta Cavalli', detail: 'Cavalli grocery.', refs: ['cavalli-grocery'] },
    ],
  },
  {
    title: 'Professionals — Dentists, Attorneys, Physicians & Bankers',
    items: [
      { name: 'Lester W. Brand', detail: 'Dentist (Polk’s Dental Register, 1925, p. 246).', refs: ['benton-dentists-1925'] },
      { name: 'Elmer H. Campbell', detail: 'Dentist (Polk’s Dental Register, 1925, p. 246).', refs: ['benton-dentists-1925'] },
      { name: 'Scott Everett Dudley', detail: 'Dentist (Polk’s Dental Register, 1925, p. 246).', refs: ['benton-dentists-1925'] },
      { name: 'Wm. A. McKee', detail: 'Dentist (Polk’s Dental Register, 1925, p. 246).', refs: ['benton-dentists-1925'] },
      { name: 'Jesse Lewis Pickard', detail: 'Dentist, First National Bank Building Suite 417 (1925); Polk’s Dental Register, 1925.', refs: ['benton-dentists-1925', 'first-national-bank-upstairs-directory'] },
      { name: 'Chas. Norvin Stilley', detail: 'Dentist, First National Bank Building Suite 508 (1925); Polk’s Dental Register, 1925.', refs: ['benton-dentists-1925', 'first-national-bank-upstairs-directory'] },
      { name: 'W. P. Seeber', detail: 'Attorney, First National Bank Building Suite 203 (1925). Married Elfie May Harrison on May 22, 1899. The official record of William Peyton Seeber’s death on Feb. 14, 1926, in Chicago is the likely match.', refs: ['first-national-bank-upstairs-directory', 'records-seeber-family'] },
      { name: 'Logan', detail: 'Attorney, First National Bank Building Suite 210 (1925).', refs: ['first-national-bank-upstairs-directory'] },
      { name: 'The Hickmans', detail: 'Attorneys, First National Bank Building Suites 403/404 (1925).', refs: ['first-national-bank-upstairs-directory'] },
      { name: 'Pulverman & Cantrell', detail: 'Attorneys, First National Bank Building Suite 605 (1925).', refs: ['first-national-bank-upstairs-directory'] },
      { name: 'Moses Pulverman', detail: 'Attorney named in Duppe v. Duncan (277 Ill. App. 41, 1934).', refs: ['mercantile-bank-closing-1927'] },
      { name: 'Frank E. Trobaugh', detail: 'Attorney named in Duppe v. Duncan (277 Ill. App. 41, 1934).', refs: ['mercantile-bank-closing-1927'] },
      { name: 'Rollie E. Neunlist', detail: 'Benton’s bonded attorney, Rand McNally list, January 1924.', refs: ['rollie-neunlist-bonded-attorney-1924'] },
      { name: 'Dr. John Beverly Moore', detail: 'Moore Hospital, sixth floor of the First National Bank Building, until 1926.', refs: ['first-national-bank-upstairs-directory', 'after-1925-bank'] },
      { name: 'G. C. Cantrell & George A. Powers', detail: 'President and cashier of First National Bank at its November 28, 1930 closing.', refs: ['after-1925-bank'] },
      { name: 'Marion M. Hart', detail: 'President, Franklin County Title Company, 1204 Public Sq. (1928 corporation list).', refs: ['corporations-1928-square'] },
    ],
  },
  {
    title: 'Library, Schools & Neighbors',
    items: [
      { name: 'Miss Helen S. Dickson', detail: 'Librarian of Benton’s first Public Library, Ward Building, opened August 15, 1924.', refs: ['helen-dickson-librarian'] },
      { name: 'Edna Lovan', detail: 'Lincoln School teacher.', refs: ['edna-lovan'] },
      { name: 'Lillie B. Ing', detail: 'Benton Township High School class of 1925 (born October 3, 1906).', refs: ['lillie-b-ing'] },
      { name: 'Mike and Goldie Malkovich', detail: 'Benton family; son Joseph born 1923, son Daniel Leon born December 20, 1926.', refs: ['malkovich-family'] },
      { name: 'Stanley Gifford', detail: 'Benton neighbor.', refs: ['stanley-gifford'] },
      { name: 'Walter Anderson Sr.', detail: 'Benton neighbor.', refs: ['walter-anderson-sr'] },
      { name: 'Tom and Laura Bastas', detail: 'Benton family.', refs: ['tom-laura-bastas'] },
      { name: 'Lycurgus “Curg” Pemberton', detail: 'Teamster (born 1847).', refs: ['curg-pemberton'] },
    ],
  },
  {
    title: 'Benton Family Lineages',
    items: [
      { name: "Hart family", detail: "William H. Hart founded his law firm in 1887; four generations practiced at the firm, now at 602 Public Square.", refs: ["lineage-hart-law-firm"] },
      { name: "Swofford family", detail: "John C. Swofford bought the Benton House site in 1879; the site began with Abraham Rea’s log grocery.", refs: ["lineage-swofford-site"] },
      { name: "Rea family", detail: "Camden and Missouri (Lewis) Rea’s son S. C. D. Rea founded his agency in 1911; it continues today.", refs: ["lineage-rea"] },
      { name: "Ward family", detail: "Abel and Polly Ann Ward → John Ward → William R. Ward → Robert R. Ward.", refs: ["lineage-ward-robert"] },
      { name: "Browning family", detail: "Levi Browning and Tabitha Layman married on Oct. 26, 1856, and were the parents of J. L. and T. S. Browning.", refs: ["lineage-browning"] },
      { name: "Campbell family", detail: "W. E. Campbell and Eugenie Lewis; later, Donald Rex Browning married Nancy Campbell and operated Campbell’s Furniture.", refs: ["lineage-campbell"] },
      { name: "Jackson family", detail: "Charles A. Jackson married Daisy Webster (1893) and Carrie Layman (1901).", refs: ["lineage-jackson"] },
      { name: "Moore families", detail: "Dr. John B. Moore II of Moore Hospital, and the separate line of Carroll Moore.", refs: ["lineage-moore"] },
      { name: "Walker family", detail: "J. Vince Walker married Nellie Spiller in 1883; the Walker chain closed its Benton store in 1979.", refs: ["lineage-walker"] },
      { name: "Runnels / Young family", detail: "George Young and Martha Seargeant were the parents of Mary Y. Runnels.", refs: ["lineage-runnels-young"] },
      { name: "Miller family", detail: "Judge Charles H. Miller married Lillian R. Snyder in 1915; children Mary Virginia and Joan.", refs: ["bio-charles-h-miller"] },
      { name: "Bagley family", detail: "Fred Bagley married Fannie Hunter in 1914; children Fred Jr. and Marian F.", refs: ["bio-fred-bagley"] },
      { name: "Lampley family", detail: "George N. and Mae Lampley, dry cleaning in 1921.", refs: ["bio-george-lampley-1921"] },
      { name: "Cavalli family", detail: "August and Netta Cavalli; their son Col. George August Cavalli was an Air Force veteran.", refs: ["lineage-cavalli"] },
      { name: "Malkovich / Choisser family", detail: "Joe Anne (Choisser) Malkovich and her family worked for the Benton Evening News.", refs: ["lineage-malkovich"] },
      { name: "Ewing, Aiken, and Cantrell families", detail: "Founding and early Benton families.", refs: ["lineage-founding-families"] },
      { name: "Seeber family", detail: "William D. Seeber and Florence I. Pope were the parents of W. P. Seeber, who married Elfie May Harrison in 1899.", refs: ["records-seeber-family"] },
    ],
  },
];

// ---------------------------------------------------------------------------
// Square stores
// ---------------------------------------------------------------------------

function storeItem(id: string, note?: string): BrowseItem {
  const e = BY_ID.get(id);
  const title = e ? e.title : id;
  return { name: title, detail: note ?? '', refs: [id] };
}

const STORES: BrowseGroup[] = [
  {
    title: 'Center of the Square',
    items: [storeItem('square-courthouse', 'Franklin County Courthouse, 1874–75.')],
  },
  {
    title: 'North Side',
    items: [
      storeItem('square-n307'), storeItem('square-n305'), storeItem('square-n303'), storeItem('square-n302'),
      storeItem('square-n301', '1921 directory: Rea Brothers Realty Co. and Citizens Building and Loan Assn., 301 N. Public Square (1921 address).'),
      storeItem('square-bank'),
      storeItem('square-n203', '“On the Square Next to First National Bank”; the 203 placement is a Sanborn adjacency inference.'),
      storeItem('square-n202'), storeItem('square-n201'), storeItem('square-n101'), storeItem('square-n105'), storeItem('square-n107'),
    ],
  },
  {
    title: 'East Side',
    items: [
      storeItem('square-e1207'), storeItem('square-e1206'), storeItem('square-e1205'), storeItem('square-e1204'),
      storeItem('square-e1203', 'East side verified; Hale at 1203 specifically is unproven.'),
      storeItem('square-e1201'), storeItem('square-e1106'), storeItem('square-e1105'), storeItem('square-e1104'),
      storeItem('square-e1103'), storeItem('square-e1102'),
      storeItem('square-e1101', '1921 directory: W. E. Campbell, 1101 Public Square.'),
    ],
  },
  {
    title: 'South Side',
    items: [
      storeItem('square-s801'), storeItem('square-s802'), storeItem('square-s803'), storeItem('square-s804'),
      storeItem('square-s806'), storeItem('square-s807'), storeItem('square-s901'), storeItem('square-s902'),
      storeItem('square-s904'), storeItem('square-s905'), storeItem('square-cap-shops'), storeItem('square-capitol'),
      storeItem('square-cap-west'),
    ],
  },
  {
    title: 'West Side',
    items: [
      storeItem('square-w501'), storeItem('square-w502'), storeItem('square-w503'), storeItem('square-w504'),
      storeItem('square-w505', '1921 directory prints Browning’s Book Store as “604 N Public Square.”'),
      storeItem('square-w506'), storeItem('square-w601'), storeItem('square-w603'), storeItem('square-w605'), storeItem('square-w606'),
    ],
  },
  {
    title: 'Square-wide & Unassigned 1925 Advertisements',
    items: [
      { name: 'American Cafe — Northeast corner of the Square', detail: 'Bought by Warren Brothers from Robert Hawkins; reopened March 30, 1925. Exact storefront number unproven.', refs: ['american-cafe-ne-corner'] },
      { name: 'Bass Fashion Shop (I. Bass) — Northwest corner', detail: 'Advertised the Northwest corner in 1925; exact split with Union House Furnishing Co. unproven.', refs: ['bass-fashion-shop-nw-corner'] },
      { name: 'Werner Bros. Meat Market — On the Square', detail: '“On the Square, Phone 2”; no side or number printed.', refs: ['werner-bros-meat-market'] },
      { name: 'Center Dry Goods Co. (Virgil H. Center)', detail: 'Opened its ready-to-wear department April 24, 1925; no 1925 side or number printed. The 1920 corporation list gives 501 W. Side Square (1920 address).', refs: ['center-dry-goods-ready-to-wear', 'corporations-1920-square'] },
      { name: 'Christy’s — West side of the Square', detail: 'Moved from the Hochman Building to the West side starting January 12, 1925.', refs: ['square-w503', 'christys-mrs-christy'] },
    ],
  },
  {
    title: 'Dated Directory & Corporation-List Addresses (Not 1925)',
    items: [
      { name: '1921 Benton city directory', detail: 'First National Bank (street number illegible); Benton State Bank 1108 E. Public Square; W. E. Campbell 1101 Public Square; Browning Book Store “604 N Public Square”; Hudson Hotel 1207 E. Public Square.', refs: ['directory-1921-square-addresses'] },
      { name: '1920 corporation list', detail: 'Center Dry Goods Company 501 W. Side Square; Crown Coal Mining Company 101 Public Square; Franklin County Fair 601 Public Sq.; Franklin County Mining Co. 1107 E. Square.', refs: ['corporations-1920-square'] },
      { name: '1928 corporation list', detail: 'Stegemeyer-Woolard Drug Company 1102 Public Sq.; Franklin County Title Company 1204 Public Sq.; Seebers Stores 906 S. E. Cor. Public Square; Benton State Building Corporation 1108 E. Sq.', refs: ['corporations-1928-square'] },
    ],
  },
];

// ---------------------------------------------------------------------------
// 1925 county officers
// ---------------------------------------------------------------------------

const OFFICERS: BrowseGroup[] = [
  {
    title: 'Franklin County Officers — 1925–1926 Illinois Blue Book, p. 583',
    items: CITIZENS[0].items.filter((i) => !['George N. Lampley', 'Jos. E. Mitchell', 'Charles H. Miller'].includes(i.name)),
  },
  {
    title: 'Second Judicial Circuit Judges — 1925–1926 Illinois Blue Book, p. 676',
    items: [
      { name: 'J. C. Eagleton', detail: 'Circuit judge, of Robinson.', refs: ['blue-book-1925-county-officers'] },
      { name: 'Charles H. Miller', detail: 'Circuit judge, of Benton.', refs: ['blue-book-1925-county-officers'] },
      { name: 'Julius C. Kern', detail: 'Circuit judge, of Carmi.', refs: ['blue-book-1925-county-officers'] },
    ],
  },
  {
    title: 'Benton City Officers — 1925–1926 Illinois Blue Book, p. 607',
    items: [
      { name: 'George N. Lampley', detail: 'Mayor of Benton. Benton 1920 population 7,201.', refs: ['benton-city-officers-1925', 'mayor-george-lampley'] },
      { name: 'Jos. E. Mitchell', detail: 'City Clerk of Benton.', refs: ['benton-city-officers-1925'] },
    ],
  },
  {
    title: 'Corroborating Record — Chicago Daily News Almanac for 1926, pp. 825–826',
    items: [
      { name: 'County officers', detail: 'Lists County Judge Sidney M. Ward, County Clerk Fred Bagley, Circuit Clerk and Recorder Mary Y. Runnels (p. 825); Treasurer Ona M. Kirk, Sheriff Henry Dorris, State’s Attorney Roy C. Martin, and Superintendent of Schools Elmer B. Swofford (p. 826).', refs: ['blue-book-1925-county-officers'] },
    ],
  },
];

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------

interface TimelineEvent extends BrowseItem {
  year: number;
  when: string;
}

const TIMELINE: TimelineEvent[] = [
  { year: 1838, when: 'Aug. 29–Sept. 1, 1838', name: 'Founding land purchases in Section 18', detail: 'John Ewing and Walter Akin were each recorded buying two 43.18-acre partial tracts; Abraham Rea bought 80 acres in the same section.', refs: ['records-land-1838'] },
  { year: 1856, when: 'Oct. 26, 1856', name: 'Levi Browning and Tabitha Layman marry', detail: 'Franklin County marriage index, Vol. 3, p. 39.', refs: ['records-marriage-browning'] },
  { year: 1875, when: 'January–February 1875', name: 'Benton reorganizes as a village', detail: 'Benton voters considered village reorganization in the Jan. 27, 1875 election.', refs: ['records-municipal-1875-1915'] },
  { year: 1915, when: 'Apr. 16, 1915', name: 'Benton adopts commission government', detail: 'The vote was 343 in favor and 174 against.', refs: ['records-municipal-1875-1915'] },
  { year: 1927, when: '1927–1928', name: 'Blue Book lists Benton’s newspapers', detail: 'The Illinois Blue Book listed Benton’s evening News and weekly Standard.', refs: ['records-newspapers-1927'] },
  { year: 1839, when: 'October 28, 1839', name: 'First town-lot sale', detail: 'At the first sale, 33 lots brought $2,620.62; John Ewing and Walter S. Akin donated the town-site land.', refs: ['square-founding'] },
  { year: 1841, when: '1841', name: 'First courthouse on the Square', detail: 'A small frame courthouse and clerk’s office was put up in the spring of 1841; court opened April 19, 1841.', refs: ['courthouse-succession'] },
  { year: 1845, when: '1845', name: 'First brick courthouse', detail: 'The 1845 brick courthouse was Benton’s first brick building.', refs: ['courthouse-succession'] },
  { year: 1855, when: '1855', name: 'A. D. Jackson founds his saddlery', detail: 'A. D. Jackson (1829–1906) founded the saddlery business in 1855.', refs: ['square-s802', 'charles-a-jackson'] },
  { year: 1875, when: 'September 1875', name: 'The 1875 courthouse is accepted', detail: 'Built by John J. St. Clair, formally accepted September 1, 1875; county officers moved in September 2, 1875.', refs: ['square-courthouse', 'courthouse-succession'] },
  { year: 1879, when: 'September 23, 1879', name: 'First locomotive reaches Benton', detail: 'The “General Gibson” arrived on September 23, 1879.', refs: ['railroad-1879'] },
  { year: 1894, when: 'April 1894', name: 'April 1894 Sanborn map', detail: 'Shows A. D. Jackson’s saddlery and the Hudson House; I.O.O.F. Hall upstairs on the north side; Masonic Hall on the south side.', refs: ['sanborn-1894-1915-continuity'] },
  { year: 1900, when: 'July 1900', name: 'July 1900 Sanborn map', detail: 'A. D. Jackson Saddlery on the southwest corner; Opera Hall (2nd floor) on the south side; post office on the east side.', refs: ['sanborn-1894-1915-continuity'] },
  { year: 1902, when: 'April 17, 1902', name: 'First National Bank of Benton opens', detail: 'Opened April 17, 1902.', refs: ['square-bank'] },
  { year: 1910, when: 'June 1910', name: 'June 1910 Sanborn map', detail: 'Hotel McCreery, three stories, on the south side; Opera House showing moving pictures on the northwest block.', refs: ['sanborn-1894-1915-continuity'] },
  { year: 1913, when: 'February 10, 1913', name: 'W. E. Campbell Hardware & Furniture opens', detail: 'Opened at 1101 Public Square in the former Odd Fellows building.', refs: ['campbell-hardware-opening'] },
  { year: 1915, when: 'November 1915', name: 'November 1915 Sanborn map', detail: 'A moving-pictures house stands where Hotel McCreery stood in 1910; Elks lodge over the Post Office on N. Main.', refs: ['sanborn-1894-1915-continuity'] },
  { year: 1918, when: '1917–1918', name: 'World War I draft board on the Square', detail: 'The local draft board moved to Judge Thomas J. Myers’s law office on the north side of the Square.', refs: ['wwi-draft-board'] },
  { year: 1920, when: '1920', name: '1920 corporation list & Decoration Day', detail: 'The 1920 corporation list gives Square addresses such as Center Dry Goods Company, 501 W. Side Square. Decoration Day 1920 on the Public Square.', refs: ['corporations-1920-square', 'decoration-day-1920'] },
  { year: 1921, when: '1921', name: '1921 Benton city directory', detail: 'Numbered 1921 addresses: First National Bank (street number illegible), Benton State Bank 1108 E. Public Square, W. E. Campbell 1101, Browning Book Store “604 N Public Square.”', refs: ['directory-1921-square-addresses'] },
  { year: 1924, when: 'January 1924', name: 'Rand McNally bonded attorney', detail: 'Rollie E. Neunlist listed as Benton’s bonded attorney (January 1924).', refs: ['rollie-neunlist-bonded-attorney-1924'] },
  { year: 1924, when: 'August 15, 1924', name: 'Benton Public Library opens', detail: 'Opened upstairs in Rooms 27–29 of the Ward Building, with librarian Miss Helen S. Dickson.', refs: ['helen-dickson-librarian'] },
  { year: 1924, when: 'November 1924', name: 'Mary Y. Runnels elected Circuit Clerk', detail: 'Elected in 1924 as a Democrat by more than 1,000 votes; term began November 1924.', refs: ['circuit-clerk-mary-runnels'] },
  { year: 1924, when: 'December 25, 1924', name: 'Christmas Day oil-stove fire on East Main Street', detail: 'A fire virtually destroyed a business block on East Main Street.', refs: ['christmas-fire-1924'] },
  { year: 1925, when: 'January 12, 1925', name: 'Christy’s moves to the West side', detail: 'Christy’s moved from the Hochman Building to the West side of the Square.', refs: ['square-w503'] },
  { year: 1925, when: 'March 18, 1925', name: 'Tri-State Tornado relief', detail: 'Relief trains and troops; overflow casualties brought to Moore Hospital in the First National Bank Building.', refs: ['tri-state-tornado-relief', 'tornado-injured-benton-hospitals'] },
  { year: 1925, when: 'March 1925', name: 'Benton State Bank rifle squad', detail: 'Sheriff Henry Dorris and the Benton State Bank rifle squad.', refs: ['bank-rifle-squad-1925'] },
  { year: 1925, when: 'March 30, 1925', name: 'American Cafe reopens', detail: 'Warren Brothers reopened the American Cafe on the Northeast corner.', refs: ['american-cafe-ne-corner'] },
  { year: 1925, when: 'April 24, 1925', name: 'Center Dry Goods opens ready-to-wear', detail: 'Center Dry Goods Co. formally opened its new ready-to-wear department.', refs: ['center-dry-goods-ready-to-wear'] },
  { year: 1925, when: 'May 1925', name: 'Hale’s Jewel Shop moves to Wood River', detail: 'Geo. L. Hale’s jewel shop on the east side left Benton for Wood River.', refs: ['square-e1203'] },
  { year: 1925, when: 'June 1925', name: 'Daylight auto-theft ring & Lu Rose Toggery', detail: 'Public Square daylight auto-theft ring (June 1925); Lu Rose Toggery grand opening June 27, 1925.', refs: ['auto-theft-ring-1925', 'square-n203'] },
  { year: 1925, when: '1925–1926', name: 'County and city officers', detail: 'The 1925–1926 Illinois Blue Book lists Franklin County’s officers and Benton Mayor George N. Lampley and City Clerk Jos. E. Mitchell.', refs: ['blue-book-1925-county-officers', 'benton-city-officers-1925'] },
  { year: 1926, when: '1926', name: 'Moore Hospital moves; theatre seating listed', detail: 'Moore Hospital moved to North Main Street in 1926. The Film Year Book 1926 lists the Capitol with 1,200 seats and the Star with 600.', refs: ['after-1925-bank', 'benton-theatres-seating-1926'] },
  { year: 1927, when: 'September 30, 1927', name: 'Mercantile Bank & Trust Co. closes', detail: 'Closed by the Auditor of Public Accounts.', refs: ['mercantile-bank-closing-1927', 'after-1925-e1106'] },
  { year: 1928, when: '1928', name: '1928 corporation list; Mary Y. Runnels re-elected', detail: '1928 corporation-list addresses include Franklin County Title Company, 1204 Public Sq. Mary Y. Runnels was re-elected Circuit Clerk in 1928. Browning-Threewitt sold in August 1928.', refs: ['corporations-1928-square', 'circuit-clerk-mary-runnels', 'after-1925-w502'] },
  { year: 1929, when: 'October 1929', name: 'Capitol sold to Fox; Benton State Bank insolvent', detail: 'Reid, Yemm & Hayes sold their theatre chain to Fox West Coast on October 26, 1929. Benton State Bank became insolvent after Robert R. Ward died October 19, 1929.', refs: ['after-1925-capitol', 'after-1925-e1106'] },
  { year: 1930, when: '1930', name: 'First National Bank fails; new library dedicated', detail: 'First National Bank failed to open November 28, 1930. The new public library at 502 S. Main Street was dedicated September 20, 1930.', refs: ['after-1925-bank', 'after-1925-s902'] },
  { year: 1938, when: 'July 6, 1938', name: '1938 aerial photograph of the Square', detail: 'ISGS ILHAP aerial frame BGM-1-99 — a 1938 reference, not 1925.', refs: ['aerial-1938-square'] },
  { year: 1940, when: 'December 27, 1940', name: 'John Levi Browning dies', detail: 'Died in Benton; Illinois Death Certificate No. 327.', refs: ['browning-threewitt-vs-book-store'] },
  { year: 1950, when: 'March 10, 1950', name: 'Hudson Hotel destroyed by fire', detail: 'A three-building fire destroyed the Hudson Hotel.', refs: ['after-1925-e1207'] },
  { year: 1952, when: '1952', name: 'Capitol Theatre damaged and closed for remodeling', detail: 'Damaged in the January 25, 1952 Ward Building fire; closed February 27, 1952 for remodeling; later demolished.', refs: ['after-1925-capitol'] },
  { year: 1966, when: '1966–1969', name: 'Mike and Goldie Malkovich', detail: 'Mike Malkovich died June 14, 1966; Goldie died February 8, 1969.', refs: ['malkovich-family'] },
  { year: 1979, when: 'January 20, 1979', name: 'J. V. Walker & Sons stores close', detail: 'The final stores were liquidated and closed.', refs: ['after-1925-s901'] },
  { year: 2015, when: 'December 2015', name: 'Pate Funeral Home', detail: 'Pate Funeral Home took over the former Browning-Threewitt business.', refs: ['after-1925-w502'] },
  { year: 2020, when: 'August 2020', name: '1875 courthouse demolished', detail: 'The 1875 courthouse was demolished in August 2020.', refs: ['after-1925-courthouse', 'courthouse-succession'] },
  { year: 2022, when: 'April 22, 2022', name: 'New Franklin County courthouse inaugurated', detail: 'A new Franklin County courthouse was inaugurated April 22, 2022.', refs: ['after-1925-courthouse'] },
  { year: 1845, when: "1845", name: "Benton House built", detail: "James Rogers built the Benton House on Lot 38, where Abraham Rea had built a log grocery.", refs: ["lineage-swofford-site"] },
  { year: 1879, when: "June 27, 1879", name: "John C. Swofford buys the Benton House site", detail: "John C. Swofford bought Lot 38.", refs: ["lineage-swofford-site"] },
  { year: 1887, when: "1887", name: "Hart law firm founded", detail: "William H. Hart founded his law firm.", refs: ["lineage-hart-law-firm"] },
  { year: 1905, when: "1904–1905", name: "Benton House replaced", detail: "The Benton House burned in 1904 and a brick business block replaced it in 1905.", refs: ["lineage-swofford-site"] },
  { year: 1954, when: "1954", name: "Third generation joins the Hart law firm", detail: "William W. Hart Jr. and Richard O. Hart joined the firm.", refs: ["lineage-hart-law-firm"] },
  { year: 1968, when: "March 15, 1968", name: "Sidney M. Ward dies", detail: "Former County Judge Sidney M. Ward died in Benton and was buried in the Masonic and Odd Fellows Cemetery.", refs: ["bio-sidney-m-ward"] },
];

function decadeLabel(start: number): string {
  if (start < 1900) return start + 's';
  return start + 's';
}

export function buildTimeline(question: string): BrowseResult {
  // The chip label itself names the full span, so its "2020s" must not filter the timeline.
  const n = norm(question).replace(/\bbenton timeline 1841 2020s\b/, 'timeline');
  let events = TIMELINE.slice().sort((a, b) => a.year - b.year);
  let scope = 'from 1838 through the 2020s';
  const decade = n.match(/\b(18[0-9]|19[0-9]|20[0-2])0s\b/);
  if (/\b1800s\b|\bnineteenth century\b|\b19th century\b/.test(n)) {
    events = events.filter((e) => e.year >= 1800 && e.year <= 1899);
    scope = 'in the 1800s';
  } else if (decade) {
    const start = Number(decade[1] + '0');
    events = events.filter((e) => e.year >= start && e.year <= start + 9);
    scope = 'in the ' + decadeLabel(start);
  } else if (/\bbefore 1925\b|\bprior to 1925\b|\bpre 1925\b/.test(n)) {
    events = events.filter((e) => e.year < 1925);
    scope = 'before 1925';
  } else if (/\bafter 1925\b|\bsince 1925\b/.test(n)) {
    events = events.filter((e) => e.year > 1925);
    scope = 'after 1925';
  } else if (/^(the )?1925$/.test(n) || (/\b1925\b/.test(n) && /\b(events?|happened|timeline|history)\b/.test(n))) {
    events = events.filter((e) => e.year === 1925);
    scope = 'in 1925';
  }
  const groups: BrowseGroup[] = [];
  for (const ev of events) {
    const bucket = ev.year < 1900 ? 'The 1800s' : ev.year <= 1924 ? '1900–1924' : ev.year === 1925 ? '1925' : ev.year < 1930 ? '1926–1929' : Math.floor(ev.year / 10) * 10 + 's';
    let g = groups.find((x) => x.title === bucket);
    if (!g) {
      g = { title: bucket, items: [] };
      groups.push(g);
    }
    g.items.push(ev);
  }
  return {
    view: 'timeline',
    title: 'Benton Timeline (1841–2020s)',
    intro: events.length
      ? 'Here is the verified Benton timeline ' + scope + ' — ' + events.length + ' dated records, in order. Each year is the year the record itself gives.'
      : 'We don’t have a verified record on that in the vaults yet for that span. Try “Benton Timeline (1841–2020s)” for the full chronology.',
    groups,
  };
}

export function buildBrowse(view: BrowseView, question = ''): BrowseResult {
  if (view === 'timeline') return buildTimeline(question);
  if (view === 'citizens') {
    const count = CITIZENS.reduce((n, g) => n + g.items.length, 0);
    return {
      view,
      title: 'Citizens & Families',
      intro: 'Here is the directory of verified Benton citizens in the vaults — ' + count + ' people and firms, grouped by their place in town. Dates are given as each record states them.',
      groups: CITIZENS,
    };
  }
  if (view === 'stores') {
    const count = STORES.reduce((n, g) => n + g.items.length, 0);
    return {
      view,
      title: 'Square Stores',
      intro: 'Here is the roster of the Public Square, side by side — ' + count + ' entries. Storefronts are the 1925 Square; directory and corporation-list addresses are labeled by their own years (1921, 1920, 1928).',
      groups: STORES,
    };
  }
  const count = OFFICERS.reduce((n, g) => n + g.items.length, 0);
  return {
    view: 'officers',
    title: '1925 County Officers',
    intro: 'Here is the full 1925–1926 Illinois Blue Book roster for Franklin County and the City of Benton — ' + count + ' listings.',
    groups: OFFICERS,
  };
}

/** Detect a browse request. Returns null for ordinary story questions. */
export function detectBrowseView(question: string): BrowseView | null {
  const n = norm(question);
  if (!n) return null;
  if (/^(citizens families|citizens and families)$/.test(n) || /\b(list all citizens|all citizens|all people|all the people|who lived in benton|residents|families|citizens|dentists|attorneys|lawyers)\b/.test(n)) {
    // Keep a specific person question specific.
    if (/\b(mary|runnels|browning|campbell|dorris)\b/.test(n) && !/\b(all|list|citizens|families|residents)\b/.test(n)) return null;
    return 'citizens';
  }
  if (/^square stores$/.test(n) || /\b(list all stores|all stores|all businesses|buildings on the square|shops|storefronts|square stores|list of stores|businesses on the square)\b/.test(n)) return 'stores';
  if (/^1925 county officers$/.test(n) || /\b(county officers|courthouse officials|county officials|blue book|elected officers|elected)\b/.test(n) || /^(officials|officers)$/.test(n)) return 'officers';
  if (/\btimeline\b|\bwhat events happened\b|\bwhat happened in benton\b|\bhistory of benton\b|\bbenton history\b/.test(n)) return 'timeline';
  if (/^(the )?(1800s|before 1925|after 1925|1925|1930s|1940s|1950s|1920s|1910s|1900s|2020s|history)$/.test(n)) return 'timeline';
  if (/\b(18[0-9]|19[0-9]|20[0-2])0s\b/.test(n) && /\b(events?|happened|history|timeline|benton)\b/.test(n)) return 'timeline';
  if (/\b(before|after) 1925\b/.test(n) && /\b(events?|happened|history|timeline)\b/.test(n)) return 'timeline';
  return null;
}

export const BROWSE_SUGGESTIONS = [
  'Citizens & Families',
  'Square Stores',
  '1925 County Officers',
  'Benton Timeline (1841–2020s)',
  'Show all sources',
];
