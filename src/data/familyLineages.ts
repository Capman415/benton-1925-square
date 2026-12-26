/**
 * Benton Family Lineages — verified family histories for the Courthouse Records Room.
 * To add a family, add any new sources to LINEAGE_SOURCES and append a FamilyLineage
 * to FAMILY_LINEAGES. The modal, filters, and wall chart are generated from this list.
 * Keep private details of living descendants out of this data.
 */

export type LineageCategory = 'square' | 'civic';
export type SquareSide = 'North' | 'East' | 'South' | 'West' | 'Courthouse' | 'Off the Square';
export type LineageEra = 'founding' | '1920s' | 'later';

export const LINEAGE_ERAS: { id: LineageEra; label: string }[] = [
  { id: 'founding', label: 'Before 1900' },
  { id: '1920s', label: '1900–1929' },
  { id: 'later', label: '1930–Present' },
];

export interface LineageSource {
  label: string;
  url: string;
}

export const LINEAGE_SOURCES = {
  hart: { label: 'Hart Cantrell firm history', url: 'https://www.hartcantrell.com/our-history' },
  aiken1918: { label: 'Aiken, Franklin County History (1918)', url: 'https://franklin.illinoisgenweb.org/books/fch082.html' },
  aiken1918Military: { label: 'Aiken (1918), military chapter', url: 'https://franklin.illinoisgenweb.org/books/fch122.html' },
  earlyMarriages: { label: 'Franklin County early marriages', url: 'https://franklin.illinoisgenweb.org/marriages/EarliestFrCoMgs.html' },
  hiramAiken: { label: 'Hiram M. Aiken biography', url: 'https://franklin.illinoisgenweb.org/bios/AikenHiramM.html' },
  goodspeed: { label: 'Goodspeed (1887), biographies', url: 'https://www.genealogytrails.com/ill/franklin/bios.html' },
  cantrell: { label: 'William Scott Cantrell biography', url: 'https://franklin.illinoisgenweb.org/CantrellWilliamScott.html' },
  buildings: { label: 'Genealogy Trails, Benton buildings', url: 'https://genealogytrails.com/ill/franklin/history_bentonbuildings.html' },
  swoffordObits: { label: 'Swofford obituaries', url: 'https://genealogytrails.com/ill/franklin/obituaries_s.html' },
  reaAgency: { label: 'S. C. D. Rea & Sons agency history', url: 'https://www.scdreaandsons.com/' },
  reaObits: { label: 'Rea obituaries', url: 'https://genealogytrails.com/ill/franklin/obituaries_r.html' },
  wardSmith: { label: 'Smith (1912), Robert R. Ward', url: 'https://franklin.illinoisgenweb.org/bios/WardRobertR.html' },
  wardObits: { label: 'Ward obituaries', url: 'https://genealogytrails.com/ill/franklin/obituaries_w.html' },
  sidneyWard: { label: 'Sidney M. Ward: 1920 War History and 1968 obituary', url: 'https://www.findagrave.com/memorial/32229174/sidney_mckee-ward' },
  franklinHospital: { label: 'Franklin Hospital history', url: 'https://www.franklinhospital.net/getpage.php?name=history' },
  dorothyMoore: { label: 'Dorothy Moore obituary', url: 'https://www.legacy.com/us/obituaries/thesouthern/name/dorothy-moore-obituary?id=25323547' },
  carrollMoore: { label: 'Carroll Moore biography', url: 'https://franklin.illinoisgenweb.org/bios/MooreCarroll.html' },
  mooreRecords: { label: 'Genealogy Trails, Moore family records', url: 'https://genealogytrails.com/ill/franklin/familyrecords.html' },
  leviBrowning: { label: 'Levi Browning biography', url: 'https://franklin.illinoisgenweb.org/bios/BrowningLevi.html' },
  leviBrowning2: { label: 'Levi Browning family history', url: 'https://franklin.illinoisgenweb.org/BrowningLevi5.html' },
  warHistory: { label: 'Franklin County War History (1920)', url: 'https://archive.org/stream/franklincountyil00bair/franklincountyil00bair_djvu.txt' },
  donaldBrowning: { label: 'Donald Browning obituary', url: 'https://www.legacy.com/us/obituaries/name/donald-browning-obituary?id=52273415' },
  jackson: { label: 'Smith (1912), Charles A. Jackson', url: 'https://franklin.illinoisgenweb.org/bios/JacksonCharlesA.html' },
  layman: { label: 'Thomas J. Layman biography', url: 'https://ahgp.org/il/franklin/LaymanThomasJ.html' },
  walker: { label: 'J. V. Walker and Sons history', url: 'https://mihp.org/2013/05/j-v-walker-and-sons/' },
  jamesWalker: { label: 'James Walker obituary', url: 'https://www.legacy.com/us/obituaries/thesouthern/name/james-walker-obituary?id=28370808' },
  runnels: { label: 'Smith (1927), p. 175', url: 'https://archive.org/details/historyofillinoi06smit/page/175/mode/1up' },
  miller: { label: 'Smith (1927), p. 227', url: 'https://archive.org/details/historyofillinoi06smit/page/227/mode/1up' },
  bagley: { label: 'Smith (1927), p. 257', url: 'https://archive.org/details/historyofillinoi06smit/page/257/mode/1up' },
  blueBook: { label: '1925–1926 Illinois Blue Book, p. 607', url: 'https://www.idaillinois.org/digital/collection/bb/id/6163/' },
  dir108: { label: '1921 directory, p. 108', url: 'https://ahgp.org/il/franklin/bcd1921-108.JPG' },
  dir130: { label: '1921 directory, p. 130', url: 'https://ahgp.org/il/franklin/bcd1921-130.JPG' },
  dir134: { label: '1921 directory, p. 134', url: 'https://ahgp.org/il/franklin/bcd1921-134.JPG' },
  cavalli: { label: 'George August Cavalli obituary', url: 'https://www.legacy.com/us/obituaries/redding/name/george-cavalli-obituary?id=13396274' },
  joeAnneMalkovich: { label: 'Joe Anne Malkovich obituary', url: 'https://www.patefh.com/obituaries/joe-malkovich' },
  danielMalkovich: { label: 'Daniel Malkovich obituary', url: 'https://www.patefh.com/obituaries/daniel-malkovich' },
  r3LandA: { label: "1838 land records — Akin (AHGP)", url: "https://ahgp.org/il/franklin/land-a.html" },
  r3LandE: { label: "1838 land records — Ewing (AHGP)", url: "https://ahgp.org/il/franklin/land-e.html" },
  r3LandR: { label: "1838 land records — Rea (AHGP)", url: "https://ahgp.org/il/franklin/land-r.html" },
  r3Hart: { label: "Hart & Hart Century Business application", url: "https://www.idaillinois.org/digital/collection/ilcenbus/id/1291" },
  r3Death: { label: "Illinois death certificates database, 1916–1972", url: "https://apps.ilsos.gov/isavital/idphdeathsrch.jsp" },
  r3MarL: { label: "Franklin County marriages — L (AHGP)", url: "https://ahgp.org/il/franklin/fmg-l.html" },
  r3MarH: { label: "Franklin County marriages — H (AHGP)", url: "https://ahgp.org/il/franklin/fmg-h.html" },
  r3MarK: { label: "Franklin County marriages — K (AHGP)", url: "https://ahgp.org/il/franklin/fmg-k.html" },
  r3MarM: { label: "Franklin County marriages — M (AHGP)", url: "https://ahgp.org/il/franklin/fmg-m.html" },
  r3MarMoore: { label: "Franklin County marriages — Moore (AHGP)", url: "https://ahgp.org/il/franklin/mmg-m.html" },
  r3Early: { label: "Franklin County early marriages (AHGP)", url: "https://ahgp.org/il/franklin/EarliestFrCoMgs.html" },
  r3PreDeath: { label: "Franklin County deaths, 1897–1912 (AHGP)", url: "https://ahgp.org/il/franklin/FCI_Deaths_1897-1912.html" },
  r3Municipal: { label: "Benton municipal organization file", url: "https://www.idaillinois.org/digital/collection/p16614coll125/id/12789" },
  r3Tornado: { label: "1925 tornado relief report, p. 27", url: "https://www.idaillinois.org/digital/collection/isl/id/14096" },
  r3Dir155: { label: "1921 directory, p. 155", url: "https://ahgp.org/il/franklin/bcd1921-155.JPG" },
  r3Dir125: { label: "1921 directory, p. 125", url: "https://ahgp.org/il/franklin/bcd1921-125.JPG" },
  r3Corp1928: { label: "1928 corporation list — p. 1347, Seebers Stores", url: "https://archive.org/details/certifiedlistofd1928unse/page/1347/mode/1up" },
  r3Miller: { label: "1923–1924 Illinois Blue Book, p. 609", url: "https://www.idaillinois.org/digital/collection/bb/id/29370/" },
  r3Seeber1925: { label: "1925 Scarab, p. 113 — W. P. Seeber", url: "https://archive.org/details/1925-bchs-yearbook/page/113/mode/1up" },
} satisfies Record<string, LineageSource>;

export type LineageSourceId = keyof typeof LINEAGE_SOURCES;

export interface FamilyLineage {
  id: string;
  /** Short name printed on the wall chart. */
  shortName: string;
  name: string;
  subtitle: string;
  categories: LineageCategory[];
  sides: SquareSide[];
  eras: LineageEra[];
  roots: string[];
  /** Historical context around 1925; directory addresses retain their own year. */
  square: string[];
  later: string[];
  notes?: string[];
  sources: LineageSourceId[];
}

export const FAMILY_LINEAGES: FamilyLineage[] = [
  {
    id: 'hart',
    shortName: 'Hart',
    name: 'Hart',
    subtitle: 'Four generations of law, since 1887',
    categories: ['square', 'civic'],
    sides: ['West'],
    eras: ['founding', '1920s', 'later'],
    roots: ['William H. Hart (1862–1941) founded his law firm in 1887.', "The firm’s Illinois Century Business application dates its founding to May 10, 1887, as William H. Hart, Attorney at Law."],
    square: [
      'According to the firm, Hart built its building across from the Courthouse in 1906. The firm remains at 602 Public Square, West Side.',
      'His sons Marion M. Hart (1896–1964) and William W. Hart (1894–1968) were the second generation.',
      "The 1921 directory lists Hart & Hart (Wm. H. and Wm. W.), lawyers, at 601½ W. Public Square.",
    ],
    later: [
      'William W. Hart Jr. (1925–1996) and Richard O. Hart (1927–2018) joined the firm in 1954.',
      'Murphy C. Hart, Richard’s son, has practiced with the firm since 1983.',
      "William W. Hart died on Sept. 13, 1968, in Benton, at age 74 (Illinois death certificate 0047142, 1968).",
    ],
    notes: ['A separate 1918 account says Geo. Hubbard first built the Hart block and that more was added later. The two accounts may describe successive buildings.'],
    sources: ['hart', 'aiken1918', 'r3Hart', 'r3Dir125', 'r3Death'],
  },
  {
    id: 'swofford',
    shortName: 'Swofford',
    name: 'Swofford',
    subtitle: 'From Abraham Rea’s log grocery to the Swofford Building',
    categories: ['square'],
    sides: ['East'],
    eras: ['founding', '1920s', 'later'],
    roots: [
      'Abraham Rea bought Lot 38 at the early town sale because it had a well, and built a 14 × 16 ft log grocery, one of Benton’s first businesses.',
      'James Rogers built the Benton House there in 1845. John C. Swofford bought the property on June 27, 1879.',
      'Swofford was in business with William Ward and Carroll Moore and was president of the Exchange Bank of Ward-Moore and Swofford.',
      "Abraham Rea bought 80 acres in Section 18, Township 6S, Range 3E, for $100 on Sept. 1, 1838 (Vol. 110, p. 125).",
      "John C. Swofford married Emma Mooneyham on May 20, 1877 (Vol. 3B, p. 365).",
    ],
    square: [
      'The Benton House burned in 1904, and a brick business block replaced it in 1905. The Swofford Building is identified with 1201 and 1203 Public Square, East Side.',
      'John C. Swofford’s widow, Emma, managed the hotel after his death.',
    ],
    later: ['Emma Swofford died at the end of 1943 or in January 1944, survived by her son John C. Swofford and her grandson John C. Swofford Jr.'],
    notes: [
      'The parapet reads “SWOFFORD 1883”; which part of the block that date and the 1905 rebuilding each describe has not been settled.',
      'No family connection between Abraham Rea and the family of S. C. D. Rea has been established.',
    ],
    sources: ['buildings', 'swoffordObits', 'aiken1918', 'r3LandR', 'r3MarM'],
  },
  {
    id: 'rea',
    shortName: 'Rea',
    name: 'Rea',
    subtitle: 'A real estate agency from 1911 to today',
    categories: ['square'],
    sides: ['North'],
    eras: ['founding', '1920s', 'later'],
    roots: ['Abner and Mary Rea were the parents of Camden Rea (born March 15, 1852; died February 1936). Camden and Missouri (Lewis) Rea were the parents of S. C. D. Rea and his brother Hosea.', "C. D. Rea and Missouri A. Lewis married on Mar. 8, 1871 (Vol. 3, p. 465)."],
    square: [
      'S. C. D. Rea founded his real estate and insurance agency in 1911.',
      'The 1921 directory lists Rea Bros. Realty at 301 N. Public Square. The firm’s exact tenancy at that door in 1925 is unconfirmed.',
    ],
    later: ['The agency passed from S. C. D. Rea through Jerome Rea and the next generation of the family. Hilary Rea Remm is the current owner of S. C. D. Rea & Sons, now at 423 N. Main Street.'],
    sources: ['reaAgency', 'reaObits', 'r3Early'],
  },
  {
    id: 'ward',
    shortName: 'Ward',
    name: 'Ward',
    subtitle: 'Dry goods, banking, and the county bench',
    categories: ['square', 'civic'],
    sides: ['South', 'East', 'North', 'Courthouse'],
    eras: ['founding', '1920s', 'later'],
    roots: [
      'Abel Ward and Polly Ann Hill married in 1819. Their son John Ward (1824–1902) came with the family to Franklin County in 1840, settled in Benton in 1854, and opened Ward and Mooneyham dry goods in 1857.',
      'John Ward and Mary Irving → William R. Ward and Imogene Snyder → Robert R. Ward (August 9, 1879–1929).',
    ],
    square: [
      'Robert R. Ward headed Benton State Bank, listed at 1108 E. Public Square in 1921. The Ward Building, identified with 902–903 Public Square, South Side, housed the public library upstairs from 1924 to 1929.',
      'Robert Russell Ward married Terzie Isabel Kirkpatrick on Sept. 3, 1905 (Vol. 2, p. 192); their children included William R. (born 1906) and Russell D. (born 1907).',
      'County Judge Sidney M. Ward was born June 2, 1893, in Manitou, Colorado, to Bert (B. M.) and Nettie (Espy) Ward, and came to Benton in 1905. In 1921 he was a lawyer in the First National Bank Building.',
      "A 1927 report on 1925 tornado relief lists Rob R. Ward on the West Frankfort local advisory committee.",
    ],
    later: [
      'Robert R. Ward died in 1929 and was buried in the Masonic and Odd Fellows Cemetery.',
      'Sidney M. Ward married Blanche West in January 1915; she died in 1962. His later wife, Wanda Ray, survived him. His children included Richard, Jane, Jim, Jack, Phyllis, and Bette.',
      'Sidney M. Ward died March 15, 1968, in Benton and was buried in the Masonic and Odd Fellows Cemetery.',
    ],
    notes: ['No kinship between Judge Sidney M. Ward and Robert R. Ward’s family has been proven.', "William R. Ward’s marriage on Oct. 1, 1876, is indexed under Emma Snyder (Vol. 3B, p. 300); the family history calls his wife Imogene Snyder."],
    sources: ['wardSmith', 'wardObits', 'aiken1918', 'buildings', 'sidneyWard', 'r3MarK', 'r3Early', 'r3Tornado'],
  },
  {
    id: 'moore',
    shortName: 'Moore',
    name: 'Moore',
    subtitle: 'Separate Moore families of Benton',
    categories: ['square'],
    sides: ['North'],
    eras: ['founding', '1920s', 'later'],
    roots: [
      'A separate line runs from Joseph and Mary Moore, who came from Tennessee in 1834, to Carroll Moore. Carroll married Narcissa Layman in 1863; their son William E. Moore became a Benton merchant.',
      'Carroll Moore later married Dora Snyder (1873), daughter of Solomon Snyder, and Helen A. Hickman (1898), daughter of Dr. Z. Hickman. His children with Helen were Madge and Carroll.',
      'Archival family photographs also preserve Emsley Moore and Jane Barton Moore and their family.',
      "In the separate John B. Moore line, the marriage index records J. B. Moore and Mary Finney on July 4, 1869 (Vol. 3, p. 330).",
    ],
    square: ['Dr. John B. Moore II (1884–1965) opened Moore Hospital in 1920 on the sixth floor of the First National Bank Building, 204–205 Public Square, North Side.'],
    later: [
      'In 1926 Dr. Moore built a new hospital on North Main Street.',
      'Dorothy Brooks Moore married Dr. John Beverly Moore III.',
    ],
    notes: ['Carroll Moore’s line is kept separate from the family of Dr. John B. Moore.'],
    sources: ['carrollMoore', 'franklinHospital', 'dorothyMoore', 'mooreRecords', 'r3MarMoore'],
  },
  {
    id: 'browning',
    shortName: 'Browning',
    name: 'Browning',
    subtitle: 'Levi Browning and his sons J. L. and T. S.',
    categories: ['square'],
    sides: ['West'],
    eras: ['founding', '1920s', 'later'],
    roots: [
      'Levi Browning, born October 18, 1820, in Franklin County, was the son of John and Nancy (Kitchen) Browning. He built a sawmill in 1853.',
      'On Oct. 26, 1856, he married his second wife, Tabitha Layman (Franklin County marriage index, Vol. 3, p. 39). Their children included Thomas S. (T. S.) Browning, John L. (J. L.) Browning, and Nancy Eugenia Browning.',
    ],
    square: [
      'The 1921 directory places the Browning Building at 601–606 W. Public Square, where T. S. Browning (wife Juliette E.) ran dry goods at 606 W.',
      'J. L. Browning and his wife Emma: the 1921 directory prints his Browning Book Store address as “604 N Public Square.” A June 1925 newspaper item places the bookstore in the Browning Building on the west side.',
      "J. L. Browning was among the city council members named when the council canvassed Benton’s Apr. 16, 1915 vote adopting commission government, 343 to 174.",
    ],
    later: ['J. L. Browning died December 27, 1940.'],
    sources: ['leviBrowning', 'leviBrowning2', 'dir108', 'r3MarL', 'r3Municipal'],
  },
  {
    id: 'campbell',
    shortName: 'Campbell',
    name: 'Campbell',
    subtitle: 'The Campbell family and Campbell’s Furniture',
    categories: ['square'],
    sides: ['East'],
    eras: ['founding', '1920s', 'later'],
    roots: ['W. E. Campbell was born September 10, 1876, the son of S. F. and Mary (Taylor) Campbell.'],
    square: [
      'The 1921 directory lists W. E. Campbell at 1101 Public Square, East Side, in the block the Odd Fellows built about 1886.',
      'He married Eugenie Lewis of Marion on July 15, 1900. Their children were Eugenia (born February 12, 1902), Maurice (born July 14, 1903), and Mary Howell (born August 6, 1912; died at six months).',
    ],
    later: ['Donald Rex Browning (1930–2023), son of Barney C. and Maude (Kearney) Browning, married Nancy Campbell on December 25, 1955, and operated Campbell’s Furniture.'],
    notes: ['A family connection between Donald Rex Browning and J. L. Browning has not been established.'],
    sources: ['warHistory', 'aiken1918', 'donaldBrowning'],
  },
  {
    id: 'jackson',
    shortName: 'Jackson',
    name: 'Jackson',
    subtitle: 'The Jackson saddlery and its Webster and Layman ties',
    categories: ['square'],
    sides: ['South'],
    eras: ['founding', '1920s'],
    roots: [
      'Charles A. Jackson married Daisy Webster, daughter of Benton druggist Byron Webster, on Jan. 5, 1893 (Vol. 1, p. 224, and Vol. E, p. 210). Daisy died in 1894.',
      'On Sept. 29, 1901, he married Carrie Layman, daughter of Thomas and Elizabeth (Lemen) Layman (Vol. 2, p. 124).',
    ],
    square: [
      'The September 1925 Sanborn map names A. D. Jackson Saddlery Co. across 802–806 Public Square, South Side. The 1921 directory lists C. A. Jackson as its manager at 807 S.',
      'Carrie’s brother, lawyer Thomas J. Layman Jr., was with Layman & Johnson at 804½ S. in 1921.',
    ],
    later: ['Charles and Carrie Jackson’s children were Elizabeth and Charles A. Jr.'],
    sources: ['jackson', 'layman', 'aiken1918', 'dir130', 'r3Early', 'r3MarL'],
  },
  {
    id: 'walker',
    shortName: 'Walker',
    name: 'Walker',
    subtitle: 'J. V. Walker and Sons',
    categories: ['square'],
    sides: ['South'],
    eras: ['founding', '1920s', 'later'],
    roots: ['J. Vince Walker, born in Williamson County in 1858, married Nellie Spiller on December 23, 1883.'],
    square: [
      'The 1921 directory lists J. V. Walker & Sons at 904 S. Public Square.',
      'The 1925 Scarab places J. V. Walker & Sons on the South Side of the Square.',
    ],
    later: [
      'James Carl Walker (1926–2009), son of Joe V. and Jane (Mitchell) Walker, owned the Herrin store.',
      'The chain closed its remaining stores, including the Benton store, in January 1979.',
    ],
    sources: ['walker', 'jamesWalker'],
  },
  {
    id: 'runnels',
    shortName: 'Runnels',
    name: 'Runnels / Young',
    subtitle: 'Circuit Clerk Mary Y. Runnels',
    categories: ['civic'],
    sides: ['Courthouse'],
    eras: ['founding', '1920s'],
    roots: [
      'George Young came from Tennessee to Franklin County in the 1870s and settled near Ewing; he died January 2, 1926.',
      'Mary Y. Runnels was born in 1880, the daughter of George Young and Martha Seargeant. She taught school and then served as a deputy clerk.',
    ],
    square: [
      'Elected Circuit Clerk as a Democrat in 1924, she served as Circuit Clerk and Recorder in the Franklin County Courthouse in 1925.',
      'She married William E. Runnels on December 23, 1906. He died in the influenza epidemic on December 3, 1918.',
    ],
    later: ['Their five children were Robert E. (born 1907), Margaret (1909), Doris (1910), George (1912), and Evelyn (1914).'],
    sources: ['runnels'],
  },
  {
    id: 'miller',
    shortName: 'Miller',
    name: 'Miller',
    subtitle: 'Circuit Judge Charles H. Miller',
    categories: ['civic'],
    sides: ['Courthouse'],
    eras: ['founding', '1920s'],
    roots: ['Charles H. Miller was born August 6, 1884, in Cobden, Illinois. He attended McKendree College (1906) and Harvard Law School and came to Benton in 1909.'],
    square: [
      'He was a partner of W. F. Spiller from 1910 to 1915, was elected circuit judge in 1915, and was reelected in 1921.',
      'In 1915 he married Lillian R. Snyder, daughter of Solomon O. Snyder.',
      "The 1923–1924 Illinois Blue Book (p. 609) lists Charles H. Miller of Benton among the Second Circuit judges.",
    ],
    later: ['Their children were Mary Virginia and Joan, as recorded in 1927.'],
    sources: ['miller', 'r3Miller'],
  },
  {
    id: 'bagley',
    shortName: 'Bagley',
    name: 'Bagley',
    subtitle: 'County Clerk Fred Bagley',
    categories: ['civic'],
    sides: ['Courthouse'],
    eras: ['founding', '1920s'],
    roots: ['Fred Bagley was born July 15, 1886, in Lola, Kentucky, the son of James Bagley and Jeffie Bridges.'],
    square: [
      'Elected County Clerk in 1918, he served in the Franklin County Courthouse in 1925.',
      'He married Fannie Hunter on January 16, 1914.',
    ],
    later: ['Their children were Fred Jr. (born August 1, 1918) and Marian F. (born September 9, 1920).'],
    sources: ['bagley'],
  },
  {
    id: 'lampley',
    shortName: 'Lampley',
    name: 'Lampley',
    subtitle: 'Mayor George N. Lampley and Mae Lampley',
    categories: ['square', 'civic'],
    sides: ['East'],
    eras: ['1920s'],
    roots: ['The 1921 Benton city directory lists George N. Lampley and his wife Mae at their home, 104 E. Washington.'],
    square: [
      'In 1921, G. N. Lampley (Mae) had a dry-cleaning business at 1107½ E. Public Square. The Lampley Dry Cleaning Co. plant was at 117 E. Smith.',
      'George N. Lampley was Mayor of Benton in 1925–1926, according to the Illinois Blue Book.',
    ],
    later: ['No later generation of this family is recorded in the verified sources.'],
    notes: ['The directory records the dry-cleaning address for 1921 only.'],
    sources: ['dir134'],
  },
  {
    id: 'cavalli',
    shortName: 'Cavalli',
    name: 'Cavalli',
    subtitle: 'August and Netta Cavalli',
    categories: ['civic'],
    sides: ['Off the Square'],
    eras: ['1920s', 'later'],
    roots: ['August and Netta Cavalli kept a grocery off the Square on S. Wilson Street.'],
    square: ['No 1925 Square storefront is recorded for this family; their grocery was on S. Wilson Street.'],
    later: ['Their son, Col. George August Cavalli, was a 32-year Air Force veteran. He died June 6, 2007, in Redding, California, aged 82.'],
    sources: ['cavalli'],
  },
  {
    id: 'malkovich',
    shortName: 'Malkovich',
    name: 'Malkovich',
    subtitle: 'The Choisser and Malkovich newspaper family',
    categories: ['civic'],
    sides: ['Off the Square'],
    eras: ['1920s', 'later'],
    roots: ['Joe Anne Choisser (1928–2009) was the daughter of Steve and Edna (Johnson) Choisser.'],
    square: ['This is a post-1925 newspaper family; no 1925 Square location is established.'],
    later: [
      'Joe Anne married Daniel Malkovich on December 30, 1950. She worked for the Benton Evening News, which her family owned until 1986.',
      'Their son Daniel Ewing Malkovich (1951–2011) was the newspaper’s publisher.',
    ],
    sources: ['joeAnneMalkovich', 'danielMalkovich'],
  },
  {
    id: 'ewing-aiken',
    shortName: 'Ewing & Aiken',
    name: 'Ewing & Aiken / Akin',
    subtitle: 'Landowners of the new county seat',
    categories: ['civic'],
    sides: ['Courthouse'],
    eras: ['founding'],
    roots: [
      'The 1918 county history says Walter S. Aiken and John Ewing owned the land chosen for the new county seat.',
      'Capt. John “Jack” Ewing helped start Benton, gave his name to Ewing Post Office, and died at Tampico, Mexico.',
      'Walter S. Akin married Elizabeth Ann Lampley in December 1832.',
      "On Aug. 29, 1838, John Ewing and Walter Akin were each recorded buying two partial tracts of 43.18 acres in Section 18, Township 6S, Range 3E, at $1.25 per acre (Vol. 110, p. 125). Both are indexed for the same descriptions; the index does not explicitly say whether it was a shared purchase.",
    ],
    square: ['The Franklin County Courthouse and the Public Square stand on the county-seat site.'],
    later: ['A separately documented Aiken line: James Aiken came from South Carolina in 1816 and married Jane McLean → Robert M. Aiken (born 1822) → Hiram M. Aiken.'],
    notes: [
      'Another reminiscence names W. S. Akin and Elijah T. Webb as the townsite donors.',
      'Hiram M. Aiken’s biography does not establish that he descended from Walter S. Aiken.',
      "Walter S. Akin’s marriage to Elizabeth Ann Lampley is indexed on Dec. 13, 1832 (Vol. 1, p. 75); a second entry gives Dec. 2, 1832, without a book reference. The 1838 land-sale entries do not themselves record the donation of the county-seat land.",
    ],
    sources: ['aiken1918', 'aiken1918Military', 'earlyMarriages', 'hiramAiken', 'r3LandA', 'r3LandE', 'r3Early'],
  },
  {
    id: 'cantrell',
    shortName: 'Cantrell',
    name: 'Cantrell',
    subtitle: 'Early merchants and the Benton Standard',
    categories: ['civic'],
    sides: ['Off the Square'],
    eras: ['founding'],
    roots: [
      'Richard and Constance (Bethel) Cantrell came from Tennessee to Cave Township in 1817.',
      'Their son Tilmon B. Cantrell (born July 5, 1815, in Wilson County, Tennessee) came to Benton in 1841 as a merchant and founded the Benton Standard in 1849.',
    ],
    square: ['No specific 1925 Square storefront or office is established for this line.'],
    later: [
      'Tilmon’s son William Scott Cantrell (born February 6, 1851, in Benton; mother Euphemia D. Newman) became a lawyer.',
      'Tilmon’s daughter Mary C. married in December 1876.',
    ],
    sources: ['goodspeed', 'cantrell', 'aiken1918'],
  },
  {
    "id": "seeber",
    "shortName": "Seeber",
    "name": "Seeber",
    "subtitle": "Law offices and a South Side dry-goods store",
    "categories": [
      "square",
      "civic"
    ],
    "sides": [
      "North",
      "South",
      "Courthouse"
    ],
    "eras": [
      "founding",
      "1920s"
    ],
    "roots": [
      "William D. Seeber and Florence I. Pope, the parents of W. P. Seeber, married on Sept. 16, 1869 (Vol. 3, p. 344).",
      "William Peyton Seeber married Elfie May Harrison on May 22, 1899 (Vol. 2, p. 83).",
      "Their son Dayton Harrison Seeber died on Feb. 27, 1902, in Benton, aged 1 year, 9 months, and 27 days."
    ],
    "square": [
      "Attorney W. P. Seeber had Suite 203 in the First National Bank Building in 1925. William D. Seeber was Master in Chancery in 1925–1926.",
      "The 1921 directory lists C. E. Seeber’s dry goods at 906 S. Public Square; Seebers Stores was listed at 906 in 1928."
    ],
    "later": [
      "The official Illinois death record for William Peyton Seeber gives his death as Feb. 14, 1926, in Chicago, Cook County (certificate 6004251, 1926). This is the likely match for attorney W. P. Seeber."
    ],
    "sources": [
      "r3Early",
      "r3MarH",
      "r3PreDeath",
      "r3Death",
      "r3Dir155",
      "r3Corp1928",
      "r3Seeber1925",
      "blueBook"
    ]
  }
];
