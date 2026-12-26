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
    patterns: [/June 1910 Sanborn/],
  },
  {
    id: 'blue-book-1925',
    category: 'Sanborn Maps & Official State Records',
    citation: 'Illinois Blue Book, 1925–1926 (Illinois Secretary of State)',
    links: [{ label: 'HathiTrust catalog', url: 'https://catalog.hathitrust.org/Record/000051485' }],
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
    ],
    patterns: [/Duppe v\. Duncan/, /Robinson v\. Bailey/],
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
