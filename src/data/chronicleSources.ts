/**
 * Archival source directory for the Living Benton Chronicle.
 *
 * Maps every citation string used by benton-chronicle.json to the underlying primary
 * sources, and attaches an external link ONLY where a verified URL already exists in the
 * project research files (or was confirmed live). Physical / offline records are listed
 * as plain citations with no link.
 */
import chronicleData from './benton-chronicle.json';

const ENTRIES = (chronicleData as { entries: { id: string; source: string }[] }).entries;

export type SourceCategory =
  | 'Books & County Histories'
  | 'Newspapers & Periodicals'
  | 'Sanborn Maps & Official State Records'
  | 'Postcards, Yearbooks & Photographs'
  | 'Oral Histories, Cemetery & Court Records';

export const SOURCE_CATEGORIES: SourceCategory[] = [
  'Books & County Histories',
  'Newspapers & Periodicals',
  'Sanborn Maps & Official State Records',
  'Postcards, Yearbooks & Photographs',
  'Oral Histories, Cemetery & Court Records',
];

export interface SourceLink {
  label: string;
  url: string;
}

export interface ChronicleSource {
  id: string;
  category: SourceCategory;
  citation: string;
  /** Verified external links (empty for physical / offline records). */
  links: SourceLink[];
  /** Short note, e.g. where an offline record is held. */
  note?: string;
  /** Citation fragments in benton-chronicle.json that refer to this source. */
  patterns: RegExp[];
}

export const CHRONICLE_SOURCES: ChronicleSource[] = [
  // ---- Books & County Histories ----
  {
    id: 'goodspeed-1887',
    category: 'Books & County Histories',
    citation: 'History of Gallatin, Saline, Hamilton, Franklin and Williamson Counties, Illinois (Goodspeed, 1887)',
    links: [{ label: 'Goodspeed 1887 (Internet Archive)', url: 'https://archive.org/details/historyofgallati00chic' }],
    patterns: [/Goodspeed \(1887\)/],
  },
  {
    id: 'smith-1912',
    category: 'Books & County Histories',
    citation: 'George W. Smith, A History of Southern Illinois (1912), biographical volumes',
    links: [
      { label: 'Internet Archive, Vol. II', url: 'https://archive.org/details/historyofsouther02smit' },
      { label: 'Internet Archive, Vol. III', url: 'https://archive.org/details/historyofsouther03smit' },
    ],
    patterns: [/Smith \(1912\)/],
  },
  {
    id: 'aiken-1918',
    category: 'Books & County Histories',
    citation: 'H. M. Aiken, Franklin County History (1918)',
    links: [{ label: 'Aiken 1918 (Internet Archive)', url: 'https://archive.org/details/franklincountyhi00aike' }],
    patterns: [/Aiken \(1918\)/, /Franklin County History \(Aiken, 1918\)/],
  },
  {
    id: 'war-history-1920',
    category: 'Books & County Histories',
    citation: 'Baird & Frier, Franklin County, Illinois, War History, 1832–1919 (1920)',
    links: [{ label: 'War History 1920 (Internet Archive)', url: 'https://archive.org/details/franklincountyil00bair' }],
    patterns: [/Franklin County War History \(1920\)/],
  },
  {
    id: 'deadliest-twister',
    category: 'Books & County Histories',
    citation: 'Geoff Partlow, America’s Deadliest Twister: The Tri-State Tornado of 1925 (Southern Illinois University Press, 2014)',
    links: [],
    note: 'Printed book; no verified online copy linked.',
    patterns: [/America’s Deadliest Twister/],
  },

  {
    id: 'smith-illinois-1927',
    category: 'Books & County Histories',
    citation: 'George Washington Smith, History of Illinois and Her People, Vol. 6 (1927), p. 175 — biography of Circuit Clerk Mary Y. Runnels',
    links: [{ label: 'p. 175 (Internet Archive)', url: 'https://archive.org/details/historyofillinoi06smit/page/175/mode/1up' }],
    patterns: [/History of Illinois and Her People, Vol\. 6 \(1927\), p\. 175/],
  },

  // ---- Newspapers & Periodicals ----
  {
    id: 'benton-evening-news-1925',
    category: 'Newspapers & Periodicals',
    citation: 'Benton Evening News, 1925 issues (January–June 1925 month bundles)',
    links: [
      { label: 'March 1925', url: 'https://archive.org/details/benton-evening-news-march-1925' },
      { label: 'April 1925', url: 'https://archive.org/details/benton-evening-news-april-1925' },
      { label: 'June 1925', url: 'https://archive.org/details/benton-evening-news-june-1925' },
      { label: 'Jan. 1925, Christy’s removal sale & I. Bass item', url: 'https://archive.org/details/benton-evening-news-january-1925/page/n28/mode/1up' },
      { label: 'Jan. 23, 1925, Geo. L. Hale auction ad', url: 'https://archive.org/download/benton-evening-news-january-1925/page/n110.jpg' },
      { label: 'Feb. 19, 1925, p. 1, George Hale jewelry store', url: 'https://archive.org/download/benton-evening-news-february-1925/page/n70.jpg' },
      { label: 'Mar. 28, 1925, p. 2, American Cafe', url: 'https://archive.org/download/benton-evening-news-march-1925/page/n153.jpg' },
      { label: 'May 5, 1925, p. 4, Hale jewel shop to move', url: 'https://archive.org/download/benton-evening-news-may-1925/page/n27.jpg' },
      { label: 'June 26, 1925, p. 3, Lu Rose Toggery', url: 'https://archive.org/details/benton-evening-news-june-1925/page/n143/mode/1up' },
    ],
    patterns: [/Benton Evening News/],
  },
  {
    id: 'murphysboro-daily-independent',
    category: 'Newspapers & Periodicals',
    citation: 'Murphysboro Daily Independent, 1924–1925',
    links: [
      { label: 'Dec. 27, 1924, p. 1', url: 'https://newspaperarchive.com/murphysboro-daily-independent-dec-27-1924-p-1/' },
      { label: 'Mar. 6, 1925, p. 9', url: 'https://newspaperarchive.com/murphysboro-daily-independent-mar-06-1925-p-9/' },
      { label: 'June 19, 1925, p. 1', url: 'https://newspaperarchive.com/murphysboro-daily-independent-jun-19-1925-p-1/' },
    ],
    patterns: [/Murphysboro Daily Independent/],
  },
  {
    id: 'quincy-daily-herald',
    category: 'Newspapers & Periodicals',
    citation: 'Quincy Daily Herald, December 26, 1924',
    links: [{ label: 'Dec. 26, 1924, p. 1', url: 'https://newspaperarchive.com/quincy-daily-herald-dec-26-1924-p-1/' }],
    patterns: [/Quincy Daily Herald/],
  },
  {
    id: 'carbondale-free-press',
    category: 'Newspapers & Periodicals',
    citation: 'Carbondale Free Press, March 21, 1925',
    links: [{ label: 'Mar. 21, 1925, p. 1', url: 'https://newspaperarchive.com/carbondale-free-press-mar-21-1925-p-1/' }],
    patterns: [/Carbondale Free Press/],
  },
  {
    id: 'christopher-progress',
    category: 'Newspapers & Periodicals',
    citation: 'Christopher Progress, January 1, 1942',
    links: [{ label: 'Jan. 1, 1942, p. 1', url: 'https://newspaperarchive.com/christopher-progress-jan-01-1942-p-1/' }],
    patterns: [/Christopher Progress/],
  },
  {
    id: 'southern-illinoisan',
    category: 'Newspapers & Periodicals',
    citation: 'Southern Illinoisan, later obituaries and retrospectives (1966, 1977)',
    links: [{ label: 'Feb. 13, 1977, p. 28', url: 'https://newspaperarchive.com/southern-illinoisan-feb-13-1977-p-28/' }],
    patterns: [/Southern Illinoisan/],
  },

  {
    id: 'chicago-daily-news-almanac-1926',
    category: 'Newspapers & Periodicals',
    citation: 'Chicago Daily News Almanac and Year-Book for 1926, “Illinois County Officers,” pp. 825–826',
    links: [
      { label: 'p. 825 (Internet Archive)', url: 'https://archive.org/details/chicagodailynews0000jame/page/825/mode/1up' },
      { label: 'p. 826 (Internet Archive)', url: 'https://archive.org/details/chicagodailynews0000jame/page/826/mode/1up' },
    ],
    patterns: [/Chicago Daily News Almanac/],
  },

  // ---- Sanborn Maps & Official State Records ----
  {
    id: 'sanborn-1925',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Sanborn Fire Insurance Map of Benton, Illinois, September 1925 (Illinois Digital Archives)',
    links: [{ label: 'Illinois Digital Archives', url: 'https://digital.library.illinois.edu/items/9875a8d0-159c-0139-75b2-02d0d7bfd6e4-3' }],
    patterns: [/September 1925 Sanborn/],
  },
  {
    id: 'sanborn-1910',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Sanborn Fire Insurance Map of Benton, Illinois, June 1910 (Illinois Digital Archives)',
    links: [{ label: 'Illinois Digital Archives', url: 'https://digital.library.illinois.edu/items/bf7062a0-c451-0133-1d17-0050569601ca-c' }],
    patterns: [/June 1910 Sanborn/, /June 1910/],
  },
  {
    id: 'blue-book-1925',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Illinois Blue Book, 1925–1926 (Illinois Secretary of State), pp. 583, 607 & 676',
    links: [
      { label: 'HathiTrust catalog', url: 'https://catalog.hathitrust.org/Record/000051485' },
      { label: 'p. 583, Franklin County officers', url: 'https://www.idaillinois.org/digital/collection/bb/id/6138/' },
      { label: 'p. 607, Benton city officers', url: 'https://www.idaillinois.org/digital/collection/bb/id/6163/' },
      { label: 'p. 676, Second Circuit judges', url: 'https://www.idaillinois.org/digital/collection/bb/id/6236/' },
    ],
    patterns: [/1925–1926 Illinois Blue Book/],
  },
  {
    id: 'blue-book-1923',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Illinois Blue Book, 1923–1924, p. 535 (Illinois Digital Archives)',
    links: [{ label: 'Illinois Digital Archives', url: 'http://www.idaillinois.org/digital/collection/bb/id/29293/' }],
    patterns: [/Illinois Blue Book, 1923–1924/],
  },
  {
    id: 'coal-report-1925',
    category: 'Sanborn Maps & Official State Records',
    citation: '44th Annual Coal Report of Illinois, fiscal year ending June 30, 1925',
    links: [{ label: 'Internet Archive (full text)', url: 'https://archive.org/stream/annualcoalreport4419illi/annualcoalreport4419illi_djvu.txt' }],
    patterns: [/Annual Coal Report of Illinois/],
  },
  {
    id: 'wpa-inventory-1941',
    category: 'Sanborn Maps & Official State Records',
    citation: '1941 WPA Inventory of the County Archives of Illinois, No. 28: Franklin County (courthouse plans, pp. 78–90)',
    links: [],
    note: 'Consulted from the project’s scanned copy of the WPA inventory.',
    patterns: [/WPA Inventory of the County Archives/],
  },
  {
    id: 'us-census',
    category: 'Sanborn Maps & Official State Records',
    citation: '1930 U.S. Census (T626) and 1940 U.S. Census, Benton, Franklin County',
    links: [{ label: 'WikiTree (Malkovich-4)', url: 'https://www.wikitree.com/wiki/Malkovich-4' }],
    patterns: [/U\.S\. Census/],
  },
  {
    id: 'bureau-education-1920',
    category: 'Sanborn Maps & Official State Records',
    citation: 'U.S. Bureau of Education Bulletin, 1920, No. 33',
    links: [],
    patterns: [/U\.S\. Bureau of Education Bulletin/],
  },
  {
    id: 'political-graveyard',
    category: 'Sanborn Maps & Official State Records',
    citation: 'The Political Graveyard, Benton, Illinois officeholders index',
    links: [{ label: 'Political Graveyard', url: 'https://politicalgraveyard.com/geo/IL/ofc/benton.html' }],
    patterns: [/Political Graveyard/],
  },
  {
    id: 'square-building-records',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Benton Public Square building, courthouse, and neighbor records (project research compiled from the September 1925 Sanborn map, 1916–1927 Benton yearbook/Scarab ads, and 1925 Benton Evening News items)',
    links: [],
    note: 'Project research records; the underlying Sanborn map, Scarab yearbooks, and Benton Evening News are linked in this directory.',
    patterns: [/Benton Public Square (building record|courthouse record|neighbor records)/],
  },

  {
    id: 'directory-1921-benton',
    category: 'Sanborn Maps & Official State Records',
    citation: 'W. H. Hoffmann’s City Directory of Benton, Illinois, 1921 (AHGP page scans) — 1921 addresses, not 1925',
    links: [
      { label: '1921 directory index', url: 'https://ahgp.org/il/franklin/bcd1921.html' },
      { label: 'p. 106, Benton State Bank', url: 'https://ahgp.org/il/franklin/bcd1921-106.JPG' },
      { label: 'p. 108, J. L. Browning', url: 'https://ahgp.org/il/franklin/bcd1921-108.JPG' },
      { label: 'p. 110, W. E. Campbell', url: 'https://ahgp.org/il/franklin/bcd1921-110.JPG' },
      { label: 'p. 119, First National Bank', url: 'https://ahgp.org/il/franklin/bcd1921-119.JPG' },
      { label: 'p. 128, Hudson Hotel', url: 'https://ahgp.org/il/franklin/bcd1921-128.JPG' },
    ],
    patterns: [/City Directory of Benton, Illinois, 1921/],
  },
  {
    id: 'corporations-1920',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Illinois Secretary of State, Certified List of Domestic and Foreign Corporations, 1920 — 1920 addresses, not 1925',
    links: [
      { label: 'p. 147, Center Dry Goods', url: 'https://archive.org/details/certifiedlistdo00unkngoog/page/147/mode/1up' },
      { label: 'p. 344, Franklin County Fair & Mining Co.', url: 'https://archive.org/details/certifiedlistdo00unkngoog/page/344/mode/1up' },
    ],
    patterns: [/Certified List of Domestic and Foreign Corporations, 1920/],
  },
  {
    id: 'corporations-1928',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Illinois Secretary of State, Certified List of Domestic and Foreign Corporations, 1928 — 1928 addresses, not 1925',
    links: [
      { label: 'p. 155 (page image)', url: 'https://archive.org/download/certifiedlistofd1928unse/page/n158.jpg' },
      { label: 'p. 564, Franklin County Title Co.', url: 'https://archive.org/details/certifiedlistofd1928unse/page/564/mode/1up' },
      { label: 'p. 1347, Seebers Stores', url: 'https://archive.org/details/certifiedlistofd1928unse/page/1347/mode/1up' },
      { label: 'p. 1426, Stegemeyer-Woolard Drug Co.', url: 'https://archive.org/details/certifiedlistofd1928unse/page/1426/mode/1up' },
    ],
    patterns: [/Certified List of Domestic and Foreign Corporations, 1928/],
  },
  {
    id: 'polks-dental-1925',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Polk’s Dental Register and Directory of the United States and Canada, 1925, p. 246',
    links: [{ label: 'p. 246 (Internet Archive)', url: 'https://archive.org/details/polksdentalregis00polk/page/246/mode/1up' }],
    patterns: [/Polk’s Dental Register/],
  },
  {
    id: 'rand-mcnally-attorneys-1924',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Rand McNally Bankers Directory, January 1924, List of Bonded Attorneys, p. 1910',
    links: [{ label: 'FRASER, January 1924 attorneys list', url: 'https://fraser.stlouisfed.org/title/rand-mcnally-bankers-directory-105/january-1924-598585/content/fulltext/rmbd_192401_11_randmcnallylistofbondedattorneys' }],
    patterns: [/Rand McNally Bankers Directory, January 1924/],
  },
  {
    id: 'film-year-book',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Film Daily Film Year Book, 1925 (p. 536) and 1926 (p. 503) — Benton theatre listings',
    links: [
      { label: '1926, p. 503 (Internet Archive)', url: 'https://archive.org/details/filmdailyyearboo00wids_0/page/503/mode/1up' },
      { label: '1925, p. 536 (Internet Archive)', url: 'https://archive.org/details/filmdailyyearboo00wids/page/536/mode/1up' },
    ],
    patterns: [/Film Daily Film Year Book/],
  },
  {
    id: 'sanborn-1894',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Sanborn Fire Insurance Map of Benton, Illinois, April 1894 (Library of Congress)',
    links: [{ label: 'Library of Congress', url: 'https://www.loc.gov/item/sanborn01733_001/' }],
    patterns: [/April 1894/],
  },
  {
    id: 'sanborn-1900',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Sanborn Fire Insurance Map of Benton, Illinois, July 1900 (Library of Congress)',
    links: [{ label: 'Library of Congress', url: 'https://www.loc.gov/item/sanborn01733_002/' }],
    patterns: [/July 1900/],
  },
  {
    id: 'sanborn-1915',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Sanborn Fire Insurance Map of Benton, Illinois, November 1915 (Library of Congress)',
    links: [{ label: 'Library of Congress', url: 'https://www.loc.gov/item/sanborn01733_004/' }],
    patterns: [/November 1915/],
  },

  // ---- Postcards, Yearbooks & Photographs ----
  {
    id: 'vcu-stubbins-postcards',
    category: 'Postcards, Yearbooks & Photographs',
    citation: 'VCU Libraries Scholars Compass, James F. Stubbins County and Municipal Building Postcard Collection, stu/947 & stu/948',
    links: [
      { label: 'stu/947', url: 'https://scholarscompass.vcu.edu/stu/947' },
      { label: 'stu/948', url: 'https://scholarscompass.vcu.edu/stu/948' },
    ],
    patterns: [/stu\/947/],
  },
  {
    id: 'scarab-yearbooks',
    category: 'Postcards, Yearbooks & Photographs',
    citation: 'Benton Township High School yearbooks (Scarab), 1916–1927',
    links: [
      { label: '1925 Scarab (Internet Archive)', url: 'https://archive.org/details/1925-bchs-yearbook' },
      { label: '1926 Scarab (Internet Archive)', url: 'https://archive.org/details/1926-bchs-yearbook' },
    ],
    patterns: [/Scarab/],
  },
  {
    id: 'lincoln-school-photo',
    category: 'Postcards, Yearbooks & Photographs',
    citation: 'Lincoln School photograph caption by Susan Carlisle Branam, via Genealogy Trails',
    links: [{ label: 'Genealogy Trails', url: 'https://genealogytrails.com/ill/franklin/lincoln_school.html' }],
    patterns: [/Lincoln School photograph/],
  },

  {
    id: 'isgs-ilhap-1938-aerial',
    category: 'Postcards, Yearbooks & Photographs',
    citation: 'July 6, 1938 ISGS Illinois Historical Aerial Photographs (ILHAP), frame BGM-1-99, 750 dpi — 1938 aerial reference, not 1925',
    links: [],
    note: 'Aerial survey frame consulted as north-up crops (Public Square and wide downtown views); no verified public download URL is linked. Used only for roof footprints, alleys, and street corridors.',
    patterns: [/BGM-1-99/],
  },

  // ---- Oral Histories, Cemetery & Court Records ----
  {
    id: 'bastas-oral-history',
    category: 'Oral Histories, Cemetery & Court Records',
    citation: 'Abraham Lincoln Presidential Library oral history, Bob Bastas, VRK-A-L-2009-071',
    links: [
      { label: 'Interview transcript (PDF)', url: 'https://presidentlincoln.illinois.gov/Resources/e7ef2b96-fb3e-41cc-b3d6-d53b67397609/Bastas_Bob_4FNL.pdf' },
    ],
    patterns: [/oral history, Bob Bastas/],
  },
  {
    id: 'genealogy-trails-obituaries',
    category: 'Oral Histories, Cemetery & Court Records',
    citation: 'Genealogy Trails, Franklin County obituaries (including Grandma Deem’s Hamilton County obituaries, 1917–1925)',
    links: [
      { label: 'Obituaries: H', url: 'https://genealogytrails.com/ill/franklin/obituaries_h.html' },
      { label: 'Obituaries: M', url: 'https://genealogytrails.com/ill/franklin/obituaries_m.html' },
      { label: 'Obituaries: P', url: 'https://genealogytrails.com/ill/franklin/obituaries_p.html' },
      { label: 'Obituaries: W', url: 'https://genealogytrails.com/ill/franklin/obituaries_w.html' },
    ],
    patterns: [/Genealogy Trails/],
  },
  {
    id: 'court-cases',
    category: 'Oral Histories, Cemetery & Court Records',
    citation: 'Illinois court opinions: Duppe v. Duncan, 277 Ill. App. 41 (1934); Robinson v. Bailey, 361 Ill. 458 (1935)',
    links: [
      { label: 'Duppe v. Duncan (Caselaw Access Project)', url: 'https://static.case.law/ill-app/277/case-pdfs/0041-01.pdf' },
      { label: 'Robinson v. Bailey (Justia)', url: 'https://law.justia.com/cases/illinois/supreme-court/1935/361-ill-458.html' },
      { label: 'The People v. Ohle (Justia)', url: 'https://law.justia.com/cases/illinois/supreme-court/1931/345-ill-405.html' },
    ],
    patterns: [/Duppe v\. Duncan/, /Robinson v\. Bailey/, /People v\. Ohle/],
  },
  {
    id: 'american-legion-post-280',
    category: 'Oral Histories, Cemetery & Court Records',
    citation: 'American Legion Post 280 Centennial history',
    links: [{ label: 'Legion Centennial', url: 'https://centennial.legion.org/illinois/post280' }],
    patterns: [/American Legion Post 280/],
  },
  {
    id: 'native-daughters',
    category: 'Oral Histories, Cemetery & Court Records',
    citation: 'Native Daughters of Illinois membership records, 1928–1929',
    links: [{ label: 'Genealogy Trails', url: 'https://genealogytrails.com/ill/nativedaughtersmembership.html' }],
    patterns: [/Native Daughters of Illinois/],
  },
  {
    id: 'library-records-1924',
    category: 'Oral Histories, Cemetery & Court Records',
    citation: 'Benton Public Library records and lease records, 1924',
    links: [],
    note: 'Local library records.',
    patterns: [/1924 library (lease )?records/],
  },
  {
    id: 'scd-rea-agency',
    category: 'Oral Histories, Cemetery & Court Records',
    citation: 'S. C. D. Rea & Sons agency history',
    links: [{ label: 'S. C. D. Rea & Sons', url: 'https://www.scdreaandsons.com/' }],
    patterns: [/S\. C\. D\. Rea & Sons agency history/],
  },
  {
    id: 'il-death-certificate-327-browning',
    category: 'Oral Histories, Cemetery & Court Records',
    citation: 'Illinois Death Certificate No. 327: John Levi Browning, died December 27, 1940, Benton (Franklin County death-certificate index)',
    links: [{ label: 'Genealogy Trails, Franklin County death-certificate index (B)', url: 'http://genealogytrails.com/ill/franklin/b_death.htm' }],
    note: 'Confirmed from the death-certificate index line; certificate No. 327 itself was not pulled. Also listed in the ALPLM obituary index citing the Harrisburg Daily Register, December 28, 1940, p. 1.',
    patterns: [/Death Certificate No\. 327/],
  },
  {
    id: 'quillman-obituary',
    category: 'Oral Histories, Cemetery & Court Records',
    citation: 'Lucille (Rea) Quillman obituary',
    links: [],
    note: 'Family obituary record.',
    patterns: [/Quillman obituary/],
  },
  // ---- Family lineages and biographies ----
  {
    id: "smith-1927-miller",
    category: "Books & County Histories",
    citation: "George W. Smith, History of Illinois and Her People, Vol. 6 (1927), p. 227 — biography of Judge Charles H. Miller",
    links: [{ label: "p. 227 (Internet Archive)", url: "https://archive.org/details/historyofillinoi06smit/page/227/mode/1up" }],
    patterns: [/History of Illinois and Her People, Vol\. 6 \(1927\), p\. 227/],
  },
  {
    id: "smith-1927-bagley",
    category: "Books & County Histories",
    citation: "George W. Smith, History of Illinois and Her People, Vol. 6 (1927), p. 257 — biography of County Clerk Fred Bagley",
    links: [{ label: "p. 257 (Internet Archive)", url: "https://archive.org/details/historyofillinoi06smit/page/257/mode/1up" }],
    patterns: [/History of Illinois and Her People, Vol\. 6 \(1927\), p\. 257/],
  },
  {
    id: "sidney-ward-1968",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Sidney M. Ward memorial record (1920 War History and March 16, 1968 obituary), Find a Grave",
    links: [{ label: "Find a Grave", url: "https://www.findagrave.com/memorial/32229174/sidney_mckee-ward" }],
    patterns: [/Sidney M\. Ward memorial record \(1920 War History and March 16, 1968 obituary\)/],
  },
  {
    id: "directory-1921-p134",
    category: "Sanborn Maps & Official State Records",
    citation: "W. H. Hoffmann, Benton city directory (1921), p. 134 — G. N. Lampley (1921 address, not 1925)",
    links: [{ label: "1921 directory, p. 134", url: "https://ahgp.org/il/franklin/bcd1921-134.JPG" }],
    patterns: [/Hoffmann 1921 Benton directory, p\. 134/],
  },
  {
    id: "benton-buildings-history",
    category: "Books & County Histories",
    citation: "Benton buildings historical account, genealogytrails.com",
    links: [{ label: "Benton buildings", url: "https://genealogytrails.com/ill/franklin/history_bentonbuildings.html" }],
    patterns: [/Benton buildings historical account/],
  },
  {
    id: "hart-cantrell-history",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Hart Cantrell published firm history",
    links: [{ label: "Hart Cantrell", url: "https://www.hartcantrell.com/our-history" }],
    patterns: [/Hart Cantrell published firm history/],
  },
  {
    id: "smith-1912-robert-ward",
    category: "Books & County Histories",
    citation: "Robert R. Ward biographical sketch (1912), Illinois GenWeb",
    links: [{ label: "Illinois GenWeb", url: "https://franklin.illinoisgenweb.org/bios/WardRobertR.html" }],
    patterns: [/Robert R\. Ward biographical sketch \(1912\)/],
  },
  {
    id: "rea-family-obituaries",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Franklin County Rea family obituaries",
    links: [{ label: "Rea obituaries", url: "https://genealogytrails.com/ill/franklin/obituaries_r.html" }],
    patterns: [/Franklin County Rea family obituaries/],
  },
  {
    id: "levi-browning-bio",
    category: "Books & County Histories",
    citation: "Levi Browning biographical account, Illinois GenWeb",
    links: [{ label: "Illinois GenWeb", url: "https://franklin.illinoisgenweb.org/bios/BrowningLevi.html" }],
    patterns: [/Levi Browning biographical account/],
  },
  {
    id: "donald-browning-obituary",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Donald Rex Browning obituary",
    links: [{ label: "Legacy obituary", url: "https://www.legacy.com/us/obituaries/name/donald-browning-obituary?id=52273415" }],
    patterns: [/Donald Rex Browning obituary/],
  },
  {
    id: "smith-1912-jackson",
    category: "Books & County Histories",
    citation: "Charles A. Jackson biographical sketch (1912), Illinois GenWeb",
    links: [{ label: "Illinois GenWeb", url: "https://franklin.illinoisgenweb.org/bios/JacksonCharlesA.html" }],
    patterns: [/Charles A\. Jackson biographical sketch \(1912\)/],
  },
  {
    id: "carroll-moore-bio",
    category: "Books & County Histories",
    citation: "Carroll Moore biographical account, Illinois GenWeb",
    links: [{ label: "Illinois GenWeb", url: "https://franklin.illinoisgenweb.org/bios/MooreCarroll.html" }],
    patterns: [/Carroll Moore biographical account/],
  },
  {
    id: "franklin-hospital-history",
    category: "Books & County Histories",
    citation: "Franklin Hospital published history",
    links: [{ label: "Franklin Hospital", url: "https://www.franklinhospital.net/getpage.php?name=history" }],
    patterns: [/Franklin Hospital published history/],
  },
  {
    id: "dorothy-moore-obituary",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Dorothy Moore obituary",
    links: [{ label: "Legacy obituary", url: "https://www.legacy.com/us/obituaries/thesouthern/name/dorothy-moore-obituary?id=25323547" }],
    patterns: [/Dorothy Moore obituary/],
  },
  {
    id: "walker-sons-history",
    category: "Books & County Histories",
    citation: "J. V. Walker and Sons published history",
    links: [{ label: "MIHP", url: "https://mihp.org/2013/05/j-v-walker-and-sons/" }],
    patterns: [/J\. V\. Walker and Sons published history/],
  },
  {
    id: "george-cavalli-obituary",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "George August Cavalli obituary (2007)",
    links: [{ label: "Legacy obituary", url: "https://www.legacy.com/us/obituaries/redding/name/george-cavalli-obituary?id=13396274" }],
    patterns: [/George August Cavalli obituary \(2007\)/],
  },
  {
    id: "malkovich-newspaper-obituaries",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Choisser–Malkovich newspaper family obituaries, Pate Funeral Home",
    links: [{ label: "Joe Anne Malkovich", url: "https://www.patefh.com/obituaries/joe-malkovich" }, { label: "Daniel Malkovich", url: "https://www.patefh.com/obituaries/daniel-malkovich" }],
    patterns: [/Choisser–Malkovich newspaper family obituaries/],
  },
  {
    id: "william-scott-cantrell",
    category: "Books & County Histories",
    citation: "William Scott Cantrell biographical account, Illinois GenWeb",
    links: [{ label: "Illinois GenWeb", url: "https://franklin.illinoisgenweb.org/CantrellWilliamScott.html" }],
    patterns: [/William Scott Cantrell biographical account/],
  },
  // ---- Courthouse Records ----
  {
    id: "records-land-1838",
    category: "Sanborn Maps & Official State Records",
    citation: "Illinois State Archives early land records, Vol. 110, p. 125 (AHGP transcription) — 1838 Founding Land Purchases",
    links: [{"label": "AHGP land records — A", "url": "https://ahgp.org/il/franklin/land-a.html"}, {"label": "AHGP land records — E", "url": "https://ahgp.org/il/franklin/land-e.html"}, {"label": "AHGP land records — R", "url": "https://ahgp.org/il/franklin/land-r.html"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ 1838\\ Founding\\ Land\\ Purchases")],
  },
  {
    id: "records-land-1839-1840",
    category: "Sanborn Maps & Official State Records",
    citation: "Illinois State Archives early land records, Vol. 110, pp. 153–165 (AHGP transcription) — Later Land Purchases in Section 18",
    links: [{"label": "AHGP land records — A", "url": "https://ahgp.org/il/franklin/land-a.html"}, {"label": "AHGP land records — E", "url": "https://ahgp.org/il/franklin/land-e.html"}, {"label": "Genealogy Trails land sales — M–R", "url": "https://www.genealogytrails.com/ill/franklin/m-r_landsales.htm"}, {"label": "Genealogy Trails land sales — S–Z", "url": "https://www.genealogytrails.com/ill/franklin/s-z_landsales.htm"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ Later\\ Land\\ Purchases\\ in\\ Section\\ 18")],
  },
  {
    id: "records-municipal-1875-1915",
    category: "Sanborn Maps & Official State Records",
    citation: "Illinois State Archives, Files on the Incorporation and Organization of Municipalities, 1008-Benton, 38 pages — Benton Municipal Organization File",
    links: [{"label": "Illinois Digital Archives — Benton municipal file", "url": "https://www.idaillinois.org/digital/collection/p16614coll125/id/12789"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ Benton\\ Municipal\\ Organization\\ File")],
  },
  {
    id: "records-hart-century",
    category: "Sanborn Maps & Official State Records",
    citation: "Illinois Centennial Business Collection, Hart and Hart, two-page application by Richard O. Hart — Hart & Hart Century Business Application",
    links: [{"label": "Illinois Digital Archives — Hart and Hart", "url": "https://www.idaillinois.org/digital/collection/ilcenbus/id/1291"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ Hart\\ \\&\\ Hart\\ Century\\ Business\\ Application")],
  },
  {
    id: "records-newspapers-1927",
    category: "Newspapers & Periodicals",
    citation: "Illinois Blue Book, 1927–1928, p. 743 — Benton Newspapers in the 1927–1928 Illinois Blue Book",
    links: [{"label": "Illinois Digital Archives — Blue Book 1927–1928, p. 743", "url": "https://www.idaillinois.org/digital/collection/bb/id/23630/"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ Benton\\ Newspapers\\ in\\ the\\ 1927–1928\\ Illinois\\ Blue\\ Book")],
  },
  {
    id: "records-auto-1911",
    category: "Sanborn Maps & Official State Records",
    citation: "List of Automobile Licenses, July 1, 1910–January 1, 1911, p. 36 — 1911 Automobile Licenses",
    links: [{"label": "Illinois Digital Archives — automobile licenses", "url": "https://www.idaillinois.org/digital/collection/isl/id/48551"}, {"label": "Page 36", "url": "https://www.idaillinois.org/digital/collection/isl/id/48355"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ 1911\\ Automobile\\ Licenses")],
  },
  {
    id: "records-tornado-relief-1925",
    category: "Sanborn Maps & Official State Records",
    citation: "The Midwestern tornado: a report of the relief work in Missouri, Illinois and Indiana in 1925/26 (1927), pp. 7 and 27 — 1925 Tornado Relief Report",
    links: [{"label": "Illinois Digital Archives — tornado relief report", "url": "https://www.idaillinois.org/digital/collection/isl/id/14099"}, {"label": "Page 7", "url": "https://www.idaillinois.org/digital/collection/isl/id/14076"}, {"label": "Page 27", "url": "https://www.idaillinois.org/digital/collection/isl/id/14096"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ 1925\\ Tornado\\ Relief\\ Report")],
  },
  {
    id: "records-county-map-1937",
    category: "Sanborn Maps & Official State Records",
    citation: "Traffic Map, Franklin County, Illinois (1937) — 1937 Franklin County Traffic Map",
    links: [{"label": "Illinois Digital Archives — 1937 Franklin County traffic map", "url": "https://www.idaillinois.org/digital/collection/p16614coll98/id/48"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ 1937\\ Franklin\\ County\\ Traffic\\ Map")],
  },
  {
    id: "records-directory-1921",
    category: "Sanborn Maps & Official State Records",
    citation: "W. H. Hoffmann’s City Directory of Benton, Illinois, 1921, Vol. II (AHGP) — 1921 Benton City Directory — Public Square Roster",
    links: [{"label": "AHGP — 1921 Benton city directory", "url": "https://ahgp.org/il/franklin/bcd1921.html"}, {"label": "Title page", "url": "https://ahgp.org/il/franklin/bcd1921-v.2.jpg"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ 1921\\ Benton\\ City\\ Directory\\ —\\ Public\\ Square\\ Roster")],
  },
  {
    id: "records-irad-inventory",
    category: "Sanborn Maps & Official State Records",
    citation: "Illinois State Archives, Illinois Regional Archives Depository (IRAD), Southern Illinois University Carbondale, PDF pp. 107–111 — IRAD-SIUC Franklin County Records Inventory",
    links: [{"label": "Illinois State Archives — IRAD inventory (archived PDF)", "url": "https://web.archive.org/web/20260313060308/https://www.ilsos.gov/content/dam/departments/archives/IRAD/irad.pdf"}, {"label": "Illinois State Archives — Franklin County (archived)", "url": "https://web.archive.org/web/20251008173543/https://www.ilsos.gov/departments/archives/irad/franklin.html"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ IRAD\\-SIUC\\ Franklin\\ County\\ Records\\ Inventory")],
  },
  {
    id: "records-death-william-w-hart",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Official Illinois death certificate 0047142 (1968) — William W. Hart — Death Record",
    links: [{"label": "Illinois State Archives / IDPH — Death Certificates Database, 1916–1972", "url": "https://apps.ilsos.gov/isavital/idphdeathsrch.jsp"}, {"label": "Illinois Digital Archives — Hart and Hart", "url": "https://www.idaillinois.org/digital/collection/ilcenbus/id/1291"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ William\\ W\\.\\ Hart\\ —\\ Death\\ Record")],
  },
  {
    id: "records-marriage-browning",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Franklin County marriage index, Vol. 3, p. 39 (AHGP transcription) — Levi Browning and Tabitha Layman — Marriage",
    links: [{"label": "AHGP — Franklin County marriages, L", "url": "https://ahgp.org/il/franklin/fmg-l.html"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ Levi\\ Browning\\ and\\ Tabitha\\ Layman\\ —\\ Marriage")],
  },
  {
    id: "records-marriage-seeber",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Franklin County marriage index, Vol. 2, p. 83 (AHGP transcription) — William Peyton Seeber and Elfie May Harrison — Marriage",
    links: [{"label": "AHGP — Franklin County marriages, H", "url": "https://ahgp.org/il/franklin/fmg-h.html"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ William\\ Peyton\\ Seeber\\ and\\ Elfie\\ May\\ Harrison\\ —\\ Marriage")],
  },
  {
    id: "records-marriage-ward",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Franklin County marriage index, Vol. 2, p. 192 (AHGP transcription) — Robert Russell Ward and Terzie Isabel Kirkpatrick — Marriage",
    links: [{"label": "AHGP — Franklin County marriages, K", "url": "https://ahgp.org/il/franklin/fmg-k.html"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ Robert\\ Russell\\ Ward\\ and\\ Terzie\\ Isabel\\ Kirkpatrick\\ —\\ Marriage")],
  },
  {
    id: "records-death-seeber",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Official Illinois death certificate 6004251 (1926) — William Peyton Seeber — Death Record",
    links: [{"label": "Illinois State Archives / IDPH — Death Certificates Database, 1916–1972", "url": "https://apps.ilsos.gov/isavital/idphdeathsrch.jsp"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ William\\ Peyton\\ Seeber\\ —\\ Death\\ Record")],
  },
  {
    id: "records-death-dayton-seeber",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Franklin County death index, 1897–1912 (AHGP transcription) — Dayton Harrison Seeber — Death Record",
    links: [{"label": "AHGP — Franklin County deaths, 1897–1912", "url": "https://ahgp.org/il/franklin/FCI_Deaths_1897-1912.html"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ Dayton\\ Harrison\\ Seeber\\ —\\ Death\\ Record")],
  },
  {
    id: "records-other-family-marriages",
    category: "Oral Histories, Cemetery & Court Records",
    citation: "Franklin County marriage index (AHGP and Illinois GenWeb transcriptions) — Additional Franklin County Family Marriage Entries",
    links: [{"label": "AHGP — earliest Franklin County marriages", "url": "https://ahgp.org/il/franklin/EarliestFrCoMgs.html"}, {"label": "Illinois GenWeb — earliest Franklin County marriages", "url": "https://franklin.illinoisgenweb.org/marriages/EarliestFrCoMgs.html"}, {"label": "AHGP — marriages, M (brides)", "url": "https://ahgp.org/il/franklin/fmg-m.html"}, {"label": "AHGP — marriages, M (grooms)", "url": "https://ahgp.org/il/franklin/mmg-m.html"}, {"label": "AHGP — marriages, L", "url": "https://ahgp.org/il/franklin/fmg-l.html"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ Additional\\ Franklin\\ County\\ Family\\ Marriage\\ Entries")],
  },
  {
    id: "records-miller-blue-book",
    category: "Sanborn Maps & Official State Records",
    citation: "Illinois Blue Book, 1923–1924, p. 609 — Charles H. Miller — Second Circuit Judges",
    links: [{"label": "Illinois Digital Archives — Blue Book 1923–1924, p. 609", "url": "https://www.idaillinois.org/digital/collection/bb/id/29370/"}],
    patterns: [new RegExp("Courthouse\\ Records\\ file:\\ Charles\\ H\\.\\ Miller\\ —\\ Second\\ Circuit\\ Judges")],
  },
];

/** Sources (in directory order) that a citation string refers to. */
export function sourcesForCitation(citation: string): ChronicleSource[] {
  return CHRONICLE_SOURCES.filter((s) => s.patterns.some((p) => p.test(citation)));
}

/** Entries whose citation maps to no directory source (should always be empty). */
export function unmappedChronicleEntries(): { id: string; source: string }[] {
  return ENTRIES.filter((e) => sourcesForCitation(e.source).length === 0).map((e) => ({ id: e.id, source: e.source }));
}

/** Directory sources never cited by any chronicle entry (should always be empty). */
export function uncitedDirectorySources(): string[] {
  return CHRONICLE_SOURCES.filter((s) => !ENTRIES.some((e) => s.patterns.some((p) => p.test(e.source)))).map((s) => s.id);
}

const SOURCES_QUERY =
  /^(please )?(what are |which are )?(can you |could you )?(show |list |see |view |display |give me |share )?(me )?(all |the |your |every )?(sources?|references|bibliography|citations|works cited)( list| directory)?( please)?$/;
const SOURCES_WHERE = /^where (does|do|did) (this|these|that|it|all this|the stories|your stories|the records|this information|your information) (come|came) from$/;

/** True when the visitor is asking for the full archival source directory. */
export function isSourcesQuery(question: string): boolean {
  const n = String(question ?? '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!n) return false;
  return SOURCES_QUERY.test(n) || SOURCES_WHERE.test(n) || n === 'show all sources';
}
