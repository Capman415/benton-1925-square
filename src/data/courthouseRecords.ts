/**
 * Courthouse Records — primary documents and indexes for the Courthouse Records Room.
 * To add a record, append an entry to COURTHOUSE_RECORDS as more Courthouse and
 * Franklin County records are digitized. The modal, search, and filters read this list.
 * Include only verified records, and keep each record's own date.
 */
export const RECORD_CATEGORIES = [
  'Land & Founding',
  'Municipal & County',
  'Directories & Indexes',
  'Vital & Marriage Records',
  'Business & Press',
] as const;
export type RecordCategory = (typeof RECORD_CATEGORIES)[number];

export interface RecordSource {
  label: string;
  url: string;
}

export interface CourthouseRecord {
  id: string;
  title: string;
  category: RecordCategory;
  date: string;
  citation: string;
  summary: string;
  note?: string;
  details?: string[];
  sources: RecordSource[];
}

export const COURTHOUSE_RECORDS: CourthouseRecord[] = [
  {
    "id": "land-1838",
    "title": "1838 Founding Land Purchases",
    "category": "Land & Founding",
    "date": "Aug. 29–Sept. 1, 1838",
    "citation": "Illinois State Archives early land records, Vol. 110, p. 125 (AHGP transcription)",
    "summary": "On Aug. 29, 1838, John Ewing and Walter Akin were each recorded buying two partial tracts of 43.18 acres in Section 18, Township 6S, Range 3E, 3rd Principal Meridian, at $1.25 per acre. On Sept. 1, 1838, Abraham Rea bought 80 acres in the same section for $100.",
    "note": "Ewing and Akin are indexed for the same two descriptions. Each man’s entries total 86.36 acres and $107.95; this is consistent with a shared purchase, but the index does not say so explicitly. These are purchase dates, not patent dates. The entries do not record the later donation of land for the county seat, and Abraham Rea’s purchase does not establish kinship with the Abner Rea–Camden Rea–S. C. D. Rea line.",
    "details": [
      "John Ewing — E2SWPA — Aug. 29, 1838 — 43.18 acres — $53.98",
      "John Ewing — E2NWPA — Aug. 29, 1838 — 43.18 acres — $53.97",
      "Walter Akin — E2NWPA — Aug. 29, 1838 — 43.18 acres — $53.97",
      "Walter Akin — E2SWPA — Aug. 29, 1838 — 43.18 acres — $53.98",
      "Abraham Rea — E2NE — Sept. 1, 1838 — 80.00 acres — $100.00"
    ],
    "sources": [
      {
        "label": "AHGP land records — A",
        "url": "https://ahgp.org/il/franklin/land-a.html"
      },
      {
        "label": "AHGP land records — E",
        "url": "https://ahgp.org/il/franklin/land-e.html"
      },
      {
        "label": "AHGP land records — R",
        "url": "https://ahgp.org/il/franklin/land-r.html"
      }
    ]
  },
  {
    "id": "land-1839-1840",
    "title": "Later Land Purchases in Section 18",
    "category": "Land & Founding",
    "date": "1839–1840",
    "citation": "Illinois State Archives early land records, Vol. 110, pp. 153–165 (AHGP transcription)",
    "summary": "Further purchases in Section 18, Township 6S, Range 3E, all at $1.25 per acre, were recorded for Elijah Ewing, Daniel B. Thomas, Walter Smith Akin, John Thompson Knox, Feliso Ghalson (as indexed), H. Eddy, and A. Kirkpatrick.",
    "details": [
      "Elijah Ewing — Aug. 10, 1839 — W2NE — 80 acres — $100.00 — 110/153",
      "Daniel B. Thomas — Aug. 21, 1839 — W2SE — 80 acres — $100.00 — 110/154",
      "Walter Smith Akin — Aug. 22, 1839 — SWNW — 45.76 acres — $57.20 — 110/154",
      "John Thompson Knox — Aug. 22, 1839 — NESE — 40 acres — $50.00 — 110/154",
      "Feliso Ghalson (as indexed) — Dec. 26, 1839 — W2SW — 81.21 acres — $101.50 — 110/161",
      "H. Eddy — Apr. 18, 1840 — NESW — 20 acres — $25.00 — 110/165",
      "A. Kirkpatrick — Apr. 18, 1840 — SESE — 20 acres — $25.00 — 110/165"
    ],
    "sources": [
      {
        "label": "AHGP land records — A",
        "url": "https://ahgp.org/il/franklin/land-a.html"
      },
      {
        "label": "AHGP land records — E",
        "url": "https://ahgp.org/il/franklin/land-e.html"
      },
      {
        "label": "Genealogy Trails land sales — M–R",
        "url": "https://www.genealogytrails.com/ill/franklin/m-r_landsales.htm"
      },
      {
        "label": "Genealogy Trails land sales — S–Z",
        "url": "https://www.genealogytrails.com/ill/franklin/s-z_landsales.htm"
      }
    ]
  },
  {
    "id": "municipal-1875-1915",
    "title": "Benton Municipal Organization File",
    "category": "Municipal & County",
    "date": "1875–1915 (file includes later papers)",
    "citation": "Illinois State Archives, Files on the Incorporation and Organization of Municipalities, 1008-Benton, 38 pages",
    "summary": "The file includes Benton’s 1875 reorganization as a village and the 1915 adoption of commission government. On Jan. 4, 1875, the board, with Wm. D. Burris as president and B. E. Webster as secretary, received a petition on reorganizing as a village; the Jan. 27, 1875 election was held at the United Baptist Church. On Apr. 17, 1915, the city council canvassed the Apr. 16 vote on commission government: 343 yes and 174 no.",
    "note": "The catalog dates the wider file to the 1870s, 1910s, 1930s, 1950s, and 2000s. Later pages include a 1950 special census ordinance and the 2009 home-rule referendum.",
    "sources": [
      {
        "label": "Illinois Digital Archives — Benton municipal file",
        "url": "https://www.idaillinois.org/digital/collection/p16614coll125/id/12789"
      }
    ]
  },
  {
    "id": "hart-century",
    "title": "Hart & Hart Century Business Application",
    "category": "Business & Press",
    "date": "Founded May 10, 1887; later application",
    "citation": "Illinois Centennial Business Collection, Hart and Hart, two-page application by Richard O. Hart",
    "summary": "The application for Hart and Hart, 602 West Public Square, records that the firm was founded on May 10, 1887, as William H. Hart, Attorney at Law. It lists four generations: William H. Hart (1862–1941); sons William W. Hart (1894–1968) and Marion M. Hart (1896–1964); and two further generations. The form says the business was not in its original building and that the firm still had early photographs, files, and books.",
    "sources": [
      {
        "label": "Illinois Digital Archives — Hart and Hart",
        "url": "https://www.idaillinois.org/digital/collection/ilcenbus/id/1291"
      }
    ]
  },
  {
    "id": "newspapers-1927",
    "title": "Benton Newspapers in the 1927–1928 Illinois Blue Book",
    "category": "Business & Press",
    "date": "1927–1928",
    "citation": "Illinois Blue Book, 1927–1928, p. 743",
    "summary": "The state Blue Book lists two Benton newspapers: the News, an evening Republican paper published every day except Sunday, and the Standard, a weekly Democratic paper.",
    "sources": [
      {
        "label": "Illinois Digital Archives — Blue Book 1927–1928, p. 743",
        "url": "https://www.idaillinois.org/digital/collection/bb/id/23630/"
      }
    ]
  },
  {
    "id": "auto-1911",
    "title": "1911 Automobile Licenses",
    "category": "Municipal & County",
    "date": "July 1, 1910–Jan. 1, 1911",
    "citation": "List of Automobile Licenses, July 1, 1910–January 1, 1911, p. 36",
    "summary": "Page 36 lists 22 Franklin County automobile license entries. Benton owners include H. I. Hamilton (Ford), S. Pilson (Reo), W. F. Burkitt (E. M. F.), F. H. Stamper (Maxwell), T. W. Williams, E. Dillon, W. Z. Baker, G. S. Ward (Hupp), and W. B. Martin (Maxwell).",
    "sources": [
      {
        "label": "Illinois Digital Archives — automobile licenses",
        "url": "https://www.idaillinois.org/digital/collection/isl/id/48551"
      },
      {
        "label": "Page 36",
        "url": "https://www.idaillinois.org/digital/collection/isl/id/48355"
      }
    ]
  },
  {
    "id": "tornado-relief-1925",
    "title": "1925 Tornado Relief Report",
    "category": "Municipal & County",
    "date": "1925–1926; published 1927",
    "citation": "The Midwestern tornado: a report of the relief work in Missouri, Illinois and Indiana in 1925/26 (1927), pp. 7 and 27",
    "summary": "Page 7 lists West Frankfort, Franklin County, among the places affected by the 1925 tornado. Page 27 lists the West Frankfort local advisory committee, including Rob R. Ward and Walter Williams of Benton.",
    "sources": [
      {
        "label": "Illinois Digital Archives — tornado relief report",
        "url": "https://www.idaillinois.org/digital/collection/isl/id/14099"
      },
      {
        "label": "Page 7",
        "url": "https://www.idaillinois.org/digital/collection/isl/id/14076"
      },
      {
        "label": "Page 27",
        "url": "https://www.idaillinois.org/digital/collection/isl/id/14096"
      }
    ]
  },
  {
    "id": "county-map-1937",
    "title": "1937 Franklin County Traffic Map",
    "category": "Municipal & County",
    "date": "1937",
    "citation": "Traffic Map, Franklin County, Illinois (1937)",
    "summary": "A 1937 state highway planning map of Franklin County, with inset maps.",
    "sources": [
      {
        "label": "Illinois Digital Archives — 1937 Franklin County traffic map",
        "url": "https://www.idaillinois.org/digital/collection/p16614coll98/id/48"
      }
    ]
  },
  {
    "id": "directory-1921",
    "title": "1921 Benton City Directory — Public Square Roster",
    "category": "Directories & Indexes",
    "date": "1921",
    "citation": "W. H. Hoffmann’s City Directory of Benton, Illinois, 1921, Vol. II (AHGP)",
    "summary": "The 1921 directory yields 139 distinct Public Square listings, including businesses, offices, lodges, civic uses, and residences. Repeated advertisements and duplicate listings of the same tenant are combined; three additional entries name buildings only. Examples include Benton State Bank at 1108 E. Public Square, W. E. Campbell at 1101 Public Square, Hart & Hart at 601½ W. Public Square, and the Hudson Hotel at 1207 E. Public Square.",
    "note": "These are 1921 listings, not proof of 1925 occupants. The 1921 and 1925 street numbering does not always agree. A fraction after a number indicates the floor: ½ is the second floor and 1/3 the third. On p. 119, the First National Bank’s street number is too faint to read reliably.",
    "sources": [
      {
        "label": "AHGP — 1921 Benton city directory",
        "url": "https://ahgp.org/il/franklin/bcd1921.html"
      },
      {
        "label": "Title page",
        "url": "https://ahgp.org/il/franklin/bcd1921-v.2.jpg"
      }
    ]
  },
  {
    "id": "irad-inventory",
    "title": "IRAD-SIUC Franklin County Records Inventory",
    "category": "Directories & Indexes",
    "date": "Inventory dated Apr. 8, 2025",
    "citation": "Illinois State Archives, Illinois Regional Archives Depository (IRAD), Southern Illinois University Carbondale, PDF pp. 107–111",
    "summary": "IRAD at SIU Carbondale lists 76 Franklin County record series, totaling 73.3 linear feet, 49.0 cubic feet, and 148 microfilm reels. They include probate records, circuit and county court records, coroner’s inquests, jail registers, and Benton City Court records.",
    "note": "Deed books and grantor-grantee indexes, mortgages, plat books, tax assessment and collector books, and election returns are not listed at IRAD-SIUC. For deeds, tax books, and election returns, inquire at the Franklin County Courthouse in Benton (County Recorder and County Clerk); confirm that the particular records survive there. Holdings may have changed since April 2025.",
    "details": [
      "Probate Case Files Index, 1837–1970 — 6/0223/14",
      "Probate Will Record, 1845–1964 — 6/0223/13",
      "Circuit Court Record, Chancery, 1870–1924 — 6/0366/05",
      "Coroner’s Inquest Files, 1925 — 6/0385/01",
      "Jail Registers, 1874–1955 — 6/0421/12",
      "Benton City Court Record, 1915–1962 — 6/0421/14"
    ],
    "sources": [
      {
        "label": "Illinois State Archives — IRAD inventory (archived PDF)",
        "url": "https://web.archive.org/web/20260313060308/https://www.ilsos.gov/content/dam/departments/archives/IRAD/irad.pdf"
      },
      {
        "label": "Illinois State Archives — Franklin County (archived)",
        "url": "https://web.archive.org/web/20251008173543/https://www.ilsos.gov/departments/archives/irad/franklin.html"
      }
    ]
  },
  {
    "id": "death-william-w-hart",
    "title": "William W. Hart — Death Record",
    "category": "Vital & Marriage Records",
    "date": "Sept. 13, 1968",
    "citation": "Official Illinois death certificate 0047142 (1968)",
    "summary": "William W. Hart died on Sept. 13, 1968, in Benton, Franklin County, at age 74. The record agrees with the Hart & Hart Century Business application (1894–1968).",
    "sources": [
      {
        "label": "Illinois State Archives / IDPH — Death Certificates Database, 1916–1972",
        "url": "https://apps.ilsos.gov/isavital/idphdeathsrch.jsp"
      },
      {
        "label": "Illinois Digital Archives — Hart and Hart",
        "url": "https://www.idaillinois.org/digital/collection/ilcenbus/id/1291"
      }
    ]
  },
  {
    "id": "marriage-browning",
    "title": "Levi Browning and Tabitha Layman — Marriage",
    "category": "Vital & Marriage Records",
    "date": "Oct. 26, 1856",
    "citation": "Franklin County marriage index, Vol. 3, p. 39 (AHGP transcription)",
    "summary": "Levi Browning and Tabitha Layman married on Oct. 26, 1856.",
    "sources": [
      {
        "label": "AHGP — Franklin County marriages, L",
        "url": "https://ahgp.org/il/franklin/fmg-l.html"
      }
    ]
  },
  {
    "id": "marriage-seeber",
    "title": "William Peyton Seeber and Elfie May Harrison — Marriage",
    "category": "Vital & Marriage Records",
    "date": "May 22, 1899",
    "citation": "Franklin County marriage index, Vol. 2, p. 83 (AHGP transcription)",
    "summary": "William Peyton Seeber and Elfie May Harrison married on May 22, 1899.",
    "sources": [
      {
        "label": "AHGP — Franklin County marriages, H",
        "url": "https://ahgp.org/il/franklin/fmg-h.html"
      }
    ]
  },
  {
    "id": "marriage-ward",
    "title": "Robert Russell Ward and Terzie Isabel Kirkpatrick — Marriage",
    "category": "Vital & Marriage Records",
    "date": "Sept. 3, 1905",
    "citation": "Franklin County marriage index, Vol. 2, p. 192 (AHGP transcription)",
    "summary": "Robert Russell Ward and Terzie Isabel Kirkpatrick married on Sept. 3, 1905.",
    "sources": [
      {
        "label": "AHGP — Franklin County marriages, K",
        "url": "https://ahgp.org/il/franklin/fmg-k.html"
      }
    ]
  },
  {
    "id": "death-seeber",
    "title": "William Peyton Seeber — Death Record",
    "category": "Vital & Marriage Records",
    "date": "Feb. 14, 1926",
    "citation": "Official Illinois death certificate 6004251 (1926)",
    "summary": "The official state record lists William Peyton Seeber as having died on Feb. 14, 1926, in Chicago, Cook County. The index gives his age as unknown.",
    "note": "Official state record; likely match for Benton attorney W. P. Seeber. The date and middle name agree with other records. Benton was his home.",
    "sources": [
      {
        "label": "Illinois State Archives / IDPH — Death Certificates Database, 1916–1972",
        "url": "https://apps.ilsos.gov/isavital/idphdeathsrch.jsp"
      }
    ]
  },
  {
    "id": "death-dayton-seeber",
    "title": "Dayton Harrison Seeber — Death Record",
    "category": "Vital & Marriage Records",
    "date": "Feb. 27, 1902",
    "citation": "Franklin County death index, 1897–1912 (AHGP transcription)",
    "summary": "Dayton Harrison Seeber, son of William Seeber and Elfie May Harrison, died on Feb. 27, 1902, in Benton, aged 1 year, 9 months, and 27 days.",
    "sources": [
      {
        "label": "AHGP — Franklin County deaths, 1897–1912",
        "url": "https://ahgp.org/il/franklin/FCI_Deaths_1897-1912.html"
      }
    ]
  },
  {
    "id": "other-family-marriages",
    "title": "Additional Franklin County Family Marriage Entries",
    "category": "Vital & Marriage Records",
    "date": "1827–1901",
    "citation": "Franklin County marriage index (AHGP and Illinois GenWeb transcriptions)",
    "summary": "Indexed marriages connected with Benton families. An indexed date may be the license date or the ceremony date.",
    "details": [
      "Abraham Rea and Delila Neal — Jan. 11, 1827 — Vol. 1, p. 89",
      "Walter S. Akin and Elizabeth Ann Lampley — Dec. 13, 1832 — Vol. 1, p. 75; a second entry gives Dec. 2, 1832, without a book reference",
      "William D. Seeber and Florence I. Pope — Sept. 16, 1869 — Vol. 3, p. 344",
      "J. B. Moore and Mary Finney — July 4, 1869 — Vol. 3, p. 330",
      "C. D. Rea and Missouri A. Lewis — Mar. 8, 1871 — Vol. 3, p. 465",
      "William R. Ward and Emma Snyder — Oct. 1, 1876 — Vol. 3B, p. 300 (the family history names her Imogene Snyder)",
      "John C. Swofford and Emma Mooneyham — May 20, 1877 — Vol. 3B, p. 365",
      "C. A. Jackson and Daisy Webster — Jan. 5, 1893 — Vol. 1, p. 224, and Vol. E, p. 210",
      "Charles A. Jackson and Carrie Layman — Sept. 29, 1901 — Vol. 2, p. 124"
    ],
    "sources": [
      {
        "label": "AHGP — earliest Franklin County marriages",
        "url": "https://ahgp.org/il/franklin/EarliestFrCoMgs.html"
      },
      {
        "label": "Illinois GenWeb — earliest Franklin County marriages",
        "url": "https://franklin.illinoisgenweb.org/marriages/EarliestFrCoMgs.html"
      },
      {
        "label": "AHGP — marriages, M (brides)",
        "url": "https://ahgp.org/il/franklin/fmg-m.html"
      },
      {
        "label": "AHGP — marriages, M (grooms)",
        "url": "https://ahgp.org/il/franklin/mmg-m.html"
      },
      {
        "label": "AHGP — marriages, L",
        "url": "https://ahgp.org/il/franklin/fmg-l.html"
      }
    ]
  },
  {
    "id": "miller-blue-book",
    "title": "Charles H. Miller — Second Circuit Judges",
    "category": "Municipal & County",
    "date": "1923–1924",
    "citation": "Illinois Blue Book, 1923–1924, p. 609",
    "summary": "The Blue Book lists the Second Circuit judges as Julius C. Kern, J. C. Eagleton, and Charles H. Miller of Benton.",
    "sources": [
      {
        "label": "Illinois Digital Archives — Blue Book 1923–1924, p. 609",
        "url": "https://www.idaillinois.org/digital/collection/bb/id/29370/"
      }
    ]
  }
];


export interface Directory1921Listing {
  address: string;
  side: string;
  name: string;
  use: string;
  pages: RecordSource[];
}

/** 1921 directory listings, as printed. These do not establish 1925 occupants. */
export const DIRECTORY_1921_SQUARE: Directory1921Listing[] = [
  {
    "address": "Public Square",
    "side": "Center",
    "name": "Franklin County Court House",
    "use": "civic",
    "pages": [
      {
        "label": "p. 120",
        "url": "https://ahgp.org/il/franklin/bcd1921-120.JPG"
      }
    ]
  },
  {
    "address": "Court House",
    "side": "Center",
    "name": "Wm Page",
    "use": "janitor",
    "pages": [
      {
        "label": "p. 148",
        "url": "https://ahgp.org/il/franklin/bcd1921-148.JPG"
      }
    ]
  },
  {
    "address": "105 NE Public Square",
    "side": "North",
    "name": "Jack Pelzer",
    "use": "porter Williams, residence",
    "pages": [
      {
        "label": "p. 148",
        "url": "https://ahgp.org/il/franklin/bcd1921-148.JPG"
      }
    ]
  },
  {
    "address": "105 N Public Square",
    "side": "North",
    "name": "John W Williams",
    "use": "barber",
    "pages": [
      {
        "label": "p. 169",
        "url": "https://ahgp.org/il/franklin/bcd1921-169.JPG"
      }
    ]
  },
  {
    "address": "103 NE Public Square",
    "side": "Northeast",
    "name": "Willis Jones",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 131",
        "url": "https://ahgp.org/il/franklin/bcd1921-131.JPG"
      }
    ]
  },
  {
    "address": "103 NE Public Square",
    "side": "Northeast",
    "name": "Miners Hall",
    "use": "hall",
    "pages": [
      {
        "label": "p. 142",
        "url": "https://ahgp.org/il/franklin/bcd1921-142.JPG"
      }
    ]
  },
  {
    "address": "NE cor Public Square",
    "side": "Northeast corner",
    "name": "L C Martin Cafe",
    "use": "L C Martin prop",
    "pages": [
      {
        "label": "p. 140",
        "url": "https://ahgp.org/il/franklin/bcd1921-140.JPG"
      }
    ]
  },
  {
    "address": "NE Public Square, Copple bldg",
    "side": "Northeast",
    "name": "Franklin County Farm Bureau",
    "use": "H A DeWerff agt",
    "pages": [
      {
        "label": "p. 120",
        "url": "https://ahgp.org/il/franklin/bcd1921-120.JPG"
      }
    ]
  },
  {
    "address": "Copple bldg NE Public Square",
    "side": "Northeast",
    "name": "Henry Gower",
    "use": "residence",
    "pages": [
      {
        "label": "p. 123",
        "url": "https://ahgp.org/il/franklin/bcd1921-123.JPG"
      }
    ]
  },
  {
    "address": "[faint number] N Public Square",
    "side": "North",
    "name": "First National Bank",
    "use": "W W McFall pres, Geo A Powers cash",
    "pages": [
      {
        "label": "p. 119",
        "url": "https://ahgp.org/il/franklin/bcd1921-119.JPG"
      }
    ]
  },
  {
    "address": "Suite 406 1st Natl Bank Bldg",
    "side": "North",
    "name": "Dr Geo A Kerr",
    "use": "osteopathist",
    "pages": [
      {
        "label": "p. 124",
        "url": "https://ahgp.org/il/franklin/bcd1921-124.JPG"
      },
      {
        "label": "p. 133",
        "url": "https://ahgp.org/il/franklin/bcd1921-133.JPG"
      },
      {
        "label": "p. 156",
        "url": "https://ahgp.org/il/franklin/bcd1921-156.JPG"
      }
    ]
  },
  {
    "address": "rms 403-45 1st National Bank bldg (as printed)",
    "side": "North",
    "name": "Hickman & Hickman (Robt E and Geo A)",
    "use": "lawyers",
    "pages": [
      {
        "label": "p. 126",
        "url": "https://ahgp.org/il/franklin/bcd1921-126.JPG"
      }
    ]
  },
  {
    "address": "rm 206 1st Natl Bank bldg",
    "side": "North",
    "name": "Mrs Nellie G Johnson",
    "use": "milliner",
    "pages": [
      {
        "label": "p. 131",
        "url": "https://ahgp.org/il/franklin/bcd1921-131.JPG"
      }
    ]
  },
  {
    "address": "lobby 1st Natl Bank bldg",
    "side": "North",
    "name": "Cot McGuire",
    "use": "cigars and tobacco",
    "pages": [
      {
        "label": "p. 138",
        "url": "https://ahgp.org/il/franklin/bcd1921-138.JPG"
      }
    ]
  },
  {
    "address": "Moore Hospital",
    "side": "North",
    "name": "John B Moore",
    "use": "physician and surgeon",
    "pages": [
      {
        "label": "p. 142",
        "url": "https://ahgp.org/il/franklin/bcd1921-142.JPG"
      }
    ]
  },
  {
    "address": "1st Natl Bank bldg",
    "side": "North",
    "name": "Moonlight Cafe",
    "use": "Zougler Bros (Andrew and Theodore), props; also listed N Public Square",
    "pages": [
      {
        "label": "p. 142",
        "url": "https://ahgp.org/il/franklin/bcd1921-142.JPG"
      },
      {
        "label": "p. 172",
        "url": "https://ahgp.org/il/franklin/bcd1921-172.JPG"
      }
    ]
  },
  {
    "address": "1st Natl Bank bldg",
    "side": "North",
    "name": "Dr Beverly Moore",
    "use": "physician",
    "pages": [
      {
        "label": "p. 142",
        "url": "https://ahgp.org/il/franklin/bcd1921-142.JPG"
      }
    ]
  },
  {
    "address": "3rd floor 1st Natl Bank bldg",
    "side": "North",
    "name": "Moore Hospital",
    "use": "hospital",
    "pages": [
      {
        "label": "p. 142",
        "url": "https://ahgp.org/il/franklin/bcd1921-142.JPG"
      }
    ]
  },
  {
    "address": "201-2 1st Natl Bank bldg",
    "side": "North",
    "name": "Harry Philp",
    "use": "phys and surg",
    "pages": [
      {
        "label": "p. 149",
        "url": "https://ahgp.org/il/franklin/bcd1921-149.JPG"
      }
    ]
  },
  {
    "address": "203-5 1st Natl Bank bldg",
    "side": "North",
    "name": "W P Seeger",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 155",
        "url": "https://ahgp.org/il/franklin/bcd1921-155.JPG"
      }
    ]
  },
  {
    "address": "208-9 1st Natl Bank bldg",
    "side": "North",
    "name": "Franklin Mutual Protective League",
    "use": "L W Brand pres, S C D Rea secy-treas",
    "pages": [
      {
        "label": "p. 120",
        "url": "https://ahgp.org/il/franklin/bcd1921-120.JPG"
      }
    ]
  },
  {
    "address": "212 1st Natl Bank bldg",
    "side": "North",
    "name": "Louis Kalemba",
    "use": "tailor and residence",
    "pages": [
      {
        "label": "p. 132",
        "url": "https://ahgp.org/il/franklin/bcd1921-132.JPG"
      }
    ]
  },
  {
    "address": "215 1st Natl Bank bldg",
    "side": "North",
    "name": "C B Mautz",
    "use": "civil, mining and municipal engineer",
    "pages": [
      {
        "label": "p. 140",
        "url": "https://ahgp.org/il/franklin/bcd1921-140.JPG"
      }
    ]
  },
  {
    "address": "217 1st Natl Bank bldg",
    "side": "North",
    "name": "O C Smith",
    "use": "city judge",
    "pages": [
      {
        "label": "p. 158",
        "url": "https://ahgp.org/il/franklin/bcd1921-158.JPG"
      }
    ]
  },
  {
    "address": "219 1st Natl Bank bldg",
    "side": "North",
    "name": "Wm H Smith",
    "use": "phys",
    "pages": [
      {
        "label": "p. 158",
        "url": "https://ahgp.org/il/franklin/bcd1921-158.JPG"
      }
    ]
  },
  {
    "address": "308 1st Natl Bank bldg",
    "side": "North",
    "name": "R P Smith",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 158",
        "url": "https://ahgp.org/il/franklin/bcd1921-158.JPG"
      }
    ]
  },
  {
    "address": "410 1st Natl Bank bldg",
    "side": "North",
    "name": "S M Ward",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 167",
        "url": "https://ahgp.org/il/franklin/bcd1921-167.JPG"
      }
    ]
  },
  {
    "address": "412 1st Natl Bank bldg",
    "side": "North",
    "name": "H A Vise",
    "use": "phys",
    "pages": [
      {
        "label": "p. 166",
        "url": "https://ahgp.org/il/franklin/bcd1921-166.JPG"
      }
    ]
  },
  {
    "address": "415 1st Natl Bank bldg",
    "side": "North",
    "name": "W P Spiller",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 159",
        "url": "https://ahgp.org/il/franklin/bcd1921-159.JPG"
      }
    ]
  },
  {
    "address": "419 1st Natl Bank bldg",
    "side": "North",
    "name": "Monroe Harris",
    "use": "physician",
    "pages": [
      {
        "label": "p. 125",
        "url": "https://ahgp.org/il/franklin/bcd1921-125.JPG"
      }
    ]
  },
  {
    "address": "502½ 1st Natl Bank bldg",
    "side": "North",
    "name": "Edgar Austin",
    "use": "physician",
    "pages": [
      {
        "label": "p. 104",
        "url": "https://ahgp.org/il/franklin/bcd1921-104.jpg"
      }
    ]
  },
  {
    "address": "506 1st Natl Bank bldg",
    "side": "North",
    "name": "American and Interstate Insurance",
    "use": "P B Johnson manager",
    "pages": [
      {
        "label": "p. 103",
        "url": "https://ahgp.org/il/franklin/bcd1921-103.JPG"
      }
    ]
  },
  {
    "address": "508 1st National Bank bldg",
    "side": "North",
    "name": "C N Stilley",
    "use": "dentist",
    "pages": [
      {
        "label": "p. 160",
        "url": "https://ahgp.org/il/franklin/bcd1921-160.JPG"
      }
    ]
  },
  {
    "address": "510-12 1st National Bank bldg",
    "side": "North",
    "name": "J A Johnson",
    "use": "eye ear nose and throat specialist",
    "pages": [
      {
        "label": "p. 130",
        "url": "https://ahgp.org/il/franklin/bcd1921-130.JPG"
      }
    ]
  },
  {
    "address": "515 First Natl Bank bldg",
    "side": "North",
    "name": "Carl Choisser",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 111",
        "url": "https://ahgp.org/il/franklin/bcd1921-111.JPG"
      }
    ]
  },
  {
    "address": "515 1st Natl Bank bldg",
    "side": "North",
    "name": "H Frank Knox",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 134",
        "url": "https://ahgp.org/il/franklin/bcd1921-134.JPG"
      }
    ]
  },
  {
    "address": "517 1st Natl Bank bldg",
    "side": "North",
    "name": "S E Dudley",
    "use": "dentist",
    "pages": [
      {
        "label": "p. 117",
        "url": "https://ahgp.org/il/franklin/bcd1921-117.JPG"
      }
    ]
  },
  {
    "address": "519 1st Natl Bank bldg",
    "side": "North",
    "name": "G C Buntin",
    "use": "physician",
    "pages": [
      {
        "label": "p. 109",
        "url": "https://ahgp.org/il/franklin/bcd1921-109.JPG"
      }
    ]
  },
  {
    "address": "601-604 1st Natl Bank bldg",
    "side": "North",
    "name": "Jesse Dimond & Co",
    "use": "real estate",
    "pages": [
      {
        "label": "p. 116",
        "url": "https://ahgp.org/il/franklin/bcd1921-116.JPG"
      }
    ]
  },
  {
    "address": "601-4 1st Natl Bank bldg",
    "side": "North",
    "name": "J R Gardner Ins Agency",
    "use": "insurance",
    "pages": [
      {
        "label": "p. 121",
        "url": "https://ahgp.org/il/franklin/bcd1921-121.JPG"
      }
    ]
  },
  {
    "address": "608-9 1st Natl Bank bldg",
    "side": "North",
    "name": "N I Glenn",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 122",
        "url": "https://ahgp.org/il/franklin/bcd1921-122.JPG"
      }
    ]
  },
  {
    "address": "608-9 1st Natl Bank bldg",
    "side": "North",
    "name": "Rollie Neunlist",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 145",
        "url": "https://ahgp.org/il/franklin/bcd1921-145.JPG"
      }
    ]
  },
  {
    "address": "615 1st Natl Bank bldg",
    "side": "North",
    "name": "Geo O Ellstrum",
    "use": "salesman Jeffrey Mfg",
    "pages": [
      {
        "label": "p. 118",
        "url": "https://ahgp.org/il/franklin/bcd1921-118.JPG"
      }
    ]
  },
  {
    "address": "619-20 1st Natl Bank bldg",
    "side": "North",
    "name": "J W Crawford",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 114",
        "url": "https://ahgp.org/il/franklin/bcd1921-114.JPG"
      }
    ]
  },
  {
    "address": "619-20 1st Natl Bank bldg",
    "side": "North",
    "name": "Wm C Eovaldi",
    "use": "stenographer",
    "pages": [
      {
        "label": "p. 118",
        "url": "https://ahgp.org/il/franklin/bcd1921-118.JPG"
      }
    ]
  },
  {
    "address": "619-20 1st Natl Bank bldg",
    "side": "North",
    "name": "T I Galloway",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 121",
        "url": "https://ahgp.org/il/franklin/bcd1921-121.JPG"
      }
    ]
  },
  {
    "address": "619 1st Natl Bank bldg",
    "side": "North",
    "name": "M H Webb",
    "use": "justice of peace",
    "pages": [
      {
        "label": "p. 167",
        "url": "https://ahgp.org/il/franklin/bcd1921-167.JPG"
      }
    ]
  },
  {
    "address": "301 N Public Square",
    "side": "North",
    "name": "Citizens Building and Loan Assn",
    "use": "S C D Rea secy",
    "pages": [
      {
        "label": "p. 111",
        "url": "https://ahgp.org/il/franklin/bcd1921-111.JPG"
      }
    ]
  },
  {
    "address": "301 N Public Square",
    "side": "North",
    "name": "Rea Brothers Realty Co (Hosea Rea and S C D Rea)",
    "use": "real estate and insurance",
    "pages": [
      {
        "label": "p. 152",
        "url": "https://ahgp.org/il/franklin/bcd1921-152.JPG"
      }
    ]
  },
  {
    "address": "302 Public Square",
    "side": "North",
    "name": "A D Jones",
    "use": "jewelry, pianos and phonographs",
    "pages": [
      {
        "label": "p. 131",
        "url": "https://ahgp.org/il/franklin/bcd1921-131.JPG"
      }
    ]
  },
  {
    "address": "303-5 N Public Square",
    "side": "North",
    "name": "McFall Hardware and Furniture Co",
    "use": "A L Eskew mngr",
    "pages": [
      {
        "label": "p. 138",
        "url": "https://ahgp.org/il/franklin/bcd1921-138.JPG"
      }
    ]
  },
  {
    "address": "304½ N Public Square",
    "side": "North",
    "name": "John C Layman",
    "use": "real estate etc",
    "pages": [
      {
        "label": "p. 135",
        "url": "https://ahgp.org/il/franklin/bcd1921-135.JPG"
      }
    ]
  },
  {
    "address": "304½ N Public Square",
    "side": "North",
    "name": "Frank M St Clair",
    "use": "clerk, residence",
    "pages": [
      {
        "label": "p. 154",
        "url": "https://ahgp.org/il/franklin/bcd1921-154.JPG"
      }
    ]
  },
  {
    "address": "304½ N Public Square",
    "side": "North",
    "name": "J H Wright",
    "use": "justice of peace",
    "pages": [
      {
        "label": "p. 171",
        "url": "https://ahgp.org/il/franklin/bcd1921-171.JPG"
      }
    ]
  },
  {
    "address": "305½ N Public Square",
    "side": "North",
    "name": "J C Hayes",
    "use": "pipe hanger, residence",
    "pages": [
      {
        "label": "p. 126",
        "url": "https://ahgp.org/il/franklin/bcd1921-126.JPG"
      }
    ]
  },
  {
    "address": "305½ N Public Square",
    "side": "North",
    "name": "J S Taylor",
    "use": "justice of peace",
    "pages": [
      {
        "label": "p. 162",
        "url": "https://ahgp.org/il/franklin/bcd1921-162.JPG"
      }
    ]
  },
  {
    "address": "306 N Public Square",
    "side": "North",
    "name": "Benton Variety Store",
    "use": "W E Burks prop",
    "pages": [
      {
        "label": "p. 106",
        "url": "https://ahgp.org/il/franklin/bcd1921-106.JPG"
      }
    ]
  },
  {
    "address": "306½ N Public Square; residence same",
    "side": "North",
    "name": "E O Dial",
    "use": "justice of peace",
    "pages": [
      {
        "label": "p. 115",
        "url": "https://ahgp.org/il/franklin/bcd1921-115.JPG"
      }
    ]
  },
  {
    "address": "NW Public Square",
    "side": "Northwest corner",
    "name": "W G Thomas",
    "use": "jeweler and watch repairer",
    "pages": [
      {
        "label": "p. 163",
        "url": "https://ahgp.org/il/franklin/bcd1921-163.JPG"
      }
    ]
  },
  {
    "address": "501 W Public Square",
    "side": "West",
    "name": "Center Dry Goods Co",
    "use": "V H Center prop",
    "pages": [
      {
        "label": "p. 111",
        "url": "https://ahgp.org/il/franklin/bcd1921-111.JPG"
      }
    ]
  },
  {
    "address": "501½ W Public Square",
    "side": "West",
    "name": "James George",
    "use": "miner, residence",
    "pages": [
      {
        "label": "p. 122",
        "url": "https://ahgp.org/il/franklin/bcd1921-122.JPG"
      }
    ]
  },
  {
    "address": "501½ W Public Square",
    "side": "West",
    "name": "Wm Merrill",
    "use": "miner, residence",
    "pages": [
      {
        "label": "p. 141",
        "url": "https://ahgp.org/il/franklin/bcd1921-141.JPG"
      }
    ]
  },
  {
    "address": "501½ W Public Square",
    "side": "West",
    "name": "G J Morthland",
    "use": "cigar maker and residence",
    "pages": [
      {
        "label": "p. 144",
        "url": "https://ahgp.org/il/franklin/bcd1921-144.JPG"
      }
    ]
  },
  {
    "address": "501½ W Public Square",
    "side": "West",
    "name": "Chas Paulus",
    "use": "miner, residence",
    "pages": [
      {
        "label": "p. 148",
        "url": "https://ahgp.org/il/franklin/bcd1921-148.JPG"
      }
    ]
  },
  {
    "address": "501½ W Public Square",
    "side": "West",
    "name": "Dan H Sullivan",
    "use": "cigar mngr",
    "pages": [
      {
        "label": "p. 160",
        "url": "https://ahgp.org/il/franklin/bcd1921-160.JPG"
      }
    ]
  },
  {
    "address": "502 W Public Square",
    "side": "West",
    "name": "Mrs Clara H St Clair",
    "use": "millinery",
    "pages": [
      {
        "label": "p. 154",
        "url": "https://ahgp.org/il/franklin/bcd1921-154.JPG"
      }
    ]
  },
  {
    "address": "504-5-6 W Public Square",
    "side": "West",
    "name": "Benton Hardware and Furniture Co",
    "use": "W G Monroe pres",
    "pages": [
      {
        "label": "p. 106",
        "url": "https://ahgp.org/il/franklin/bcd1921-106.JPG"
      }
    ]
  },
  {
    "address": "601 W Public Square",
    "side": "West",
    "name": "Roy C Martin",
    "use": "states attorney",
    "pages": [
      {
        "label": "p. 140",
        "url": "https://ahgp.org/il/franklin/bcd1921-140.JPG"
      }
    ]
  },
  {
    "address": "601 W Public Square",
    "side": "West",
    "name": "Young Mercantile Co",
    "use": "dry goods, clothing and shoes; H O Young mngr",
    "pages": [
      {
        "label": "p. 172",
        "url": "https://ahgp.org/il/franklin/bcd1921-172.JPG"
      }
    ]
  },
  {
    "address": "601½ W Public Square",
    "side": "West",
    "name": "Hart & Hart (Wm H and Wm W)",
    "use": "lawyers",
    "pages": [
      {
        "label": "p. 125",
        "url": "https://ahgp.org/il/franklin/bcd1921-125.JPG"
      }
    ]
  },
  {
    "address": "603½ W Public Square (printed \"Bublic\"); residence same",
    "side": "West",
    "name": "L W Brand",
    "use": "dentist; secy Benton Milling Co",
    "pages": [
      {
        "label": "p. 107",
        "url": "https://ahgp.org/il/franklin/bcd1921-107.JPG"
      }
    ]
  },
  {
    "address": "606 W Public Square",
    "side": "West",
    "name": "T S Browning",
    "use": "dry goods",
    "pages": [
      {
        "label": "p. 108",
        "url": "https://ahgp.org/il/franklin/bcd1921-108.JPG"
      }
    ]
  },
  {
    "address": "104 Browning bldg",
    "side": "West",
    "name": "Bertha C Buchanan",
    "use": "watch repair",
    "pages": [
      {
        "label": "p. 108",
        "url": "https://ahgp.org/il/franklin/bcd1921-108.JPG"
      }
    ]
  },
  {
    "address": "105 Browning bldg",
    "side": "West",
    "name": "Prudential Insurance Co",
    "use": "office",
    "pages": [
      {
        "label": "p. 151",
        "url": "https://ahgp.org/il/franklin/bcd1921-151.JPG"
      }
    ]
  },
  {
    "address": "106 Browning bldg",
    "side": "West",
    "name": "I C S Agency",
    "use": "correspondence school agency",
    "pages": [
      {
        "label": "p. 129",
        "url": "https://ahgp.org/il/franklin/bcd1921-129.JPG"
      }
    ]
  },
  {
    "address": "107 Browning bldg",
    "side": "West",
    "name": "Jas P Mooneyham",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 142",
        "url": "https://ahgp.org/il/franklin/bcd1921-142.JPG"
      }
    ]
  },
  {
    "address": "108 Browning bldg",
    "side": "West",
    "name": "Dollins & Reed (G B Dollins and D H Reed)",
    "use": "real estate and insurance",
    "pages": [
      {
        "label": "p. 116",
        "url": "https://ahgp.org/il/franklin/bcd1921-116.JPG"
      }
    ]
  },
  {
    "address": "604 N Public Square (as printed)",
    "side": "West",
    "name": "J L Browning",
    "use": "prop Browning Book Store",
    "pages": [
      {
        "label": "p. 108",
        "url": "https://ahgp.org/il/franklin/bcd1921-108.JPG"
      }
    ]
  },
  {
    "address": "701 S Public Square",
    "side": "South",
    "name": "N E Miss Browning",
    "use": "residence",
    "pages": [
      {
        "label": "p. 108",
        "url": "https://ahgp.org/il/franklin/bcd1921-108.JPG"
      }
    ]
  },
  {
    "address": "701 S Public Square",
    "side": "South",
    "name": "Max Friderichs",
    "use": "mine engineer CW&F Coal Co; residence",
    "pages": [
      {
        "label": "p. 120",
        "url": "https://ahgp.org/il/franklin/bcd1921-120.JPG"
      }
    ]
  },
  {
    "address": "801 S Public Square",
    "side": "South",
    "name": "Herrin Supply Co",
    "use": "DJ Brown mngr, variety store",
    "pages": [
      {
        "label": "p. 126",
        "url": "https://ahgp.org/il/franklin/bcd1921-126.JPG"
      }
    ]
  },
  {
    "address": "801½ S Public Square",
    "side": "South",
    "name": "C W & F Coal Co",
    "use": "J Louis genl supt",
    "pages": [
      {
        "label": "p. 114",
        "url": "https://ahgp.org/il/franklin/bcd1921-114.JPG"
      }
    ]
  },
  {
    "address": "801½ S Public Square",
    "side": "South",
    "name": "Williams Lewis & Coffey (Walter W Williams, T A Lewis and Geo C Coffey)",
    "use": "trade not stated",
    "pages": [
      {
        "label": "p. 170",
        "url": "https://ahgp.org/il/franklin/bcd1921-170.JPG"
      }
    ]
  },
  {
    "address": "802 S Public Square",
    "side": "South",
    "name": "Pope & McReynolds (J E Pope, B W Pope and Geo McReynolds)",
    "use": "clothing, shoes and mens furnishings",
    "pages": [
      {
        "label": "p. 150",
        "url": "https://ahgp.org/il/franklin/bcd1921-150.JPG"
      }
    ]
  },
  {
    "address": "804½ S Public Square",
    "side": "South",
    "name": "Layman & Johnson (T J Layman and W B Johnson)",
    "use": "lawyers",
    "pages": [
      {
        "label": "p. 135",
        "url": "https://ahgp.org/il/franklin/bcd1921-135.JPG"
      }
    ]
  },
  {
    "address": "804½ S Public Square",
    "side": "South",
    "name": "W K Salat",
    "use": "tailor, clean and press",
    "pages": [
      {
        "label": "p. 154",
        "url": "https://ahgp.org/il/franklin/bcd1921-154.JPG"
      }
    ]
  },
  {
    "address": "805 S Public Square",
    "side": "South",
    "name": "Wilson Jewelry Store (O Q Wilson prop)",
    "use": "jewelry",
    "pages": [
      {
        "label": "p. 170",
        "url": "https://ahgp.org/il/franklin/bcd1921-170.JPG"
      }
    ]
  },
  {
    "address": "806 S Public Square",
    "side": "South",
    "name": "Clayton-Crisp Drug Co",
    "use": "J E Crisp prop, The Rexall Drug Store",
    "pages": [
      {
        "label": "p. 111",
        "url": "https://ahgp.org/il/franklin/bcd1921-111.JPG"
      }
    ]
  },
  {
    "address": "806 S Public Square",
    "side": "South",
    "name": "Geo Engleman",
    "use": "news dealer",
    "pages": [
      {
        "label": "p. 118",
        "url": "https://ahgp.org/il/franklin/bcd1921-118.JPG"
      }
    ]
  },
  {
    "address": "807 S Public Square",
    "side": "South",
    "name": "Jackson A D Saddlery Co",
    "use": "C A Jackson mngr",
    "pages": [
      {
        "label": "p. 130",
        "url": "https://ahgp.org/il/franklin/bcd1921-130.JPG"
      }
    ]
  },
  {
    "address": "901 S Public Square",
    "side": "South",
    "name": "Moore & Moore (J E and W E)",
    "use": "dry goods etc",
    "pages": [
      {
        "label": "p. 143",
        "url": "https://ahgp.org/il/franklin/bcd1921-143.JPG"
      }
    ]
  },
  {
    "address": "Room 30, Ward Building",
    "side": "South",
    "name": "Henry Hudson",
    "use": "abstracts, title examiner",
    "pages": [
      {
        "label": "p. 109",
        "url": "https://ahgp.org/il/franklin/bcd1921-109.JPG"
      },
      {
        "label": "p. 128",
        "url": "https://ahgp.org/il/franklin/bcd1921-128.JPG"
      },
      {
        "label": "p. 157",
        "url": "https://ahgp.org/il/franklin/bcd1921-157.JPG"
      }
    ]
  },
  {
    "address": "20-36-37 Ward bldg",
    "side": "South",
    "name": "Murphysboro Telephone Co",
    "use": "J O Shelton mngr",
    "pages": [
      {
        "label": "p. 144",
        "url": "https://ahgp.org/il/franklin/bcd1921-144.JPG"
      }
    ]
  },
  {
    "address": "21-23 Ward bldg",
    "side": "South",
    "name": "County Supt of Schools",
    "use": "H Clay Ing",
    "pages": [
      {
        "label": "p. 113",
        "url": "https://ahgp.org/il/franklin/bcd1921-113.JPG"
      }
    ]
  },
  {
    "address": "31 Ward bldg",
    "side": "South",
    "name": "Style Shop Watson & Baltzell props",
    "use": "shop",
    "pages": [
      {
        "label": "p. 160",
        "url": "https://ahgp.org/il/franklin/bcd1921-160.JPG"
      }
    ]
  },
  {
    "address": "32-33 Ward bldg",
    "side": "South",
    "name": "G W Gore",
    "use": "physician",
    "pages": [
      {
        "label": "p. 122",
        "url": "https://ahgp.org/il/franklin/bcd1921-122.JPG"
      }
    ]
  },
  {
    "address": "34-35 Ward bldg",
    "side": "South",
    "name": "American Legion",
    "use": "organization",
    "pages": [
      {
        "label": "p. 103",
        "url": "https://ahgp.org/il/franklin/bcd1921-103.JPG"
      }
    ]
  },
  {
    "address": "34-35 Ward bldg",
    "side": "South",
    "name": "W F Dillon",
    "use": "lawyer",
    "pages": [
      {
        "label": "p. 116",
        "url": "https://ahgp.org/il/franklin/bcd1921-116.JPG"
      }
    ]
  },
  {
    "address": "34 Ward bldg",
    "side": "South",
    "name": "Sidney P Espy",
    "use": "real estate",
    "pages": [
      {
        "label": "p. 118",
        "url": "https://ahgp.org/il/franklin/bcd1921-118.JPG"
      }
    ]
  },
  {
    "address": "41-43 Ward bldg",
    "side": "South",
    "name": "K of P",
    "use": "lodge",
    "pages": [
      {
        "label": "p. 134",
        "url": "https://ahgp.org/il/franklin/bcd1921-134.JPG"
      }
    ]
  },
  {
    "address": "902 S Public Square",
    "side": "South",
    "name": "Benton Confectionery",
    "use": "L J Williams prop",
    "pages": [
      {
        "label": "p. 106",
        "url": "https://ahgp.org/il/franklin/bcd1921-106.JPG"
      }
    ]
  },
  {
    "address": "903 S Public Square",
    "side": "South",
    "name": "D M Logan & Co (D M and J A Logan)",
    "use": "groceries and meats",
    "pages": [
      {
        "label": "p. 136",
        "url": "https://ahgp.org/il/franklin/bcd1921-136.JPG"
      }
    ]
  },
  {
    "address": "904 S Public Square",
    "side": "South",
    "name": "J V Walker & Sons",
    "use": "clothing and shoes; Claud Brown mngr",
    "pages": [
      {
        "label": "p. 166",
        "url": "https://ahgp.org/il/franklin/bcd1921-166.JPG"
      }
    ]
  },
  {
    "address": "906 S Public Square",
    "side": "South",
    "name": "C E Seeber",
    "use": "dry goods etc",
    "pages": [
      {
        "label": "p. 155",
        "url": "https://ahgp.org/il/franklin/bcd1921-155.JPG"
      }
    ]
  },
  {
    "address": "McCreery bldg",
    "side": "Southeast corner",
    "name": "Alvis & Alvis (E C Alvis and W H Alvis)",
    "use": "physicians and surgeons",
    "pages": [
      {
        "label": "p. 103",
        "url": "https://ahgp.org/il/franklin/bcd1921-103.JPG"
      }
    ]
  },
  {
    "address": "McCreery bldg SE Public Square",
    "side": "Southeast corner",
    "name": "Burkitt-Kimmel Abstract Co",
    "use": "W F Burkitt pres",
    "pages": [
      {
        "label": "p. 109",
        "url": "https://ahgp.org/il/franklin/bcd1921-109.JPG"
      }
    ]
  },
  {
    "address": "residence same",
    "side": "Southeast corner",
    "name": "John Cleveland",
    "use": "janitor Hippodrome Theater",
    "pages": [
      {
        "label": "p. 112",
        "url": "https://ahgp.org/il/franklin/bcd1921-112.JPG"
      }
    ]
  },
  {
    "address": "McCreery Basement, phone 161",
    "side": "Southeast corner",
    "name": "The Paris French Dry Cleaners",
    "use": "dry cleaners; J J Vessels and J J Todd props; basement, phone 161",
    "pages": [
      {
        "label": "p. 117",
        "url": "https://ahgp.org/il/franklin/bcd1921-117.JPG"
      },
      {
        "label": "p. 148",
        "url": "https://ahgp.org/il/franklin/bcd1921-148.JPG"
      },
      {
        "label": "p. 165",
        "url": "https://ahgp.org/il/franklin/bcd1921-165.jpg"
      }
    ]
  },
  {
    "address": "McCreery bldg SE corner Public Square",
    "side": "Southeast corner",
    "name": "Hippodrome Theater",
    "use": "Benton Amusement Co props",
    "pages": [
      {
        "label": "p. 127",
        "url": "https://ahgp.org/il/franklin/bcd1921-127.JPG"
      }
    ]
  },
  {
    "address": "McCreery bldg SE Public Square",
    "side": "Southeast corner",
    "name": "Jeds Cafe",
    "use": "Jed Hough prop",
    "pages": [
      {
        "label": "p. 130",
        "url": "https://ahgp.org/il/franklin/bcd1921-130.JPG"
      }
    ]
  },
  {
    "address": "McCreery bldg",
    "side": "Southeast corner",
    "name": "Herman Levin",
    "use": "shoes and shoe repair",
    "pages": [
      {
        "label": "p. 135",
        "url": "https://ahgp.org/il/franklin/bcd1921-135.JPG"
      }
    ]
  },
  {
    "address": "McCreery bldg",
    "side": "Southeast corner",
    "name": "R C Maddox",
    "use": "barber",
    "pages": [
      {
        "label": "p. 139",
        "url": "https://ahgp.org/il/franklin/bcd1921-139.JPG"
      }
    ]
  },
  {
    "address": "McCreery bldg",
    "side": "Southeast corner",
    "name": "H E Potter",
    "use": "barber",
    "pages": [
      {
        "label": "p. 150",
        "url": "https://ahgp.org/il/franklin/bcd1921-150.JPG"
      }
    ]
  },
  {
    "address": "McCreery bldg",
    "side": "Southeast corner",
    "name": "Wm C Simpson",
    "use": "barber",
    "pages": [
      {
        "label": "p. 157",
        "url": "https://ahgp.org/il/franklin/bcd1921-157.JPG"
      }
    ]
  },
  {
    "address": "McCreery bldg",
    "side": "Southeast corner",
    "name": "Leonard Smith",
    "use": "barber",
    "pages": [
      {
        "label": "p. 158",
        "url": "https://ahgp.org/il/franklin/bcd1921-158.JPG"
      }
    ]
  },
  {
    "address": "SE Public Square McCreery bldg",
    "side": "Southeast corner",
    "name": "Wiley Whittington",
    "use": "shoe shine parlor",
    "pages": [
      {
        "label": "p. 169",
        "url": "https://ahgp.org/il/franklin/bcd1921-169.JPG"
      }
    ]
  },
  {
    "address": "1101 Public Square",
    "side": "East",
    "name": "W E Campbell",
    "use": "hardware, stoves and furniture",
    "pages": [
      {
        "label": "p. 110",
        "url": "https://ahgp.org/il/franklin/bcd1921-110.JPG"
      }
    ]
  },
  {
    "address": "1102 E Public Square",
    "side": "East",
    "name": "McEndree Bros (Louis and Francis McEndree)",
    "use": "soft drinks",
    "pages": [
      {
        "label": "p. 138",
        "url": "https://ahgp.org/il/franklin/bcd1921-138.JPG"
      }
    ]
  },
  {
    "address": "1103 E Public Square",
    "side": "East",
    "name": "Mercantile Bank and Trust Co",
    "use": "A N Webb pres, N S Helm cashier",
    "pages": [
      {
        "label": "p. 141",
        "url": "https://ahgp.org/il/franklin/bcd1921-141.JPG"
      }
    ]
  },
  {
    "address": "E Public Square (no number printed)",
    "side": "East",
    "name": "A N Webb & Co (A N Webb and J H Ulrich)",
    "use": "real estate and insurance; over Mercantile Bank and Trust Co",
    "pages": [
      {
        "label": "p. 167",
        "url": "https://ahgp.org/il/franklin/bcd1921-167.JPG"
      }
    ]
  },
  {
    "address": "1105 E Public Square",
    "side": "East",
    "name": "F E Prindle",
    "use": "grocer",
    "pages": [
      {
        "label": "p. 151",
        "url": "https://ahgp.org/il/franklin/bcd1921-151.JPG"
      }
    ]
  },
  {
    "address": "1106 E Public Square",
    "side": "East",
    "name": "Harts (Dr) Drug Store",
    "use": "Dr J O Hart prop",
    "pages": [
      {
        "label": "p. 125",
        "url": "https://ahgp.org/il/franklin/bcd1921-125.JPG"
      }
    ]
  },
  {
    "address": "1107½ E Public Square",
    "side": "East",
    "name": "G N Lampley",
    "use": "dry cleaning",
    "pages": [
      {
        "label": "p. 134",
        "url": "https://ahgp.org/il/franklin/bcd1921-134.JPG"
      }
    ]
  },
  {
    "address": "1107½ E Public Square",
    "side": "East",
    "name": "W Clark Phillips",
    "use": "job printer",
    "pages": [
      {
        "label": "p. 149",
        "url": "https://ahgp.org/il/franklin/bcd1921-149.JPG"
      }
    ]
  },
  {
    "address": "1108 E Public Square",
    "side": "East",
    "name": "Benton State Bank",
    "use": "Robt R Ward pres, Carl Burkhart cashier",
    "pages": [
      {
        "label": "p. 106",
        "url": "https://ahgp.org/il/franklin/bcd1921-106.JPG"
      }
    ]
  },
  {
    "address": "1108½ E Public Square",
    "side": "East",
    "name": "Franklin County Mining Co",
    "use": "J M Seymour pres",
    "pages": [
      {
        "label": "p. 120",
        "url": "https://ahgp.org/il/franklin/bcd1921-120.JPG"
      }
    ]
  },
  {
    "address": "1201 E Public Square (Swafford bldg)",
    "side": "East",
    "name": "H & M Store (The)",
    "use": "L C Hochman prop, clothing and mens furnishings",
    "pages": [
      {
        "label": "p. 127",
        "url": "https://ahgp.org/il/franklin/bcd1921-127.JPG"
      }
    ]
  },
  {
    "address": "4 Swafford apts",
    "side": "East",
    "name": "Mrs Anna Johnson",
    "use": "residence",
    "pages": [
      {
        "label": "p. 130",
        "url": "https://ahgp.org/il/franklin/bcd1921-130.JPG"
      }
    ]
  },
  {
    "address": "8 S Swafford Apts",
    "side": "East",
    "name": "Mrs Jennie Reed",
    "use": "residence",
    "pages": [
      {
        "label": "p. 152",
        "url": "https://ahgp.org/il/franklin/bcd1921-152.JPG"
      }
    ]
  },
  {
    "address": "15 Swafford Apts",
    "side": "East",
    "name": "Mrs E H Swafford",
    "use": "residence",
    "pages": [
      {
        "label": "p. 161",
        "url": "https://ahgp.org/il/franklin/bcd1921-161.JPG"
      }
    ]
  },
  {
    "address": "1202 E Public Square",
    "side": "East",
    "name": "Swafford Apartments",
    "use": "apartments, 2nd floor Swafford bldg",
    "pages": [
      {
        "label": "p. 161",
        "url": "https://ahgp.org/il/franklin/bcd1921-161.JPG"
      }
    ]
  },
  {
    "address": "1203 E Public Square",
    "side": "East",
    "name": "Burkhart Shoe Store",
    "use": "Jean Burkhart prop",
    "pages": [
      {
        "label": "p. 109",
        "url": "https://ahgp.org/il/franklin/bcd1921-109.JPG"
      }
    ]
  },
  {
    "address": "1204 E Public Square",
    "side": "East",
    "name": "Benton Building and Loan Assn",
    "use": "W W McCreery pres, W B Martin secy",
    "pages": [
      {
        "label": "p. 106",
        "url": "https://ahgp.org/il/franklin/bcd1921-106.JPG"
      }
    ]
  },
  {
    "address": "1204 E Public Square",
    "side": "East",
    "name": "Benton Commercial Club",
    "use": "R R Ward pres, Mack McCreery secy",
    "pages": [
      {
        "label": "p. 106",
        "url": "https://ahgp.org/il/franklin/bcd1921-106.JPG"
      }
    ]
  },
  {
    "address": "1204 E Public Square",
    "side": "East",
    "name": "Martin W B & Co (W B Martin and Mack McCreery)",
    "use": "abstracts, loans, insurance and real estate",
    "pages": [
      {
        "label": "p. 140",
        "url": "https://ahgp.org/il/franklin/bcd1921-140.JPG"
      }
    ]
  },
  {
    "address": "1204½ E Public Square",
    "side": "East",
    "name": "Wm A McKee",
    "use": "dentist",
    "pages": [
      {
        "label": "p. 139",
        "url": "https://ahgp.org/il/franklin/bcd1921-139.JPG"
      }
    ]
  },
  {
    "address": "1205 E Public Square",
    "side": "East",
    "name": "Metropolitan Candy Co",
    "use": "T Bastas prop",
    "pages": [
      {
        "label": "p. 141",
        "url": "https://ahgp.org/il/franklin/bcd1921-141.JPG"
      }
    ]
  },
  {
    "address": "1206 E Public Square",
    "side": "East",
    "name": "Percy Epstein",
    "use": "shoes and hosiery",
    "pages": [
      {
        "label": "p. 118",
        "url": "https://ahgp.org/il/franklin/bcd1921-118.JPG"
      }
    ]
  },
  {
    "address": "1207 E Public Square",
    "side": "East",
    "name": "Hudson Hotel",
    "use": "hotel, Walter C Groverman prop",
    "pages": [
      {
        "label": "p. 123",
        "url": "https://ahgp.org/il/franklin/bcd1921-123.JPG"
      },
      {
        "label": "p. 128",
        "url": "https://ahgp.org/il/franklin/bcd1921-128.JPG"
      }
    ]
  }
];
