/**
 * Historical Photos File — Courthouse Records Room.
 * To add an item, place its image under public/ and append an entry to HISTORICAL_PHOTOS.
 * The gallery, filters, search, and lightbox are generated from this list.
 * Use only verified archival images; do not present illustrated likenesses as historical photographs.
 */
export const PHOTO_CATEGORIES = ['Square & Courthouse', 'Aerials & Maps', 'Vintage Ads', 'People & Families'] as const;
export type PhotoCategory = (typeof PHOTO_CATEGORIES)[number];

export interface ArchiveSource {
  label: string;
  /** Omitted when the original is a physical or offline record with no known online copy. */
  url?: string;
}

export interface HistoricalPhoto {
  id: string;
  title: string;
  category: PhotoCategory;
  date: string;
  caption: string;
  /** Path relative to public/. */
  image: string;
  sources: ArchiveSource[];
}

export const HISTORICAL_PHOTOS: HistoricalPhoto[] = [
  {
    "id": "courthouse-1912-prospects",
    "title": "Franklin County Courthouse",
    "category": "Square & Courthouse",
    "date": "1912",
    "caption": "“Franklin County Court House, Benton”: elevated three-quarter view showing the lawn, straight concrete perimeter sidewalk and perpendicular entry walks, and young lawn trees.",
    "image": "archival/courthouse-1912-prospects.webp",
    "sources": [
      {
        "label": "Prospects of Franklin County, Illinois (1912), p. 32",
        "url": "https://archive.org/details/prospectsoffrank00comm"
      }
    ]
  },
  {
    "id": "ward-building-street-scene-1912",
    "title": "Ward Building and South Side street scene",
    "category": "Square & Courthouse",
    "date": "1912",
    "caption": "“A Street Scene in Benton Today”: the 3-story Ward Building with its carved WARD BUILDING band, round 3rd-floor bullseye window and corbeled cornice, and the neighboring South Side storefronts with sidewalk canopies.",
    "image": "archival/ward-building-street-scene-1912.webp",
    "sources": [
      {
        "label": "Prospects of Franklin County, Illinois (1912), PDF p. 4",
        "url": "https://archive.org/details/prospectsoffrank00comm"
      }
    ]
  },
  {
    "id": "first-national-bank-1920s",
    "title": "First National Bank Building",
    "category": "Square & Courthouse",
    "date": "1920s",
    "caption": "The First National Bank Building in the 1920s, draped in bunting with Model Ts parked around the Square (1991 Sesquicentennial book).",
    "image": "archival/first-national-bank-1920s.webp",
    "sources": [
      {
        "label": "Benton Sesquicentennial book (1991), p. 87, photographed at Benton Public Library"
      }
    ]
  },
  {
    "id": "courthouse-1916",
    "title": "Franklin County Courthouse postcard",
    "category": "Square & Courthouse",
    "date": "1916",
    "caption": "Postcard view of the Franklin County Courthouse, with the globe entrance lamps. The 1916 date comes from the hosting gallery’s caption.",
    "image": "archival/courthouse-1916.webp",
    "sources": [
      {
        "label": "Genealogy Trails, Franklin County postcards",
        "url": "https://genealogytrails.com/ill/franklin/postcards.html"
      }
    ]
  },
  {
    "id": "hotel-mccreery-post-office-1912",
    "title": "Hotel McCreery and Post Office",
    "category": "Square & Courthouse",
    "date": "1912",
    "caption": "Predecessor on this site: “Hotel McCreery, Benton”, the 3-story U-shaped brick courtyard block with the POST OFFICE in its center bay. It burned before November 1915 and the site was later rebuilt as the Capitol Theatre.",
    "image": "archival/hotel-mccreery-post-office-1912.webp",
    "sources": [
      {
        "label": "Prospects of Franklin County, Illinois (1912), p. 36",
        "url": "https://archive.org/details/prospectsoffrank00comm"
      }
    ]
  },
  {
    "id": "capitol-theatre-exterior-1924",
    "title": "Capitol Theatre exterior",
    "category": "Square & Courthouse",
    "date": "1924",
    "caption": "Exterior of the Capitol Theatre, showing the “Capitol Theatre” marquee.",
    "image": "archival/capitol-theatre-exterior-1924.webp",
    "sources": [
      {
        "label": "Cinema Treasures, Capitol Theatre photo gallery",
        "url": "https://www.cinematreasures.org/theaters/12204/photos"
      }
    ]
  },
  {
    "id": "hart-williams-1912-prospects",
    "title": "Hart and Williams",
    "category": "Square & Courthouse",
    "date": "1912",
    "caption": "“Hart and Williams”: corner view of the 2-story dark brick Hart Building with three wide Chicago-style upper window bays and striped awnings.",
    "image": "archival/hart-williams-1912-prospects.webp",
    "sources": [
      {
        "label": "Prospects of Franklin County, Illinois (1912), p. 42",
        "url": "https://archive.org/details/prospectsoffrank00comm"
      }
    ]
  },
  {
    "id": "south-main-street-paving-1912",
    "title": "South Main Street paving",
    "category": "Square & Courthouse",
    "date": "1912",
    "caption": "“South Main Street, Benton (Paving)”: looking north up South Main to the Courthouse south entrance and south lawn, with the tall flagpole right of the entrance.",
    "image": "archival/south-main-street-paving-1912.webp",
    "sources": [
      {
        "label": "Prospects of Franklin County, Illinois (1912), p. 36",
        "url": "https://archive.org/details/prospectsoffrank00comm"
      }
    ]
  },
  {
    "id": "courthouse-1875-postcard-1915",
    "title": "“Court House, Benton, Ill.” postcard",
    "category": "Square & Courthouse",
    "date": "Mailed August 4, 1915",
    "caption": "Vintage postcard titled “Court House, Benton, Ill.”, showing the brick courthouse and horse-drawn wagons along the street. Mailed from Benton on August 4, 1915.",
    "image": "archival/courthouse-1875-postcard-1915.webp",
    "sources": [
      {
        "label": "VCU Libraries, James F. Stubbins postcard collection, front (stu/948)",
        "url": "https://scholarscompass.vcu.edu/stu/948"
      },
      {
        "label": "VCU Libraries, reverse (stu/947)",
        "url": "https://scholarscompass.vcu.edu/stu/947"
      }
    ]
  },
  {
    "id": "courthouse-1874",
    "title": "Early view of the Franklin County Courthouse",
    "category": "Square & Courthouse",
    "date": "Date unknown",
    "caption": "Early archival photograph of the Franklin County Courthouse, built in 1874–75.",
    "image": "archival/courthouse-1874.webp",
    "sources": [
      {
        "label": "Benton Sesquicentennial book (1991), photographed at Benton Public Library"
      }
    ]
  },
  {
    "id": "warren-burkett-1912",
    "title": "Warren and Burkett building",
    "category": "Square & Courthouse",
    "date": "1912",
    "caption": "“Warren and Burkett”: 2-story corner commercial block with a wraparound post-supported sidewalk canopy, stepped parapet, and projecting 2nd-floor bay windows.",
    "image": "archival/warren-burkett-1912.webp",
    "sources": [
      {
        "label": "Prospects of Franklin County, Illinois (1912), p. 42",
        "url": "https://archive.org/details/prospectsoffrank00comm"
      }
    ]
  },
  {
    "id": "hart-building-1912",
    "title": "Hart Building / Nolen Mercantile",
    "category": "Square & Courthouse",
    "date": "1912",
    "caption": "Hart Building / Nolen Mercantile, 1912: front elevation of the 2-story, 3-bay brick block.",
    "image": "archival/hart-building-1912.webp",
    "sources": [
      {
        "label": "Benton Sesquicentennial book (1991), p. 108, photographed at Benton Public Library"
      }
    ]
  },
  {
    "id": "capitol-theatre",
    "title": "Capitol Theatre matinee crowd",
    "category": "Square & Courthouse",
    "date": "c. 1920s",
    "caption": "Archival photograph of the Capitol Theatre, with a matinee crowd outside.",
    "image": "archival/capitol-theatre.webp",
    "sources": [
      {
        "label": "Benton Sesquicentennial book (1991), p. 61, photographed at Benton Public Library"
      }
    ]
  },
  {
    "id": "nw-square-webster-1880s",
    "title": "Northwest corner and Webster’s Drug Store",
    "category": "Square & Courthouse",
    "date": "1880s–1890s",
    "caption": "Earlier on this northwest corner: wooden false-front shops, including Webster’s Drug Store, overlooking the unpaved Square.",
    "image": "archival/nw-square-webster-1880s.webp",
    "sources": [
      {
        "label": "Historic Benton scrapbook photograph, Benton Public Library collection (project copy)"
      }
    ]
  },
  {
    "id": "west-main-from-square-snow",
    "title": "West Main from the Square in winter",
    "category": "Square & Courthouse",
    "date": "Date unknown",
    "caption": "Looking down West Main from the Benton Public Square, winter postcard",
    "image": "archival/west-main-from-square-snow.webp",
    "sources": [
      {
        "label": "Historic winter postcard “West Main St., Benton, Ill.” (project copy; original online source not recorded)"
      }
    ]
  },
  {
    "id": "benton-square-aerial-1938",
    "title": "Aerial view of Benton Public Square",
    "category": "Aerials & Maps",
    "date": "July 6, 1938",
    "caption": "July 6, 1938 aerial photograph of the Public Square and the courthouse, north-up. 1938 aerial reference evidence (not 1925): used for roof footprints, alleys, and the blocks around the Square.",
    "image": "archival/benton-square-aerial-1938.webp",
    "sources": [
      {
        "label": "ISGS Illinois Historical Aerial Photographs (ILHAP), frame BGM-1-99, 750 dpi — 1938 reference, not 1925",
        "url": "https://chf.isgs.illinois.edu/webdocs/ilhap/county/j_franklin.html"
      },
      {
        "label": "Illinois Digital Archives, Franklin County aerial photographs, July 1938",
        "url": "https://www.idaillinois.org/digital/collection/isgs/id/71"
      }
    ]
  },
  {
    "id": "benton-downtown-aerial-1938-wide",
    "title": "Wide aerial view of downtown Benton",
    "category": "Aerials & Maps",
    "date": "July 6, 1938",
    "caption": "July 6, 1938 wide aerial view of downtown Benton, with the Public Square near the center and the East Main corridor. 1938 aerial reference evidence (not 1925).",
    "image": "archival/benton-downtown-aerial-1938-wide.webp",
    "sources": [
      {
        "label": "ISGS Illinois Historical Aerial Photographs (ILHAP), frame BGM-1-99, 750 dpi — 1938 reference, not 1925",
        "url": "https://chf.isgs.illinois.edu/webdocs/ilhap/county/j_franklin.html"
      },
      {
        "label": "Illinois Digital Archives, Franklin County aerial photographs, July 1938",
        "url": "https://www.idaillinois.org/digital/collection/isgs/id/71"
      }
    ]
  },
  {
    "id": "courthouse-wpa-1941-basement",
    "title": "Courthouse plan: basement",
    "category": "Aerials & Maps",
    "date": "1941",
    "caption": "Measured floor plan: Basement (Junk Room, Toilet, Furnace Room). The WPA notes no material changes were ever made to the building.",
    "image": "archival/courthouse-wpa-1941-basement.webp",
    "sources": [
      {
        "label": "WPA, Inventory of the County Archives of Illinois, No. 28: Franklin County (1941), p. 87",
        "url": "https://archive.org/details/inventoryofcount281941illi"
      }
    ]
  },
  {
    "id": "courthouse-wpa-1941-first-floor",
    "title": "Courthouse plan: first floor",
    "category": "Aerials & Maps",
    "date": "1941",
    "caption": "Measured floor plan: First Floor, with the north–south central hall, county offices and vaults, and the twin spiral stairs at the south entrance.",
    "image": "archival/courthouse-wpa-1941-first-floor.webp",
    "sources": [
      {
        "label": "WPA, Inventory of the County Archives of Illinois, No. 28: Franklin County (1941), p. 88",
        "url": "https://archive.org/details/inventoryofcount281941illi"
      }
    ]
  },
  {
    "id": "courthouse-wpa-1941-second-floor",
    "title": "Courthouse plan: second floor",
    "category": "Aerials & Maps",
    "date": "1941",
    "caption": "Measured floor plan: Second Floor, with the central Court Room, jurors’ rooms, and Judges’ Room.",
    "image": "archival/courthouse-wpa-1941-second-floor.webp",
    "sources": [
      {
        "label": "WPA, Inventory of the County Archives of Illinois, No. 28: Franklin County (1941), p. 89",
        "url": "https://archive.org/details/inventoryofcount281941illi"
      }
    ]
  },
  {
    "id": "courthouse-wpa-1941-attic-mezzanine",
    "title": "Courthouse plan: attic and mezzanine",
    "category": "Aerials & Maps",
    "date": "1941",
    "caption": "Measured floor plan: Attic and the Highway Commissioner’s Office mezzanine in the south entrance tower.",
    "image": "archival/courthouse-wpa-1941-attic-mezzanine.webp",
    "sources": [
      {
        "label": "WPA, Inventory of the County Archives of Illinois, No. 28: Franklin County (1941), p. 90",
        "url": "https://archive.org/details/inventoryofcount281941illi"
      }
    ]
  },
  {
    "id": "sanborn-1925-square",
    "title": "September 1925 Sanborn map of the Public Square",
    "category": "Aerials & Maps",
    "date": "September 1925",
    "caption": "Sanborn fire insurance map of Benton Public Square, with the Courthouse centered and all four sides visible.",
    "image": "refs/sanborn-1925-square-crop.jpg",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9875a8d0-159c-0139-75b2-02d0d7bfd6e4-3"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet2",
    "title": "September 1925 Sanborn map, full Sheet 2",
    "category": "Aerials & Maps",
    "date": "September 1925",
    "caption": "Complete Sheet 2 of the September 1925 Sanborn map, covering the Public Square and surrounding blocks.",
    "image": "archival/gallery/sanborn-1925-sheet2.webp",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9875a8d0-159c-0139-75b2-02d0d7bfd6e4-3"
      }
    ]
  },
  {
    "id": "sanborn-1925-index",
    "title": "September 1925 Sanborn map index",
    "category": "Aerials & Maps",
    "date": "September 1925",
    "caption": "Sheet 1, the index to the September 1925 Sanborn map of Benton.",
    "image": "archival/gallery/sanborn-1925-index.webp",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, September 1925, Sheet 1 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9875a8d0-159c-0139-75b2-02d0d7bfd6e4-3"
      }
    ]
  },
  {
    "id": "sanborn-1925-north",
    "title": "September 1925 Sanborn map: north side",
    "category": "Aerials & Maps",
    "date": "September 1925",
    "caption": "Detail of the north side of Benton Public Square from the September 1925 Sanborn map.",
    "image": "archival/gallery/sanborn-1925-north.webp",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9875a8d0-159c-0139-75b2-02d0d7bfd6e4-3"
      }
    ]
  },
  {
    "id": "sanborn-1925-east",
    "title": "September 1925 Sanborn map: east side",
    "category": "Aerials & Maps",
    "date": "September 1925",
    "caption": "Detail of the east side of Benton Public Square from the September 1925 Sanborn map.",
    "image": "archival/gallery/sanborn-1925-east.webp",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9875a8d0-159c-0139-75b2-02d0d7bfd6e4-3"
      }
    ]
  },
  {
    "id": "sanborn-1925-south",
    "title": "September 1925 Sanborn map: south side",
    "category": "Aerials & Maps",
    "date": "September 1925",
    "caption": "Detail of the south side of Benton Public Square from the September 1925 Sanborn map.",
    "image": "archival/gallery/sanborn-1925-south.webp",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9875a8d0-159c-0139-75b2-02d0d7bfd6e4-3"
      }
    ]
  },
  {
    "id": "sanborn-1925-west",
    "title": "September 1925 Sanborn map: west side",
    "category": "Aerials & Maps",
    "date": "September 1925",
    "caption": "Detail of the west side of Benton Public Square from the September 1925 Sanborn map.",
    "image": "archival/gallery/sanborn-1925-west.webp",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9875a8d0-159c-0139-75b2-02d0d7bfd6e4-3"
      }
    ]
  },
  {
    "id": "sanborn-1925-courthouse",
    "title": "September 1925 Sanborn map: Courthouse",
    "category": "Aerials & Maps",
    "date": "September 1925",
    "caption": "Detail of the Franklin County Courthouse and its grounds on the September 1925 Sanborn map.",
    "image": "archival/gallery/sanborn-1925-courthouse.webp",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9875a8d0-159c-0139-75b2-02d0d7bfd6e4-3"
      }
    ]
  },
  {
    "id": "sanborn-1894",
    "title": "April 1894 Sanborn map of the original town",
    "category": "Aerials & Maps",
    "date": "April 1894",
    "caption": "Photograph of the framed April 1894 Sanborn-Perris map of Benton’s original town, taken at Benton Public Library. This map shows April 1894, not 1925.",
    "image": "archival/gallery/sanborn-1894.webp",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, April 1894",
        "url": "https://www.loc.gov/item/sanborn01733_001/"
      }
    ]
  },
  {
    "id": "sanborn-1900",
    "title": "July 1900 Sanborn map of the Square",
    "category": "Aerials & Maps",
    "date": "July 1900",
    "caption": "Public Square detail from the July 1900 Sanborn map, Sheet 2. This map shows July 1900, not 1925.",
    "image": "archival/gallery/sanborn-1900.webp",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, July 1900",
        "url": "https://www.loc.gov/item/sanborn01733_002/"
      }
    ]
  },
  {
    "id": "sanborn-1910",
    "title": "June 1910 Sanborn map of the Square",
    "category": "Aerials & Maps",
    "date": "June 1910",
    "caption": "Public Square detail from the June 1910 Sanborn map, Sheet 2. This map shows June 1910, not 1925.",
    "image": "archival/gallery/sanborn-1910.webp",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, June 1910",
        "url": "https://digital.library.illinois.edu/items/bf7062a0-c451-0133-1d17-0050569601ca-c"
      }
    ]
  },
  {
    "id": "sanborn-1915",
    "title": "November 1915 Sanborn map of the Square",
    "category": "Aerials & Maps",
    "date": "November 1915",
    "caption": "Public Square detail from the November 1915 Sanborn map, Sheet 3. This map shows November 1915, not 1925.",
    "image": "archival/gallery/sanborn-1915.webp",
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, November 1915",
        "url": "https://www.loc.gov/item/sanborn01733_004/"
      }
    ]
  },
  {
    "id": "scarab-1925-p107",
    "title": "Hardware and drugstore advertisements",
    "category": "Vintage Ads",
    "date": "1925",
    "caption": "Abney Drug Co., northeast corner of the Square, and other local advertisements.",
    "image": "archival/gallery/scarab-1925-p107.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1925), p. 107",
        "url": "https://archive.org/details/1925-bchs-yearbook/page/107/mode/1up"
      }
    ]
  },
  {
    "id": "scarab-1925-p109",
    "title": "First National Bank and W. E. Campbell advertisements",
    "category": "Vintage Ads",
    "date": "1925",
    "caption": "First National Bank, W. E. Campbell hardware and furniture, Vise’s, and other local advertisements.",
    "image": "archival/gallery/scarab-1925-p109.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1925), p. 109",
        "url": "https://archive.org/details/1925-bchs-yearbook/page/109/mode/1up"
      }
    ]
  },
  {
    "id": "scarab-1925-p113",
    "title": "Professional advertisements",
    "category": "Vintage Ads",
    "date": "1925",
    "caption": "Advertisements for Benton attorneys, dentists, and other professionals, including offices in the First National Bank Building.",
    "image": "archival/gallery/scarab-1925-p113.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1925), p. 113",
        "url": "https://archive.org/details/1925-bchs-yearbook/page/113/mode/1up"
      }
    ]
  },
  {
    "id": "scarab-1925-p133",
    "title": "Capitol and Star Theatre advertisements",
    "category": "Vintage Ads",
    "date": "1925",
    "caption": "Reid, Yemm and Hayes Theatres advertised the Capitol and Star theatres; Will Keigley is named as manager beneath the Star listing.",
    "image": "archival/gallery/scarab-1925-p133.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1925), p. 133",
        "url": "https://archive.org/details/1925-bchs-yearbook/page/133/mode/1up"
      }
    ]
  },
  {
    "id": "hart-and-hart-ad-1918",
    "title": "Hart & Hart, Lawyers advertisement",
    "category": "Vintage Ads",
    "date": "1918",
    "caption": "Hart & Hart, Lawyers — Hart Building, West Side of Square, Benton, Illinois.",
    "image": "archival/ads/hart-and-hart-ad-1918.webp",
    "sources": [
      {
        "label": "Benton Township High School Yearbook (1918), p. 79 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "first-national-bank-ad-1920",
    "title": "First National Bank advertisement",
    "category": "Vintage Ads",
    "date": "1920",
    "caption": "First National Bank — Capital, Surplus and Undivided Profits $250,000.00; lists officers (W. W. McFall, Pres.; Geo. A. Powers, Cashier) and directors.",
    "image": "archival/ads/first-national-bank-ad-1920.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1920), p. 83 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "rea-bros-realty-ad-1920",
    "title": "Rea Bros. Realty Co. advertisement",
    "category": "Vintage Ads",
    "date": "1920",
    "caption": "Rea Bros. Realty Co., Real Estate and General Insurance, 301 North Side Square, Benton, Illinois.",
    "image": "archival/ads/rea-bros-realty-ad-1920.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1920), p. 72 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "mcfall-hardware-ad-1919",
    "title": "McFall Hardware Company advertisement",
    "category": "Vintage Ads",
    "date": "1919",
    "caption": "McFall Hardware Company, North Side Square, demonstrating Edison’s New Diamond Disc Machine (“Music’s Recreation”).",
    "image": "archival/ads/mcfall-hardware-ad-1919.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1919), p. 86 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "brownings-book-store-ad-1918",
    "title": "Browning’s Book Store advertisement",
    "category": "Vintage Ads",
    "date": "1918",
    "caption": "Browning’s Book Store, West Side Square — School Supplies, Magazines, Fine Stationery, Spaulding Athletic Goods.",
    "image": "archival/ads/brownings-book-store-ad-1918.webp",
    "sources": [
      {
        "label": "Benton Township High School Yearbook (1918), p. 87 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "metropolitan-candy-ad-1920",
    "title": "Metropolitan Candy Company advertisement",
    "category": "Vintage Ads",
    "date": "1920",
    "caption": "Metropolitan Candy Company, East Side of Square — “The Only Confectionery In Town For Home Made Candies.”",
    "image": "archival/ads/metropolitan-candy-ad-1920.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1920), p. 77 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "mercantile-bank-ad-1919",
    "title": "Mercantile Bank & Trust Company advertisement",
    "category": "Vintage Ads",
    "date": "1919",
    "caption": "Mercantile Bank & Trust Company, Benton, Illinois — “Plant Your Dollars in This Institution of Finance and Cultivate Your Account.”",
    "image": "archival/ads/mercantile-bank-ad-1919.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1919), p. 95 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "campbell-hardware-ad-1919",
    "title": "Campbell Hardware Co. advertisement",
    "category": "Vintage Ads",
    "date": "1919",
    "caption": "Campbell Hardware Co., Phone 37 — “Big Furniture Room on E. Main St.; Hardware Room S. E. Cor. Public Square.”",
    "image": "archival/ads/campbell-hardware-ad-1919.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1919), p. 98 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "pope-mcreynolds-ad-1919",
    "title": "Pope & McReynolds advertisement",
    "category": "Vintage Ads",
    "date": "1919",
    "caption": "Pope & McReynolds (forerunner to George McReynolds on the South Side Square) — King Quality Shoes, Shymanski Clothes, Star Brand Hats.",
    "image": "archival/ads/pope-mcreynolds-ad-1919.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1919), p. 90 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "jackson-saddlery-ad-1920",
    "title": "A. D. Jackson Saddlery Company advertisement",
    "category": "Vintage Ads",
    "date": "1920",
    "caption": "A. D. Jackson Saddlery Company (“1855 — 65 Years — 1920”) — Harness, Saddles, Collars, Auto/Steamer/Carriage Robes, Horse Blankets.",
    "image": "archival/ads/jackson-saddlery-ad-1920.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1920), p. 65 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "ellis-wilson-jewelers-ad-1920",
    "title": "Ellis and Wilson jewelers advertisement",
    "category": "Vintage Ads",
    "date": "1920",
    "caption": "Ellis and Wilson, “The Up-to-date Jewelers and Opticians” (O. Q. Wilson’s earlier Benton jewelry and optical partnership).",
    "image": "archival/ads/ellis-wilson-jewelers-ad-1920.webp",
    "sources": [
      {
        "label": "The Scarab (Benton Township High School Yearbook, 1920), p. 67 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "franklin-county-abstract-ward-ad-1916",
    "title": "Franklin County Abstract Co. advertisement",
    "category": "Vintage Ads",
    "date": "1916",
    "caption": "Franklin County Abstract Co., Ward Building, Room 33 — one of the many law and abstract offices housed upstairs in the Ward Building.",
    "image": "archival/ads/franklin-county-abstract-ward-ad-1916.webp",
    "sources": [
      {
        "label": "The Notneb (Benton Township High School Yearbook, 1916), p. 96 — photographed at Benton Public Library",
        "url": "https://www.bentonlibrary.com/genealogy/old-yearbooks/benton-consolidated-high-school/"
      }
    ]
  },
  {
    "id": "period-cocacola-1923",
    "title": "Coca-Cola — 1923",
    "category": "Vintage Ads",
    "date": "1923-07",
    "caption": "Coca-Cola ad 1923-07. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/cocacola-1923.jpg",
    "sources": [
      {
        "label": "Coca-Cola ad 1923-07 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Coca-Cola_ad_1923-07.png"
      }
    ]
  },
  {
    "id": "period-cocacola-1924-policeman",
    "title": "Coca-Cola — 1924",
    "category": "Vintage Ads",
    "date": "1924-04",
    "caption": "Coca-Cola ad 1924-04. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/cocacola-1924-policeman.jpg",
    "sources": [
      {
        "label": "Coca-Cola ad 1924-04 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Coca-Cola_ad_1924-04.png"
      }
    ]
  },
  {
    "id": "period-cocacola-1925-sundblom",
    "title": "Coca-Cola — 1925",
    "category": "Vintage Ads",
    "date": "1925-11-21",
    "caption": "Sundblom-Coca Cola ad-November 21, 1925. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/cocacola-1925-sundblom.jpg",
    "sources": [
      {
        "label": "Sundblom-Coca Cola ad-November 21, 1925 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Sundblom-Coca_Cola_ad-November_21,_1925.jpg"
      }
    ]
  },
  {
    "id": "period-cocacola-1923-sodajerk",
    "title": "Coca-Cola — 1923",
    "category": "Vintage Ads",
    "date": "1923-08",
    "caption": "1924 Coca Cola newspaper ad. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/cocacola-1923-sodajerk.jpg",
    "sources": [
      {
        "label": "1924 Coca Cola newspaper ad (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:1924_Coca_Cola_newspaper_ad.png"
      }
    ]
  },
  {
    "id": "period-cocacola-1922-bignickel",
    "title": "Coca-Cola — 1922",
    "category": "Vintage Ads",
    "date": "1922",
    "caption": "Big nickel for Coca Cola. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/cocacola-1922-bignickel.jpg",
    "sources": [
      {
        "label": "Big nickel for Coca Cola (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Big_nickel_for_Coca_Cola.png"
      }
    ]
  },
  {
    "id": "period-drugstore-forhans-1925",
    "title": "Forhans — 1925",
    "category": "Vintage Ads",
    "date": "1925-06",
    "caption": "Forhan's for the Gums toothpaste advertisement, Physical Culture, June 1925. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/drugstore-forhans-1925.jpg",
    "sources": [
      {
        "label": "Forhan's for the Gums toothpaste advertisement, Physical Culture, June 1925 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Forhan%27s_for_the_Gums_toothpaste_advertisement,_Physical_Culture,_June_1925.jpg"
      }
    ]
  },
  {
    "id": "period-victrola-1923",
    "title": "Victrola — 1923",
    "category": "Vintage Ads",
    "date": "1923-11",
    "caption": "Victrola & Ernestine Schumann-Heink & Geraldine Farrar & Louise Homer, 1923. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/victrola-1923.jpg",
    "sources": [
      {
        "label": "Victrola & Ernestine Schumann-Heink & Geraldine Farrar & Louise Homer, 1923 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Victrola_%26_Ernestine_Schumann-Heink_%26_Geraldine_Farrar_%26_Louise_Homer,_1923.jpg"
      }
    ]
  },
  {
    "id": "period-victrola-1923-bands",
    "title": "Victrola — 1923",
    "category": "Vintage Ads",
    "date": "1923",
    "caption": "Victrola 1923 Popular Science ad. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/victrola-1923-bands.jpg",
    "sources": [
      {
        "label": "Victrola 1923 Popular Science ad (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Victrola_1923_Popular_Science_ad.jpg"
      }
    ]
  },
  {
    "id": "period-music-troxells-pathe-1920",
    "title": "Troxells Pathe — 1920",
    "category": "Vintage Ads",
    "date": "1920-06-10",
    "caption": "1920 - Troell's Music House - 10 Jun MC - Allentown PA. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/music-troxells-pathe-1920.jpg",
    "sources": [
      {
        "label": "1920 - Troell's Music House - 10 Jun MC - Allentown PA (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:1920_-_Troell%27s_Music_House_-_10_Jun_MC_-_Allentown_PA.jpg"
      }
    ]
  },
  {
    "id": "period-clothing-arrow-collar-1920",
    "title": "Arrow Collar — 1920",
    "category": "Vintage Ads",
    "date": "1920",
    "caption": "The Saturday evening post (1920). Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/clothing-arrow-collar-1920.jpg",
    "sources": [
      {
        "label": "The Saturday evening post (1920) (No restrictions)",
        "url": "https://commons.wikimedia.org/wiki/File:The_Saturday_evening_post_(1920)_(14598096757).jpg"
      }
    ]
  },
  {
    "id": "period-clothing-society-brand-1924",
    "title": "Society Brand — 1924",
    "category": "Vintage Ads",
    "date": "1924-05-10",
    "caption": "SocietyBrandClothesAdvertisement1924. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/clothing-society-brand-1924.jpg",
    "sources": [
      {
        "label": "SocietyBrandClothesAdvertisement1924 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:SocietyBrandClothesAdvertisement1924.png"
      }
    ]
  },
  {
    "id": "period-clothing-snellenburg-boys-1920",
    "title": "Snellenburg Boys — 1920",
    "category": "Vintage Ads",
    "date": "1920",
    "caption": "The Snellenburg Clothing Company, 1920 - Frank Xavier Leyendecker. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/clothing-snellenburg-boys-1920.jpg",
    "sources": [
      {
        "label": "The Snellenburg Clothing Company, 1920 - Frank Xavier Leyendecker (No restrictions)",
        "url": "https://commons.wikimedia.org/wiki/File:The_Snellenburg_Clothing_Company,_1920_-_Frank_Xavier_Leyendecker.jpg"
      }
    ]
  },
  {
    "id": "period-hats-lundquist-lilly-1920",
    "title": "Lundquist Lilly — 25 S",
    "category": "Vintage Ads",
    "date": "25 September 1920date QS:P571,+1920-09-2",
    "caption": "Lundquist-Lilly hat advertisement, 1920. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/hats-lundquist-lilly-1920.jpg",
    "sources": [
      {
        "label": "Lundquist-Lilly hat advertisement, 1920 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Lundquist-Lilly_hat_advertisement,_1920.jpg"
      }
    ]
  },
  {
    "id": "period-fashion-murray-milady-1920",
    "title": "Murray Milady — 11 D",
    "category": "Vintage Ads",
    "date": "11 December 1920date QS:P571,+1920-12-11",
    "caption": "Murray (Seattle shop) fashion ad 1920. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/fashion-murray-milady-1920.jpg",
    "sources": [
      {
        "label": "Murray (Seattle shop) fashion ad 1920 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Murray_(Seattle_shop)_fashion_ad_1920.jpg"
      }
    ]
  },
  {
    "id": "period-variety-blackjack-gum-1925",
    "title": "Blackjack Gum — 1925",
    "category": "Vintage Ads",
    "date": "1925",
    "caption": "Black Jack gum advertisement 1925. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/variety-blackjack-gum-1925.jpg",
    "sources": [
      {
        "label": "Black Jack gum advertisement 1925 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Black_Jack_gum_advertisement_1925.jpg"
      }
    ]
  },
  {
    "id": "period-variety-adams-gum-1920",
    "title": "Adams Gum — 1920",
    "category": "Vintage Ads",
    "date": "1920",
    "caption": "Adams California Fruit Gum advertisement 1920. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/variety-adams-gum-1920.jpg",
    "sources": [
      {
        "label": "Adams California Fruit Gum advertisement 1920 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Adams_California_Fruit_Gum_advertisement_1920.jpg"
      }
    ]
  },
  {
    "id": "period-variety-benesch-toys-1922",
    "title": "Benesch Toys — 1922",
    "category": "Vintage Ads",
    "date": "1922",
    "caption": "1922 - Benesch Furniture Company Ad - 14 Nov MC - Allentown PA. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/variety-benesch-toys-1922.jpg",
    "sources": [
      {
        "label": "1922 - Benesch Furniture Company Ad - 14 Nov MC - Allentown PA (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:1922_-_Benesch_Furniture_Company_Ad_-_14_Nov_MC_-_Allentown_PA.jpg"
      }
    ]
  },
  {
    "id": "period-hardware-disston-saws-1920",
    "title": "Disston Saws — 1920",
    "category": "Vintage Ads",
    "date": "1920-07-01",
    "caption": "Disston saw advert in American Machinist v53 n1 1920 p332. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/hardware-disston-saws-1920.jpg",
    "sources": [
      {
        "label": "Disston saw advert in American Machinist v53 n1 1920 p332 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Disston_saw_advert_in_American_Machinist_v53_n1_1920_p332.png"
      }
    ]
  },
  {
    "id": "period-hardware-klein-tools-1921",
    "title": "Klein Tools — 1921",
    "category": "Vintage Ads",
    "date": "1921",
    "caption": "Mathias Klein & Sons - Tool Bags, 1921. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/hardware-klein-tools-1921.jpg",
    "sources": [
      {
        "label": "Mathias Klein & Sons - Tool Bags, 1921 (No restrictions)",
        "url": "https://commons.wikimedia.org/wiki/File:Mathias_Klein_%26_Sons_-_Tool_Bags,_1921.jpg"
      }
    ]
  },
  {
    "id": "period-hardware-marbles-tools-1925",
    "title": "Marbles Tools — 1925",
    "category": "Vintage Ads",
    "date": "1925-06",
    "caption": "Marble's outing tools advertisement, Nature Magazine, June 1925. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/hardware-marbles-tools-1925.jpg",
    "sources": [
      {
        "label": "Marble's outing tools advertisement, Nature Magazine, June 1925 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Marble%27s_outing_tools_advertisement,_Nature_Magazine,_June_1925.jpg"
      }
    ]
  },
  {
    "id": "period-saddlery-harpham-1921",
    "title": "Harpham — 1921",
    "category": "Vintage Ads",
    "date": "1921",
    "caption": "Harpham Brothers Company : Catalogue No. 36 : Saddlery Accessories. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/saddlery-harpham-1921.jpg",
    "sources": [
      {
        "label": "Harpham Brothers Company : Catalogue No. 36 : Saddlery Accessories (Public domain (published 1921))",
        "url": "https://archive.org/details/HarphamBrosCoCatalogueNo36"
      }
    ]
  },
  {
    "id": "period-saddlery-harness-1920",
    "title": "Harness — 1920",
    "category": "Vintage Ads",
    "date": "1920",
    "caption": "Farmer's harness book. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/saddlery-harness-1920.jpg",
    "sources": [
      {
        "label": "Farmer's harness book (Public domain (published 1920))",
        "url": "https://archive.org/details/farmersharnessbo00unse"
      }
    ]
  },
  {
    "id": "period-shoes-cantilever-1923",
    "title": "Cantilever — 1923",
    "category": "Vintage Ads",
    "date": "1923-12-08",
    "caption": "Cantilever shoe advertisement, Literary Digest (1923-12-08), p39. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/shoes-cantilever-1923.jpg",
    "sources": [
      {
        "label": "Cantilever shoe advertisement, Literary Digest (1923-12-08), p39 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Cantilever_shoe_advertisement,_Literary_Digest_(1923-12-08),_p39.jpg"
      }
    ]
  },
  {
    "id": "period-shoes-endicott-johnson-1923",
    "title": "Endicott Johnson — 1923",
    "category": "Vintage Ads",
    "date": "1923",
    "caption": "Progressive dealers carry Endicott-Johnson Shoes LCCN2005689191. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/shoes-endicott-johnson-1923.jpg",
    "sources": [
      {
        "label": "Progressive dealers carry Endicott-Johnson Shoes LCCN2005689191 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Progressive_dealers_carry_Endicott-Johnson_Shoes_LCCN2005689191.jpg"
      }
    ]
  },
  {
    "id": "period-jewelry-hamilton-watch-1921",
    "title": "Hamilton Watch — 1921",
    "category": "Vintage Ads",
    "date": "1921",
    "caption": "Hamilton Watch Company Ad in 'Baltimore and Ohio Magazine', Dec 1921. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/jewelry-hamilton-watch-1921.jpg",
    "sources": [
      {
        "label": "Hamilton Watch Company Ad in 'Baltimore and Ohio Magazine', Dec 1921 (No restrictions)",
        "url": "https://commons.wikimedia.org/wiki/File:Hamilton_Watch_Company_Ad_in_%27Baltimore_and_Ohio_Magazine%27,_Dec_1921.jpg"
      }
    ]
  },
  {
    "id": "period-jewelry-valentine-optician-1920",
    "title": "Valentine Optician — 1920",
    "category": "Vintage Ads",
    "date": "1920",
    "caption": "Emery Valentine jewelry store ad. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/jewelry-valentine-optician-1920.jpg",
    "sources": [
      {
        "label": "Emery Valentine jewelry store ad (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Emery_Valentine_jewelry_store_ad.jpg"
      }
    ]
  },
  {
    "id": "period-grocery-campbells-soup-1923",
    "title": "Campbells Soup — 1923",
    "category": "Vintage Ads",
    "date": "1923",
    "caption": "Campbell Soup ad Ladies Home Journal 1923. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/grocery-campbells-soup-1923.jpg",
    "sources": [
      {
        "label": "Campbell Soup ad Ladies Home Journal 1923 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Campbell_Soup_ad_Ladies_Home_Journal_1923.png"
      }
    ]
  },
  {
    "id": "period-grocery-campbells-soup-1925",
    "title": "Campbells Soup — 1925",
    "category": "Vintage Ads",
    "date": "1925-07",
    "caption": "Campbell Soup July 1925 ad. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/grocery-campbells-soup-1925.jpg",
    "sources": [
      {
        "label": "Campbell Soup July 1925 ad (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Campbell_Soup_July_1925_ad.jpg"
      }
    ]
  },
  {
    "id": "period-grocery-maxwell-house-1921",
    "title": "Maxwell House — 1921",
    "category": "Vintage Ads",
    "date": "1921",
    "caption": "Maxwell house coffee newspaper ad 1921. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/grocery-maxwell-house-1921.jpg",
    "sources": [
      {
        "label": "Maxwell house coffee newspaper ad 1921 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Maxwell_house_coffee_newspaper_ad_1921.jpg"
      }
    ]
  },
  {
    "id": "period-grocery-kelloggs-allbran-1925",
    "title": "Kelloggs Allbran — 1925",
    "category": "Vintage Ads",
    "date": "1925-06",
    "caption": "Kellogg's All-Bran advertisement, Physical Culture, June 1925. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/grocery-kelloggs-allbran-1925.jpg",
    "sources": [
      {
        "label": "Kellogg's All-Bran advertisement, Physical Culture, June 1925 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Kellogg%27s_All-Bran_advertisement,_Physical_Culture,_June_1925.jpg"
      }
    ]
  },
  {
    "id": "period-grocery-wheatsworth-crackers-1925",
    "title": "Wheatsworth Crackers — 1925",
    "category": "Vintage Ads",
    "date": "1925-06",
    "caption": "Wheatsworth crackers advertisement, Physical Culture, June 1925. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/grocery-wheatsworth-crackers-1925.jpg",
    "sources": [
      {
        "label": "Wheatsworth crackers advertisement, Physical Culture, June 1925 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Wheatsworth_crackers_advertisement,_Physical_Culture,_June_1925.jpg"
      }
    ]
  },
  {
    "id": "period-theatre-phantom-1925",
    "title": "Phantom — 1925",
    "category": "Vintage Ads",
    "date": "1925",
    "caption": "The Phantom of the Opera (1925 film). Period movie poster used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/theatre-phantom-1925.jpg",
    "sources": [
      {
        "label": "The Phantom of the Opera (1925 film) (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:The_Phantom_of_the_Opera_(1925_film).jpg"
      }
    ]
  },
  {
    "id": "period-theatre-phantom-1925-alt",
    "title": "Phantom — 1925",
    "category": "Vintage Ads",
    "date": "1925",
    "caption": "Phantom of the opera 1925 poster. Period movie poster used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/theatre-phantom-1925-alt.jpg",
    "sources": [
      {
        "label": "Phantom of the opera 1925 poster (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Phantom_of_the_opera_1925_poster.jpg"
      }
    ]
  },
  {
    "id": "period-theatre-goldrush-1925",
    "title": "The Gold Rush — ",
    "category": "Vintage Ads",
    "date": "",
    "caption": "The Gold Rush ad in Motion Picture News, September-October 1925 (page 19 crop). Period movie poster used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/theatre-goldrush-1925.jpg",
    "sources": [
      {
        "label": "The Gold Rush ad in Motion Picture News, September-October 1925 (page 19 crop) (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:The_Gold_Rush_ad_in_Motion_Picture_News,_September-October_1925_(page_19_crop).jpg"
      }
    ]
  },
  {
    "id": "period-theatre-freshman-1925",
    "title": "Freshman — 1925",
    "category": "Vintage Ads",
    "date": "1925",
    "caption": "Poster - Freshman, The (1925) 01. Period movie poster used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/theatre-freshman-1925.jpg",
    "sources": [
      {
        "label": "Poster - Freshman, The (1925) 01 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Poster_-_Freshman,_The_(1925)_01.jpg"
      }
    ]
  },
  {
    "id": "period-theatre-lostworld-1925",
    "title": "The Lost World — 1925",
    "category": "Vintage Ads",
    "date": "1925",
    "caption": "The Lost World (1925) - film poster. Period movie poster used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/theatre-lostworld-1925.jpg",
    "sources": [
      {
        "label": "The Lost World (1925) - film poster (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:The_Lost_World_(1925)_-_film_poster.jpg"
      }
    ]
  },
  {
    "id": "period-theatre-benhur-1925",
    "title": "Ben-Hur — 1925",
    "category": "Vintage Ads",
    "date": "1925",
    "caption": "Poster - Ben-Hur, A Tale of the Christ 01. Period movie poster used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/theatre-benhur-1925.jpg",
    "sources": [
      {
        "label": "Poster - Ben-Hur, A Tale of the Christ 01 (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Poster_-_Ben-Hur,_A_Tale_of_the_Christ_01.jpg"
      }
    ]
  },
  {
    "id": "period-furniture-torrington-vacuum-1920",
    "title": "Torrington Vacuum — 1920",
    "category": "Vintage Ads",
    "date": "1920",
    "caption": "Torrington Electric Vacuum Cleaner, 1920. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/furniture-torrington-vacuum-1920.jpg",
    "sources": [
      {
        "label": "Torrington Electric Vacuum Cleaner, 1920 (No restrictions)",
        "url": "https://commons.wikimedia.org/wiki/File:Torrington_Electric_Vacuum_Cleaner,_1920.jpg"
      }
    ]
  },
  {
    "id": "period-furniture-pennhouse-1920",
    "title": "Pennhouse — 1920",
    "category": "Vintage Ads",
    "date": "1920-06-22",
    "caption": "1920 - Penn House Furniture - 22 Jun MC - Allentown PA. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/furniture-pennhouse-1920.jpg",
    "sources": [
      {
        "label": "1920 - Penn House Furniture - 22 Jun MC - Allentown PA (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:1920_-_Penn_House_Furniture_-_22_Jun_MC_-_Allentown_PA.jpg"
      }
    ]
  },
  {
    "id": "period-barber-gillette-1922",
    "title": "Gillette — 1922",
    "category": "Vintage Ads",
    "date": "1922",
    "caption": "1922 Gillette razor and blades advert, color. Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/barber-gillette-1922.jpg",
    "sources": [
      {
        "label": "1922 Gillette razor and blades advert, color (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:1922_Gillette_razor_and_blades_advert,_color.jpg"
      }
    ]
  },
  {
    "id": "period-cigar-luckystrike-1925",
    "title": "Luckystrike — 1925",
    "category": "Vintage Ads",
    "date": "1925-01",
    "caption": "Lucky Strike Cigarettes advertisement from The Elks Magazine 1925-01 (page 76 crop). Period advertisement used in the reconstructed shop windows and theatre displays; general 1920s advertising, not a record of a Benton business.",
    "image": "ads/cigar-luckystrike-1925.jpg",
    "sources": [
      {
        "label": "Lucky Strike Cigarettes advertisement from The Elks Magazine 1925-01 (page 76 crop) (Public domain)",
        "url": "https://commons.wikimedia.org/wiki/File:Lucky_Strike_Cigarettes_advertisement_from_The_Elks_Magazine_1925-01_(page_76_crop).jpg"
      }
    ]
  },
  {
    "id": "lincoln-portrait",
    "title": "Abraham Lincoln",
    "category": "People & Families",
    "date": "1863",
    "caption": "Alexander Gardner’s 1863 photograph of Abraham Lincoln, shown in sepia with a nameplate, as displayed in the Courthouse.",
    "image": "archival/lincoln-portrait.webp",
    "sources": [
      {
        "label": "Wikimedia Commons, Abraham Lincoln O-77",
        "url": "https://commons.wikimedia.org/wiki/File:Abraham_Lincoln_O-77_by_Gardner,_1863.jpg"
      }
    ]
  },
  {
    "id": "portrait-rea",
    "title": "S. C. D. Rea",
    "category": "People & Families",
    "date": "Undated; published 1991",
    "caption": "Portrait of S. C. D. Rea, mayor of Benton from 1915 to 1919, from the book’s Benton mayors pages.",
    "image": "portraits/rea.webp",
    "sources": [
      {
        "label": "Benton Sesquicentennial book (1991), photographed at Benton Public Library — Benton mayors, 1911–1919"
      }
    ]
  },
  {
    "id": "portrait-jsmithmoore",
    "title": "J. Smith Moore",
    "category": "People & Families",
    "date": "Undated; published 1991",
    "caption": "Portrait of J. Smith Moore, mayor of Benton from 1927 to 1931.",
    "image": "portraits/jsmithmoore.webp",
    "sources": [
      {
        "label": "Benton Sesquicentennial book (1991), p. 33, photographed at Benton Public Library"
      }
    ]
  },
  {
    "id": "portrait-henry-dorris",
    "title": "Sheriff Henry Dorris",
    "category": "People & Families",
    "date": "1922–1926",
    "caption": "Archival portrait of Henry Dorris, Franklin County Sheriff from 1922 to 1926, displayed at the Franklin County Historic Jail Museum.",
    "image": "portraits/sheriff.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, Benton, Illinois (photographed Dec. 28, 2026)"
      }
    ]
  },
  {
    "id": "portrait-lampley",
    "title": "George N. Lampley",
    "category": "People & Families",
    "date": "Date unknown",
    "caption": "Archival portrait of George N. Lampley, mayor of Benton in 1925.",
    "image": "portraits/mayor.webp",
    "sources": [
      {
        "label": "Archival portrait in the project collection; original publication not recorded"
      }
    ]
  },
  {
    "id": "portrait-august-cavalli",
    "title": "August Cavalli",
    "category": "People & Families",
    "date": "Undated; published 1991",
    "caption": "August Cavalli, who opened Cavalli’s Grocery with Netta Cavalli in 1923.",
    "image": "portraits/august-cavalli.webp",
    "sources": [
      {
        "label": "Benton Sesquicentennial book (1991), p. 42, photographed at Benton Public Library"
      }
    ]
  },
  {
    "id": "portrait-netta-cavalli",
    "title": "Netta Cavalli",
    "category": "People & Families",
    "date": "Undated; published 1991",
    "caption": "Netta Cavalli, who opened Cavalli’s Grocery with August Cavalli in 1923.",
    "image": "portraits/netta-cavalli.webp",
    "sources": [
      {
        "label": "Benton Sesquicentennial book (1991), p. 42, photographed at Benton Public Library"
      }
    ]
  },
  {
    "id": "portrait-birger",
    "title": "Charlie Birger",
    "category": "People & Families",
    "date": "c. 1927",
    "caption": "Newspaper photograph of Charlie Birger during his trial.",
    "image": "portraits/birger.webp",
    "sources": [
      {
        "label": "Wikimedia Commons, Charlie Birger on trial",
        "url": "https://commons.wikimedia.org/wiki/File:Charlie_Birger.jpg"
      }
    ]
  },
  {
    "id": "carroll-moore",
    "title": "Carroll Moore",
    "category": "People & Families",
    "date": "Date unknown",
    "caption": "Signed seated portrait of Carroll Moore.",
    "image": "archival/gallery/carroll-moore.webp",
    "sources": [
      {
        "label": "Illinois GenWeb, Carroll Moore biography",
        "url": "https://franklin.illinoisgenweb.org/bios/MooreCarroll.html"
      }
    ]
  },
  {
    "id": "emsley-jane-moore",
    "title": "Emsley Moore and Jane Barton Moore",
    "category": "People & Families",
    "date": "Date unknown",
    "caption": "Studio portrait of Emsley Moore and Jane Barton Moore.",
    "image": "archival/gallery/emsley-jane-moore.webp",
    "sources": [
      {
        "label": "Genealogy Trails, Franklin County family records",
        "url": "https://genealogytrails.com/ill/franklin/familyrecords.html"
      }
    ]
  },
  {
    "id": "emsley-moore-family",
    "title": "Emsley Moore family",
    "category": "People & Families",
    "date": "c. 1873",
    "caption": "Outdoor group photograph of the Emsley Moore family, with its caption.",
    "image": "archival/gallery/emsley-moore-family.webp",
    "sources": [
      {
        "label": "Genealogy Trails, Franklin County family records",
        "url": "https://genealogytrails.com/ill/franklin/familyrecords.html"
      }
    ]
  },
  {
    "id": "john-beverly-moore-family",
    "title": "John Beverly Moore family",
    "category": "People & Families",
    "date": "Date unknown",
    "caption": "Studio group of eight members of the John Beverly Moore family. The small caption names family members, including John Beverly Moore II.",
    "image": "archival/gallery/john-beverly-moore-family.webp",
    "sources": [
      {
        "label": "Genealogy Trails, Franklin County family records",
        "url": "https://genealogytrails.com/ill/franklin/familyrecords.html"
      }
    ]
  },
  {
    "id": "espy-family",
    "title": "Sidney B. Espy family",
    "category": "People & Families",
    "date": "Date unknown",
    "caption": "Sidney B. Espy and his wife with children Nettie Espy and William W. Espy. The Espys were Judge Sidney M. Ward’s maternal grandparents, and Nettie was his mother.",
    "image": "archival/gallery/espy-family.webp",
    "sources": [
      {
        "label": "Genealogy Trails, Franklin County family records",
        "url": "https://genealogytrails.com/ill/franklin/familyrecords.html"
      }
    ]
  },
  {
    "id": "benton-public-square-1916",
    "title": "Benton Public Square, angled parking",
    "category": "Square & Courthouse",
    "date": "c. 1916",
    "caption": "Street-level view along a storefront side of the Square: early automobiles and a wagon parked nose-in at an angle to the curb beneath the sidewalk canopy, with flags hung along the storefront.",
    "image": "archival/museum/benton-public-square-1916.webp",
    "sources": [
      {
        "label": "Period photograph of the Benton Public Square, c. 1916"
      }
    ]
  },
  {
    "id": "nw-square-1914-birdseye",
    "title": "Northwest corner of the Square from above",
    "category": "Aerials & Maps",
    "date": "1914",
    "caption": "Elevated view over the northwest corner of the Square, with handwritten labels identifying buildings including the Nolen store and the NW corner of the Square.",
    "image": "archival/museum/nw-square-1914-birdseye.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "west-main-c1916",
    "title": "West Main Street looking away from the Square",
    "category": "Square & Courthouse",
    "date": "c. 1916",
    "caption": "West Main Street west of the Square, lined with houses, utility poles and bare winter trees.",
    "image": "archival/museum/west-main-c1916.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "public-square-early-panorama",
    "title": "Early panorama of the Public Square",
    "category": "Square & Courthouse",
    "date": "Early 20th century",
    "caption": "Wide panorama across the Public Square showing the courthouse, horse-drawn wagons and early storefronts.",
    "image": "archival/museum/public-square-early-panorama.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "southwest-corner-1893",
    "title": "“As It Used to Look”: southwest corner of the Square",
    "category": "Square & Courthouse",
    "date": "1893",
    "caption": "The southwest corner of the Square in 1893, from Clara Lu Keener’s 1953 sketch of Benton. The caption names the J. G. Mitchell General Store, the home of Levi Browning, the Levi Browning General Store, Browning’s Book Store, B. E. Webster’s Drug Store (founded 1868), M. A. Mason’s Millinery, and the Methodist Church steeple.",
    "image": "archival/museum/southwest-corner-1893-as-it-used-to-look.webp",
    "sources": [
      {
        "label": "“Yankee”—And Proud of It! A brief sketch of Benton, Illinois, by Clara Lu Keener (1953)"
      }
    ]
  },
  {
    "id": "courthouse-lawn-1920s-crowd-cars",
    "title": "Crowd and cars at the courthouse",
    "category": "Square & Courthouse",
    "date": "1920s",
    "caption": "A large crowd gathered on the courthouse lawn, with a row of 1920s automobiles parked along the curb.",
    "image": "archival/museum/courthouse-lawn-1920s-crowd-cars.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "courthouse-1920s-crowd-cars-wide",
    "title": "Courthouse, crowd and parked cars",
    "category": "Square & Courthouse",
    "date": "1920s",
    "caption": "Wide view of the Franklin County Courthouse with townspeople gathered in front and automobiles parked along the Square.",
    "image": "archival/museum/courthouse-1920s-crowd-cars-wide.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "se-corner-c1940-capitol-ward",
    "title": "Southeast corner: Capitol Theatre and Ward Building",
    "category": "Square & Courthouse",
    "date": "c. 1940",
    "caption": "The southeast corner of the Square around 1940, with the Capitol Theatre front, the Ward Building block and a long row of cars parked nose-in at an angle along the curb.",
    "image": "archival/museum/se-corner-square-c1940-capitol-ward.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "benton-square-aerial-postcard",
    "title": "Aerial postcard of the Public Square",
    "category": "Aerials & Maps",
    "date": "Later 20th century (after 1950)",
    "caption": "Color aerial postcard of the Square showing the courthouse block, the tall Hotel Franklin / Benton State Bank block, the Capitol Theatre corner, and angled nose-in parking along both the storefront curbs and the courthouse curb.",
    "image": "archival/museum/benton-square-aerial-postcard.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "courthouse-1876-pen-and-ink",
    "title": "Franklin County Courthouse, pen-and-ink print",
    "category": "Square & Courthouse",
    "date": "1876",
    "caption": "Sepia pen-and-ink print of the 1876 Franklin County Courthouse, showing the light brick walls, corner quoins, paired arched windows, mansard roof and a globe street lamp. Captioned “Franklin County Courthouse (1876), Benton, Illinois.”",
    "image": "archival/museum/courthouse-1876-pen-and-ink.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "county-building-jail-1912",
    "title": "County Building (County Jail), Benton",
    "category": "Square & Courthouse",
    "date": "1912",
    "caption": "“County Building, Benton”: the two-story brick county building and jail, with a hipped roof, dormers, quoined corners and a columned front porch.",
    "image": "archival/county-building-jail-1912.webp",
    "sources": [
      {
        "label": "Prospects of Franklin County, Illinois (1912), book p. 33"
      }
    ]
  },
  {
    "id": "hotel-mccreery-and-ward-building",
    "title": "Hotel McCreery and the Ward Building",
    "category": "Square & Courthouse",
    "date": "Early 20th century",
    "caption": "Color-tinted view of the Hotel McCreery courtyard block beside the Ward Building.",
    "image": "archival/museum/hotel-mccreery-and-ward-building.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "benton-evening-news-1929-ward",
    "title": "Benton Evening News: 30-foot fall fatal to Rob’t R. Ward",
    "category": "People & Families",
    "date": "October 19, 1929",
    "caption": "Benton Evening News front page reporting the death of Robert R. Ward after a 30-foot fall. After his death the Benton State Bank became insolvent.",
    "image": "archival/museum/benton-evening-news-1929-ward-fall.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "capitol-theatre-now-showing-sign",
    "title": "Capitol Theatre “Now Showing” sign",
    "category": "Square & Courthouse",
    "date": "Mid-20th century",
    "caption": "Yellow “CAPITOL THEATRE — NOW SHOWING” sign from the Capitol Theatre.",
    "image": "archival/museum/capitol-theatre-now-showing-sign.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "capitol-theatre-flyer-1938",
    "title": "Capitol Theatre weekly program",
    "category": "Vintage Ads",
    "date": "Week of February 20, 1938",
    "caption": "Capitol Theatre program headed “Egypt’s Most Beautiful Theatre,” Benton, Illinois. The week of February 20 included The Hurricane, Wise Girl with Sue Ward’s Dance Revue on stage, First Lady and Quick Money, and Invisible Menace with Partners of the Plains.",
    "image": "archival/museum/capitol-theatre-flyer-1938.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "wilsons-jeweler-hand-fan",
    "title": "Wilson’s Jeweler advertising fan",
    "category": "Vintage Ads",
    "date": "Undated (early–mid 20th century)",
    "caption": "Advertising hand fan: “Wilson’s — The Up-to-Date Jeweler — Diamonds, Watches, Jewelry, Clocks and Silverware; Fine Watch and Jewelry Repairing; Eyes Tested, Glasses Fitted; South Side Square, Benton, Ill.” The same “Up-to-Date Jeweler” slogan appears in O. Q. Wilson’s May 1925 Benton Evening News ad.",
    "image": "archival/museum/wilsons-jeweler-hand-fan.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "thomanns-garage-ok-gas-oil-ad",
    "title": "Thomann’s Garage and O. K. Gas and Oil Station",
    "category": "Vintage Ads",
    "date": "1920s",
    "caption": "Benton Evening News page with ads for Thomann’s Garage, 219 North Main (“If your car is missing, call the police — if your motor is missing, call Thomann’s Garage”), and the O. K. Gas and Oil Station, 1409 South Main St. (M. B. Todd).",
    "image": "archival/museum/thomanns-garage-ok-gas-oil-ad.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "benton-state-bank-letterhead",
    "title": "Benton State Bank letterhead",
    "category": "Vintage Ads",
    "date": "Early 20th century",
    "caption": "Letterhead of “The Benton State Bank, Banker and Broker, Benton, Illinois.”",
    "image": "archival/museum/benton-state-bank-letterhead.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "first-national-bank-plate-1920",
    "title": "First National Bank of Benton: building and officers",
    "category": "Square & Courthouse",
    "date": "c. 1920",
    "caption": "Plate of the First National Bank of Benton, “Erected A.D. 1919,” surrounded by portraits of its directors and officers, including W. W. McFall (president), Geo. C. Cantrell (vice president) and Geo. A. Powers (cashier).",
    "image": "archival/museum/first-national-bank-plate-1920.webp",
    "sources": [
      {
        "label": "Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 288; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "benton-state-bank-plate-1920",
    "title": "The Benton State Bank: founders, officers and directors",
    "category": "People & Families",
    "date": "c. 1920",
    "caption": "Plate of the Benton State Bank, “Established 1875 — ‘The Good Old Bank’,” with founders Wm. R. Ward and Carroll Moore, president Rob’t R. Ward, vice presidents W. C. Ludwig and W. G. Moore, W. W. McCreery (vice president), Carl Burkhart (cashier) and the directors.",
    "image": "archival/museum/benton-state-bank-plate-1920.webp",
    "sources": [
      {
        "label": "Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 292; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "jackson-saddlery-plate-1920",
    "title": "A. D. Jackson Saddlery Company building and officers",
    "category": "Square & Courthouse",
    "date": "c. 1920",
    "caption": "The A. D. Jackson Saddlery Co. block on the south side, with portraits of the founder and officers. In 1919–20 the officers were Charles A. Jackson (president and treasurer), Anna Belle Reed (vice president) and W. A. Gott (secretary).",
    "image": "archival/museum/jackson-saddlery-plate-1920.webp",
    "sources": [
      {
        "label": "Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 309; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "mcfall-hardware-plate-1920",
    "title": "The McFall Hardware Company",
    "category": "Vintage Ads",
    "date": "c. 1920",
    "caption": "W. W. McFall, A. L. Eskew and interior views of the McFall Hardware Company.",
    "image": "archival/museum/mcfall-hardware-plate-1920.webp",
    "sources": [
      {
        "label": "Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 310; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "benton-hardware-furniture-nw-corner-1920",
    "title": "Benton Hardware & Furniture Co., northwest corner",
    "category": "Square & Courthouse",
    "date": "c. 1920",
    "caption": "Benton Hardware & Furniture Co., “Northwest Corner of the Square on West Main Street.”",
    "image": "archival/museum/benton-hardware-furniture-nw-corner-1920.webp",
    "sources": [
      {
        "label": "Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 320; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "machiels-studio-plate-1920",
    "title": "Machiels’ Studio",
    "category": "Vintage Ads",
    "date": "c. 1920",
    "caption": "Machiels’ Studio, with portraits of the Machiels family and staff around the studio interior. A later proof envelope names Otto R. Machiels, Prop., 114 W. Church, Benton.",
    "image": "archival/museum/machiels-studio-plate-1920.webp",
    "sources": [
      {
        "label": "Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 291; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "robert-r-ward-studio-portrait",
    "title": "Robert R. Ward, studio portrait",
    "category": "People & Families",
    "date": "Undated",
    "caption": "Studio portrait of Robert R. Ward, banker and president of the Benton State Bank, signed “Robt. R. Ward.”",
    "image": "archival/museum/robert-r-ward-studio-portrait.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "robert-r-ward-1899-class-of-98",
    "title": "Rob’t R. Ward, Class of ’98",
    "category": "People & Families",
    "date": "1899",
    "caption": "Rob’t R. Ward, “President Class of ’98, and winner of first prize in Oratorical Contest of the S. I. H. S. O. A., Du Quoin, Ill., May ’98.”",
    "image": "archival/museum/robert-r-ward-1899-class-of-98.webp",
    "sources": [
      {
        "label": "Egyptian Star (1899); Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "class-of-98-group-1899",
    "title": "Benton high school Class of ’98",
    "category": "People & Families",
    "date": "1899",
    "caption": "Class of ’98 group portrait. The printed names include William C. Ludwig, later vice president of the Benton State Bank, with Bertha Buchanan, Emma Jones, Gertrude Carr, Chas. A. Aiken, Willis B. Pope, John L. Payne, Beulah Kirkpatrick, Leah Hubbard and Ethel Chenault.",
    "image": "archival/museum/class-of-98-group-1899.webp",
    "sources": [
      {
        "label": "Egyptian Star (1899), p. 14; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "judge-charles-h-miller-1920",
    "title": "Judge Charles H. Miller",
    "category": "People & Families",
    "date": "c. 1920",
    "caption": "Portrait of Judge Charles H. Miller, who served as circuit judge of the Second Judicial Circuit.",
    "image": "archival/museum/judge-charles-h-miller-1920.webp",
    "sources": [
      {
        "label": "Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 279; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "judge-william-h-hart-1920",
    "title": "Judge William H. Hart",
    "category": "People & Families",
    "date": "c. 1920",
    "caption": "Portrait of Judge William H. Hart, attorney and former county judge of the Hart Building on the west side.",
    "image": "archival/museum/judge-william-h-hart-1920.webp",
    "sources": [
      {
        "label": "Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 280; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "william-p-seeber-1920",
    "title": "William P. Seeber",
    "category": "People & Families",
    "date": "c. 1920",
    "caption": "Portrait of William P. Seeber, Benton attorney.",
    "image": "archival/museum/william-p-seeber-1920.webp",
    "sources": [
      {
        "label": "Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 282; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "roy-c-martin-1920",
    "title": "Roy C. Martin",
    "category": "People & Families",
    "date": "c. 1920",
    "caption": "Portrait of Roy C. Martin, who was Franklin County State’s Attorney in 1925.",
    "image": "archival/museum/roy-c-martin-1920.webp",
    "sources": [
      {
        "label": "Franklin County, Ill. War History, 1832–1919 (Baird & Frier, 1920), p. 303; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "carroll-moore-museum-portrait",
    "title": "Captain Carroll Moore",
    "category": "People & Families",
    "date": "Undated",
    "caption": "Portrait of Captain Carroll Moore, Civil War officer, former sheriff, and co-founder of the Ward & Moore Bank and the Benton State Bank.",
    "image": "archival/museum/carroll-moore-portrait-museum.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  },
  {
    "id": "curtis-e-smith-1918",
    "title": "Curtis E. Smith for County Judge",
    "category": "People & Families",
    "date": "1918",
    "caption": "Campaign card for Curtis E. Smith of Benton, candidate for the Democratic nomination for County Judge, primary election September 11, 1918. Printed by The Standard, Benton.",
    "image": "archival/museum/curtis-e-smith-1918-county-judge-card.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "andrew-s-cleveland-1937",
    "title": "Andrew S. Cleveland",
    "category": "People & Families",
    "date": "1937",
    "caption": "Andrew S. Cleveland, “Pioneer of Benton.” He helped organize the First National Bank of Benton and later the Mercantile Bank and Trust Company, and donated the Cleveland Memorial Library in 1929.",
    "image": "archival/museum/andrew-s-cleveland-1937.webp",
    "sources": [
      {
        "label": "City of Benton, Illinois (1937), p. 5; Franklin County Historic Jail Museum, photographed December 31, 2026"
      }
    ]
  },
  {
    "id": "rev-braxton-parrish-portrait",
    "title": "Rev. Braxton Parrish",
    "category": "People & Families",
    "date": "Undated",
    "caption": "Portrait of Rev. Braxton Parrish.",
    "image": "archival/museum/rev-braxton-parrish-portrait.webp",
    "sources": [
      {
        "label": "Franklin County Historic Jail Museum, photographed December 31, 2026, restored"
      }
    ]
  }
];
