/**
 * Courthouse Maps Archive — County Clerk's Office.
 * Central catalog for every verified historical map, aerial photograph, and floor plan.
 * To add a map, place its full image (and an optional thumbnail) under public/archival/maps/
 * and append an entry to COURTHOUSE_MAPS. Add a category to MAP_CATEGORIES only when needed.
 * Filters, search, and the lightbox are generated from this list; empty categories are hidden.
 * Use only verified dates, sheet numbers, and archival citations.
 */
import type { ArchiveSource } from './historicalPhotos';

export const MAP_CATEGORIES = [
  '1925 Sanborn Maps',
  'Aerial Photography',
  'Courthouse Floor Plans',
  'Earlier Maps & Plats',
  'Later County & Town Maps',
] as const;
export type MapCategory = (typeof MAP_CATEGORIES)[number];

export interface CourthouseMap {
  id: string;
  title: string;
  category: MapCategory;
  date: string;
  /** Sheet, frame, or floor label, with the published scale where known. */
  sheet: string;
  note: string;
  /** Full-resolution path relative to public/. */
  image: string;
  /** Optional small preview for the browsing grid. */
  thumbnail?: string;
  width: number;
  height: number;
  sources: ArchiveSource[];
}

export const COURTHOUSE_MAPS: CourthouseMap[] = 
[
  {
    "id": "sanborn-1925-sheet-02",
    "title": "September 1925 Sanborn map of the Public Square, Sheet 2",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 2 · Scale ca. 1:600",
    "note": "Complete Sheet 2 of the September 1925 Sanborn map, covering the Public Square and surrounding blocks.",
    "image": "archival/maps/sanborn-1925-sheet-02.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-02.webp",
    "width": 3371,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/987a35b0-159c-0139-75b2-02d0d7bfd6e4-8"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-01",
    "title": "September 1925 Sanborn map index, Sheet 1",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 1 · Scale ca. 1:600",
    "note": "Title and index sheet for the September 1925 Sanborn survey, with the symbol key, index, and location and index maps.",
    "image": "archival/maps/sanborn-1925-sheet-01.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-01.webp",
    "width": 3386,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 1 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9875a8d0-159c-0139-75b2-02d0d7bfd6e4-3"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-03",
    "title": "September 1925 Sanborn map, Sheet 3",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 3 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-03.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-03.webp",
    "width": 2400,
    "height": 2820,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 3 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/987d19b0-159c-0139-75b2-02d0d7bfd6e4-b"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-04",
    "title": "September 1925 Sanborn map, Sheet 4",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 4 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-04.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-04.webp",
    "width": 2400,
    "height": 2842,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 4 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98810180-159c-0139-75b2-02d0d7bfd6e4-8"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-05",
    "title": "September 1925 Sanborn map, Sheet 5",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 5 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-05.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-05.webp",
    "width": 2400,
    "height": 2830,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 5 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98849fc0-159c-0139-75b2-02d0d7bfd6e4-8"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-12",
    "title": "September 1925 Sanborn map, Sheet 12",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 12 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-12.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-12.webp",
    "width": 2400,
    "height": 2821,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 12 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98a52be0-159c-0139-75b2-02d0d7bfd6e4-1"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-13",
    "title": "September 1925 Sanborn map, Sheet 13",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 13 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-13.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-13.webp",
    "width": 2400,
    "height": 2816,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 13 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98a9a7c0-159c-0139-75b2-02d0d7bfd6e4-b"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-20",
    "title": "September 1925 Sanborn map, Sheet 20",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 20 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-20.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-20.webp",
    "width": 2400,
    "height": 2835,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 20 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98cfe430-159c-0139-75b2-02d0d7bfd6e4-8"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-06",
    "title": "September 1925 Sanborn map, Sheet 6",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 6 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-06.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-06.webp",
    "width": 2400,
    "height": 2835,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 6 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98881bc0-159c-0139-75b2-02d0d7bfd6e4-f"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-07",
    "title": "September 1925 Sanborn map, Sheet 7",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 7 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-07.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-07.webp",
    "width": 2400,
    "height": 2835,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 7 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/988afbc0-159c-0139-75b2-02d0d7bfd6e4-d"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-08",
    "title": "September 1925 Sanborn map, Sheet 8",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 8 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-08.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-08.webp",
    "width": 2400,
    "height": 2820,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 8 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/988de3a0-159c-0139-75b2-02d0d7bfd6e4-b"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-09",
    "title": "September 1925 Sanborn map, Sheet 9",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 9 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-09.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-09.webp",
    "width": 2400,
    "height": 2831,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 9 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9890e530-159c-0139-75b2-02d0d7bfd6e4-8"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-10",
    "title": "September 1925 Sanborn map, Sheet 10",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 10 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-10.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-10.webp",
    "width": 2400,
    "height": 2829,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 10 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/989425b0-159c-0139-75b2-02d0d7bfd6e4-4"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-11",
    "title": "September 1925 Sanborn map, Sheet 11",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 11 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-11.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-11.webp",
    "width": 2400,
    "height": 2815,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 11 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9899a010-159c-0139-75b2-02d0d7bfd6e4-5"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-14",
    "title": "September 1925 Sanborn map, Sheet 14",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 14 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-14.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-14.webp",
    "width": 2400,
    "height": 2823,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 14 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98ae4f70-159c-0139-75b2-02d0d7bfd6e4-b"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-15",
    "title": "September 1925 Sanborn map, Sheet 15",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 15 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-15.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-15.webp",
    "width": 2400,
    "height": 2823,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 15 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98b884f0-159c-0139-75b2-02d0d7bfd6e4-1"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-16",
    "title": "September 1925 Sanborn map, Sheet 16",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 16 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-16.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-16.webp",
    "width": 2400,
    "height": 2834,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 16 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98bbda20-159c-0139-75b2-02d0d7bfd6e4-6"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-17",
    "title": "September 1925 Sanborn map, Sheet 17",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 17 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-17.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-17.webp",
    "width": 2400,
    "height": 2833,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 17 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98c092f0-159c-0139-75b2-02d0d7bfd6e4-4"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-18",
    "title": "September 1925 Sanborn map, Sheet 18",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 18 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-18.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-18.webp",
    "width": 2400,
    "height": 2815,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 18 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98c67670-159c-0139-75b2-02d0d7bfd6e4-a"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-19",
    "title": "September 1925 Sanborn map, Sheet 19",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 19 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-19.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-19.webp",
    "width": 2400,
    "height": 2829,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 19 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98ca9e20-159c-0139-75b2-02d0d7bfd6e4-3"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-21",
    "title": "September 1925 Sanborn map, Sheet 21",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 21 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-21.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-21.webp",
    "width": 2400,
    "height": 2829,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 21 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98d424e0-159c-0139-75b2-02d0d7bfd6e4-f"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-22",
    "title": "September 1925 Sanborn map, Sheet 22",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 22 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-22.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-22.webp",
    "width": 2400,
    "height": 2823,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 22 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98d839a0-159c-0139-75b2-02d0d7bfd6e4-e"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-23",
    "title": "September 1925 Sanborn map, Sheet 23",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 23 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-23.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-23.webp",
    "width": 2400,
    "height": 2823,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 23 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98db9460-159c-0139-75b2-02d0d7bfd6e4-1"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-24",
    "title": "September 1925 Sanborn map, Sheet 24",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 24 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-24.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-24.webp",
    "width": 2400,
    "height": 2825,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 24 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98df6510-159c-0139-75b2-02d0d7bfd6e4-f"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-25",
    "title": "September 1925 Sanborn map, Sheet 25",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 25 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-25.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-25.webp",
    "width": 2400,
    "height": 2829,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 25 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98e275f0-159c-0139-75b2-02d0d7bfd6e4-a"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-26",
    "title": "September 1925 Sanborn map, Sheet 26",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 26 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-26.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-26.webp",
    "width": 2400,
    "height": 2835,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 26 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98e65090-159c-0139-75b2-02d0d7bfd6e4-4"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-27",
    "title": "September 1925 Sanborn map, Sheet 27",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 27 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-27.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-27.webp",
    "width": 2400,
    "height": 2834,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 27 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98e99d30-159c-0139-75b2-02d0d7bfd6e4-4"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-28",
    "title": "September 1925 Sanborn map, Sheet 28",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 28 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-28.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-28.webp",
    "width": 2400,
    "height": 2821,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 28 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98ecf6e0-159c-0139-75b2-02d0d7bfd6e4-c"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-29",
    "title": "September 1925 Sanborn map, Sheet 29",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 29 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-29.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-29.webp",
    "width": 2400,
    "height": 2815,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 29 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98f0a280-159c-0139-75b2-02d0d7bfd6e4-7"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-30",
    "title": "September 1925 Sanborn map, Sheet 30",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 30 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-30.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-30.webp",
    "width": 2400,
    "height": 2820,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 30 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98f63650-159c-0139-75b2-02d0d7bfd6e4-d"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-31",
    "title": "September 1925 Sanborn map, Sheet 31",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 31 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-31.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-31.webp",
    "width": 2400,
    "height": 2820,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 31 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98f95800-159c-0139-75b2-02d0d7bfd6e4-4"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-32",
    "title": "September 1925 Sanborn map, Sheet 32",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 32 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-32.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-32.webp",
    "width": 2400,
    "height": 2813,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 32 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/98fca270-159c-0139-75b2-02d0d7bfd6e4-f"
      }
    ]
  },
  {
    "id": "sanborn-1925-sheet-33",
    "title": "September 1925 Sanborn map, Sheet 33",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 33 · Scale ca. 1:600",
    "note": "Fire insurance map from the September 1925 Sanborn survey of Benton and West City. The survey records building construction, property boundaries, and house and block numbers.",
    "image": "archival/maps/sanborn-1925-sheet-33.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-sheet-33.webp",
    "width": 2400,
    "height": 2819,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 33 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/9900e190-159c-0139-75b2-02d0d7bfd6e4-1"
      }
    ]
  },
  {
    "id": "sanborn-1925-square",
    "title": "September 1925 Sanborn map of the Public Square",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 2 detail · Scale ca. 1:600",
    "note": "Sanborn fire insurance map of Benton Public Square, with the Courthouse centered and all four sides visible.",
    "image": "archival/maps/sanborn-1925-square.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-square.webp",
    "width": 2300,
    "height": 1810,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/987a35b0-159c-0139-75b2-02d0d7bfd6e4-8"
      }
    ]
  },
  {
    "id": "sanborn-1925-north",
    "title": "September 1925 Sanborn map: north side",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 2 detail · Scale ca. 1:600",
    "note": "Detail of the north side of Benton Public Square from the September 1925 Sanborn map.",
    "image": "archival/maps/sanborn-1925-north.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-north.webp",
    "width": 1760,
    "height": 688,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/987a35b0-159c-0139-75b2-02d0d7bfd6e4-8"
      }
    ]
  },
  {
    "id": "sanborn-1925-east",
    "title": "September 1925 Sanborn map: east side",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 2 detail · Scale ca. 1:600",
    "note": "Detail of the east side of Benton Public Square from the September 1925 Sanborn map.",
    "image": "archival/maps/sanborn-1925-east.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-east.webp",
    "width": 928,
    "height": 1600,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/987a35b0-159c-0139-75b2-02d0d7bfd6e4-8"
      }
    ]
  },
  {
    "id": "sanborn-1925-south",
    "title": "September 1925 Sanborn map: south side",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 2 detail · Scale ca. 1:600",
    "note": "Detail of the south side of Benton Public Square from the September 1925 Sanborn map.",
    "image": "archival/maps/sanborn-1925-south.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-south.webp",
    "width": 1776,
    "height": 560,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/987a35b0-159c-0139-75b2-02d0d7bfd6e4-8"
      }
    ]
  },
  {
    "id": "sanborn-1925-west",
    "title": "September 1925 Sanborn map: west side",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 2 detail · Scale ca. 1:600",
    "note": "Detail of the west side of Benton Public Square from the September 1925 Sanborn map.",
    "image": "archival/maps/sanborn-1925-west.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-west.webp",
    "width": 960,
    "height": 1568,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/987a35b0-159c-0139-75b2-02d0d7bfd6e4-8"
      }
    ]
  },
  {
    "id": "sanborn-1925-courthouse",
    "title": "September 1925 Sanborn map: Courthouse",
    "category": "1925 Sanborn Maps",
    "date": "September 1925",
    "sheet": "Sheet 2 detail · Scale ca. 1:600",
    "note": "Detail of the Franklin County Courthouse and its grounds on the September 1925 Sanborn map.",
    "image": "archival/maps/sanborn-1925-courthouse.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1925-courthouse.webp",
    "width": 950,
    "height": 650,
    "sources": [
      {
        "label": "Sanborn Map Company, Benton including West City, Franklin County, Illinois, September 1925, Sheet 2 (University of Illinois Digital Collections)",
        "url": "https://digital.library.illinois.edu/items/987a35b0-159c-0139-75b2-02d0d7bfd6e4-8"
      }
    ]
  },
  {
    "id": "aerial-1938-bgm-1-99",
    "title": "1938 aerial photograph of Benton, frame BGM-1-99",
    "category": "Aerial Photography",
    "date": "July 6, 1938",
    "sheet": "Frame BGM-1-99 · Full exposure",
    "note": "Full July 6, 1938 aerial exposure covering Benton and the Public Square. This photograph shows Benton in 1938, not 1925.",
    "image": "archival/maps/aerial-1938-bgm-1-99.webp",
    "thumbnail": "archival/maps/thumbs/aerial-1938-bgm-1-99.webp",
    "width": 4763,
    "height": 4800,
    "sources": [
      {
        "label": "ISGS Illinois Historical Aerial Photographs (ILHAP), USDA-AAA frame BGM-1-99, July 6, 1938",
        "url": "https://chf.isgs.illinois.edu/webdocs/ilhap/county/j_franklin.html"
      },
      {
        "label": "Illinois Digital Archives, Franklin County aerial photographs, July 1938",
        "url": "https://www.idaillinois.org/digital/collection/isgs/id/71"
      }
    ]
  },
  {
    "id": "aerial-1938-bgm-1-98",
    "title": "1938 aerial photograph of Benton, frame BGM-1-98",
    "category": "Aerial Photography",
    "date": "July 6, 1938",
    "sheet": "Frame BGM-1-98 · Full exposure",
    "note": "Full July 6, 1938 aerial exposure overlapping the neighboring flight-line frames over Benton. This photograph shows Benton in 1938, not 1925.",
    "image": "archival/maps/aerial-1938-bgm-1-98.webp",
    "thumbnail": "archival/maps/thumbs/aerial-1938-bgm-1-98.webp",
    "width": 4770,
    "height": 4800,
    "sources": [
      {
        "label": "ISGS Illinois Historical Aerial Photographs (ILHAP), USDA-AAA frame BGM-1-98, July 6, 1938",
        "url": "https://chf.isgs.illinois.edu/webdocs/ilhap/county/j_franklin.html"
      },
      {
        "label": "Illinois Digital Archives, Franklin County aerial photographs, July 1938",
        "url": "https://www.idaillinois.org/digital/collection/isgs/id/71"
      }
    ]
  },
  {
    "id": "aerial-1938-bgm-1-100",
    "title": "1938 aerial photograph of Benton, frame BGM-1-100",
    "category": "Aerial Photography",
    "date": "July 6, 1938",
    "sheet": "Frame BGM-1-100 · Full exposure",
    "note": "Full July 6, 1938 aerial exposure of Benton and the surrounding farmland. This photograph shows Benton in 1938, not 1925.",
    "image": "archival/maps/aerial-1938-bgm-1-100.webp",
    "thumbnail": "archival/maps/thumbs/aerial-1938-bgm-1-100.webp",
    "width": 4739,
    "height": 4800,
    "sources": [
      {
        "label": "ISGS Illinois Historical Aerial Photographs (ILHAP), USDA-AAA frame BGM-1-100, July 6, 1938",
        "url": "https://chf.isgs.illinois.edu/webdocs/ilhap/county/j_franklin.html"
      },
      {
        "label": "Illinois Digital Archives, Franklin County aerial photographs, July 1938",
        "url": "https://www.idaillinois.org/digital/collection/isgs/id/71"
      }
    ]
  },
  {
    "id": "aerial-1938-square",
    "title": "Aerial view of Benton Public Square",
    "category": "Aerial Photography",
    "date": "July 6, 1938",
    "sheet": "Frame BGM-1-99 detail · North-up",
    "note": "July 6, 1938 aerial photograph of the Public Square and the courthouse, north-up. Used as 1938 reference evidence for roof footprints, alleys, and the blocks around the Square.",
    "image": "archival/maps/aerial-1938-square.webp",
    "thumbnail": "archival/maps/thumbs/aerial-1938-square.webp",
    "width": 1200,
    "height": 1200,
    "sources": [
      {
        "label": "ISGS Illinois Historical Aerial Photographs (ILHAP), USDA-AAA frame BGM-1-99, July 6, 1938",
        "url": "https://chf.isgs.illinois.edu/webdocs/ilhap/county/j_franklin.html"
      },
      {
        "label": "Illinois Digital Archives, Franklin County aerial photographs, July 1938",
        "url": "https://www.idaillinois.org/digital/collection/isgs/id/71"
      }
    ]
  },
  {
    "id": "aerial-1938-downtown",
    "title": "Wide aerial view of downtown Benton",
    "category": "Aerial Photography",
    "date": "July 6, 1938",
    "sheet": "Frame BGM-1-99 detail · North-up",
    "note": "July 6, 1938 wide aerial view of downtown Benton, with the Public Square near the center and the East Main corridor.",
    "image": "archival/maps/aerial-1938-downtown.webp",
    "thumbnail": "archival/maps/thumbs/aerial-1938-downtown.webp",
    "width": 2600,
    "height": 2600,
    "sources": [
      {
        "label": "ISGS Illinois Historical Aerial Photographs (ILHAP), USDA-AAA frame BGM-1-99, July 6, 1938",
        "url": "https://chf.isgs.illinois.edu/webdocs/ilhap/county/j_franklin.html"
      },
      {
        "label": "Illinois Digital Archives, Franklin County aerial photographs, July 1938",
        "url": "https://www.idaillinois.org/digital/collection/isgs/id/71"
      }
    ]
  },
  {
    "id": "aerial-1938-franklin-index-1",
    "title": "1938 Franklin County aerial photo index, Sheet 1 (West)",
    "category": "Aerial Photography",
    "date": "1938",
    "sheet": "Sheet 1 of 2 · Franklin W",
    "note": "USDA Agricultural Adjustment Administration photographic index mosaic of Franklin County, showing the numbered 1938 aerial exposures. The title block gives the date of completion as July 25, 1938.",
    "image": "archival/maps/aerial-1938-franklin-index-1.webp",
    "thumbnail": "archival/maps/thumbs/aerial-1938-franklin-index-1.webp",
    "width": 4048,
    "height": 4800,
    "sources": [
      {
        "label": "USDA Agricultural Adjustment Administration, Franklin County–Illinois, Sheet 1 of 2, 1938; ISGS Illinois Historical Aerial Photographs (ILHAP), photo index Franklin W",
        "url": "https://chf.isgs.illinois.edu/webdocs/ilhap/county/j_franklin.html"
      }
    ]
  },
  {
    "id": "aerial-1938-franklin-index-2",
    "title": "1938 Franklin County aerial photo index, Sheet 2 (East)",
    "category": "Aerial Photography",
    "date": "1938",
    "sheet": "Sheet 2 of 2 · Franklin E",
    "note": "USDA Agricultural Adjustment Administration photographic index mosaic of Franklin County, showing the numbered 1938 aerial exposures. The title block gives the date of completion as July 25, 1938.",
    "image": "archival/maps/aerial-1938-franklin-index-2.webp",
    "thumbnail": "archival/maps/thumbs/aerial-1938-franklin-index-2.webp",
    "width": 4061,
    "height": 4800,
    "sources": [
      {
        "label": "USDA Agricultural Adjustment Administration, Franklin County–Illinois, Sheet 2 of 2, 1938; ISGS Illinois Historical Aerial Photographs (ILHAP), photo index Franklin E",
        "url": "https://chf.isgs.illinois.edu/webdocs/ilhap/county/j_franklin.html"
      }
    ]
  },
  {
    "id": "courthouse-wpa-1941-first-floor",
    "title": "Courthouse plan: first floor",
    "category": "Courthouse Floor Plans",
    "date": "1941",
    "sheet": "First Floor · p. 88",
    "note": "Measured floor plan: First Floor, with the north–south central hall, county offices and vaults, and the twin spiral stairs at the south entrance.",
    "image": "archival/maps/courthouse-wpa-1941-first-floor.webp",
    "thumbnail": "archival/maps/thumbs/courthouse-wpa-1941-first-floor.webp",
    "width": 1571,
    "height": 2265,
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
    "category": "Courthouse Floor Plans",
    "date": "1941",
    "sheet": "Second Floor · p. 89",
    "note": "Measured floor plan: Second Floor, with the central Court Room, jurors’ rooms, and Judges’ Room.",
    "image": "archival/maps/courthouse-wpa-1941-second-floor.webp",
    "thumbnail": "archival/maps/thumbs/courthouse-wpa-1941-second-floor.webp",
    "width": 1574,
    "height": 2265,
    "sources": [
      {
        "label": "WPA, Inventory of the County Archives of Illinois, No. 28: Franklin County (1941), p. 89",
        "url": "https://archive.org/details/inventoryofcount281941illi"
      }
    ]
  },
  {
    "id": "courthouse-wpa-1941-basement",
    "title": "Courthouse plan: basement",
    "category": "Courthouse Floor Plans",
    "date": "1941",
    "sheet": "Basement · p. 87",
    "note": "Measured floor plan: Basement (Junk Room, Toilet, Furnace Room). The WPA notes no material changes were ever made to the building.",
    "image": "archival/maps/courthouse-wpa-1941-basement.webp",
    "thumbnail": "archival/maps/thumbs/courthouse-wpa-1941-basement.webp",
    "width": 1574,
    "height": 2265,
    "sources": [
      {
        "label": "WPA, Inventory of the County Archives of Illinois, No. 28: Franklin County (1941), p. 87",
        "url": "https://archive.org/details/inventoryofcount281941illi"
      }
    ]
  },
  {
    "id": "courthouse-wpa-1941-attic-mezzanine",
    "title": "Courthouse plan: attic and mezzanine",
    "category": "Courthouse Floor Plans",
    "date": "1941",
    "sheet": "Attic and mezzanine · p. 90",
    "note": "Measured floor plan: Attic and the Highway Commissioner’s Office mezzanine in the south entrance tower.",
    "image": "archival/maps/courthouse-wpa-1941-attic-mezzanine.webp",
    "thumbnail": "archival/maps/thumbs/courthouse-wpa-1941-attic-mezzanine.webp",
    "width": 1571,
    "height": 2265,
    "sources": [
      {
        "label": "WPA, Inventory of the County Archives of Illinois, No. 28: Franklin County (1941), p. 90",
        "url": "https://archive.org/details/inventoryofcount281941illi"
      }
    ]
  },
  {
    "id": "sanborn-1894",
    "title": "April 1894 Sanborn map of the original town",
    "category": "Earlier Maps & Plats",
    "date": "April 1894",
    "sheet": "Original town",
    "note": "Photograph of the framed April 1894 Sanborn-Perris map of Benton’s original town, taken at Benton Public Library. This map shows April 1894, not 1925.",
    "image": "archival/maps/sanborn-1894.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1894.webp",
    "width": 1542,
    "height": 2048,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, April 1894 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_001/"
      }
    ]
  },
  {
    "id": "sanborn-1900-sheet-01",
    "title": "July 1900 Sanborn map index, Sheet 1",
    "category": "Earlier Maps & Plats",
    "date": "July 1900",
    "sheet": "Sheet 1 of 3",
    "note": "Title and index sheet of the July 1900 Sanborn fire insurance map of Benton, with additional mapped areas. This map shows July 1900, not 1925.",
    "image": "archival/maps/sanborn-1900-sheet-01.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1900-sheet-01.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, July 1900, Sheet 1 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_002/"
      }
    ]
  },
  {
    "id": "sanborn-1900-sheet-02",
    "title": "July 1900 Sanborn map of the Public Square, Sheet 2",
    "category": "Earlier Maps & Plats",
    "date": "July 1900",
    "sheet": "Sheet 2 of 3",
    "note": "Complete Sheet 2 of the July 1900 Sanborn fire insurance map, showing Benton Public Square and the Courthouse. This map shows July 1900, not 1925.",
    "image": "archival/maps/sanborn-1900-sheet-02.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1900-sheet-02.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, July 1900, Sheet 2 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_002/"
      }
    ]
  },
  {
    "id": "sanborn-1900-sheet-03",
    "title": "July 1900 Sanborn map, Sheet 3",
    "category": "Earlier Maps & Plats",
    "date": "July 1900",
    "sheet": "Sheet 3 of 3",
    "note": "Complete Sheet 3 of the July 1900 Sanborn fire insurance map of Benton. This map shows July 1900, not 1925.",
    "image": "archival/maps/sanborn-1900-sheet-03.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1900-sheet-03.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, July 1900, Sheet 3 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_002/"
      }
    ]
  },
  {
    "id": "sanborn-1910-sheet-01",
    "title": "June 1910 Sanborn map index, Sheet 1",
    "category": "Earlier Maps & Plats",
    "date": "June 1910",
    "sheet": "Sheet 1 of 4",
    "note": "Title and index sheet of the June 1910 Sanborn fire insurance map of Benton, with additional mapped areas. This map shows June 1910, not 1925.",
    "image": "archival/maps/sanborn-1910-sheet-01.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1910-sheet-01.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, June 1910, Sheet 1 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_003/"
      }
    ]
  },
  {
    "id": "sanborn-1910-sheet-02",
    "title": "June 1910 Sanborn map of the Public Square, Sheet 2",
    "category": "Earlier Maps & Plats",
    "date": "June 1910",
    "sheet": "Sheet 2 of 4",
    "note": "Complete Sheet 2 of the June 1910 Sanborn fire insurance map, showing Benton Public Square and the Courthouse. This map shows June 1910, not 1925.",
    "image": "archival/maps/sanborn-1910-sheet-02.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1910-sheet-02.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, June 1910, Sheet 2 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_003/"
      },
      {
        "label": "University of Illinois Digital Collections, June 1910 Sanborn map of Benton",
        "url": "https://digital.library.illinois.edu/items/bf7062a0-c451-0133-1d17-0050569601ca-c"
      }
    ]
  },
  {
    "id": "sanborn-1910-sheet-03",
    "title": "June 1910 Sanborn map, Sheet 3",
    "category": "Earlier Maps & Plats",
    "date": "June 1910",
    "sheet": "Sheet 3 of 4",
    "note": "Complete Sheet 3 of the June 1910 Sanborn fire insurance map of Benton. This map shows June 1910, not 1925.",
    "image": "archival/maps/sanborn-1910-sheet-03.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1910-sheet-03.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, June 1910, Sheet 3 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_003/"
      }
    ]
  },
  {
    "id": "sanborn-1910-sheet-04",
    "title": "June 1910 Sanborn map, Sheet 4",
    "category": "Earlier Maps & Plats",
    "date": "June 1910",
    "sheet": "Sheet 4 of 4",
    "note": "Complete Sheet 4 of the June 1910 Sanborn fire insurance map of Benton. This map shows June 1910, not 1925.",
    "image": "archival/maps/sanborn-1910-sheet-04.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1910-sheet-04.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, June 1910, Sheet 4 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_003/"
      }
    ]
  },
  {
    "id": "sanborn-1915-sheet-01",
    "title": "November 1915 Sanborn map index, Sheet 1",
    "category": "Earlier Maps & Plats",
    "date": "November 1915",
    "sheet": "Sheet 1 of 6",
    "note": "Title and index sheet of the November 1915 Sanborn fire insurance map of Benton, with additional mapped areas. This map shows November 1915, not 1925.",
    "image": "archival/maps/sanborn-1915-sheet-01.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1915-sheet-01.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, November 1915, Sheet 1 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_004/"
      }
    ]
  },
  {
    "id": "sanborn-1915-sheet-02",
    "title": "November 1915 Sanborn map, Sheet 2",
    "category": "Earlier Maps & Plats",
    "date": "November 1915",
    "sheet": "Sheet 2 of 6",
    "note": "Complete Sheet 2 of the November 1915 Sanborn fire insurance map of Benton. This map shows November 1915, not 1925.",
    "image": "archival/maps/sanborn-1915-sheet-02.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1915-sheet-02.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, November 1915, Sheet 2 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_004/"
      }
    ]
  },
  {
    "id": "sanborn-1915-sheet-03",
    "title": "November 1915 Sanborn map of the Public Square, Sheet 3",
    "category": "Earlier Maps & Plats",
    "date": "November 1915",
    "sheet": "Sheet 3 of 6",
    "note": "Complete Sheet 3 of the November 1915 Sanborn fire insurance map, showing Benton Public Square and the Courthouse. This map shows November 1915, not 1925.",
    "image": "archival/maps/sanborn-1915-sheet-03.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1915-sheet-03.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, November 1915, Sheet 3 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_004/"
      }
    ]
  },
  {
    "id": "sanborn-1915-sheet-04",
    "title": "November 1915 Sanborn map, Sheet 4",
    "category": "Earlier Maps & Plats",
    "date": "November 1915",
    "sheet": "Sheet 4 of 6",
    "note": "Complete Sheet 4 of the November 1915 Sanborn fire insurance map of Benton. This map shows November 1915, not 1925.",
    "image": "archival/maps/sanborn-1915-sheet-04.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1915-sheet-04.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, November 1915, Sheet 4 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_004/"
      }
    ]
  },
  {
    "id": "sanborn-1915-sheet-05",
    "title": "November 1915 Sanborn map, Sheet 5",
    "category": "Earlier Maps & Plats",
    "date": "November 1915",
    "sheet": "Sheet 5 of 6",
    "note": "Complete Sheet 5 of the November 1915 Sanborn fire insurance map of Benton. This map shows November 1915, not 1925.",
    "image": "archival/maps/sanborn-1915-sheet-05.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1915-sheet-05.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, November 1915, Sheet 5 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_004/"
      }
    ]
  },
  {
    "id": "sanborn-1915-sheet-06",
    "title": "November 1915 Sanborn map, Sheet 6",
    "category": "Earlier Maps & Plats",
    "date": "November 1915",
    "sheet": "Sheet 6 of 6",
    "note": "Complete Sheet 6 of the November 1915 Sanborn fire insurance map of Benton. This map shows November 1915, not 1925.",
    "image": "archival/maps/sanborn-1915-sheet-06.webp",
    "thumbnail": "archival/maps/thumbs/sanborn-1915-sheet-06.webp",
    "width": 3373,
    "height": 4000,
    "sources": [
      {
        "label": "Sanborn Fire Insurance Map of Benton, Illinois, November 1915, Sheet 6 (Library of Congress)",
        "url": "https://www.loc.gov/item/sanborn01733_004/"
      }
    ]
  },
  {
    "id": "historic-sites-1979-franklin-county",
    "title": "1979 historic sites map: Franklin County",
    "category": "Later County & Town Maps",
    "date": "1979",
    "sheet": "Franklin County · Graphic scale",
    "note": "Map of historic-site locations in Franklin County from the 1979 Greater Egypt regional survey. The map notes that all locations are approximate.",
    "image": "archival/maps/historic-sites-1979-franklin-county.webp",
    "thumbnail": "archival/maps/thumbs/historic-sites-1979-franklin-county.webp",
    "width": 1233,
    "height": 1600,
    "sources": [
      {
        "label": "Greater Egypt Regional Planning and Development Commission, Historic sites in the Greater Egypt Region: Franklin, Jackson, Jefferson, Perry & Williamson counties, Illinois (1979), Franklin County map (Illinois Digital Archives)",
        "url": "https://www.idaillinois.org/digital/collection/isl/id/21963/"
      }
    ]
  },
  {
    "id": "historic-sites-1979-benton",
    "title": "1979 historic sites map: Benton",
    "category": "Later County & Town Maps",
    "date": "1979",
    "sheet": "Benton · Graphic scale",
    "note": "Map of historic-site locations in Benton from the 1979 Greater Egypt regional survey. The map notes that all locations are approximate.",
    "image": "archival/maps/historic-sites-1979-benton.webp",
    "thumbnail": "archival/maps/thumbs/historic-sites-1979-benton.webp",
    "width": 1258,
    "height": 1600,
    "sources": [
      {
        "label": "Greater Egypt Regional Planning and Development Commission, Historic sites in the Greater Egypt Region: Franklin, Jackson, Jefferson, Perry & Williamson counties, Illinois (1979), Benton map (Illinois Digital Archives)",
        "url": "https://www.idaillinois.org/digital/collection/isl/id/21964/"
      }
    ]
  },
  {
    "id": "historic-sites-1979-christopher",
    "title": "1979 historic sites map: Christopher",
    "category": "Later County & Town Maps",
    "date": "1979",
    "sheet": "Christopher · Graphic scale",
    "note": "Map of historic-site locations in Christopher from the 1979 Greater Egypt regional survey. The map notes that all locations are approximate.",
    "image": "archival/maps/historic-sites-1979-christopher.webp",
    "thumbnail": "archival/maps/thumbs/historic-sites-1979-christopher.webp",
    "width": 1247,
    "height": 1600,
    "sources": [
      {
        "label": "Greater Egypt Regional Planning and Development Commission, Historic sites in the Greater Egypt Region: Franklin, Jackson, Jefferson, Perry & Williamson counties, Illinois (1979), Christopher map (Illinois Digital Archives)",
        "url": "https://www.idaillinois.org/digital/collection/isl/id/21965/"
      }
    ]
  },
  {
    "id": "historic-sites-1979-west-frankfort",
    "title": "1979 historic sites map: West Frankfort",
    "category": "Later County & Town Maps",
    "date": "1979",
    "sheet": "West Frankfort · Graphic scale",
    "note": "Map of historic-site locations in West Frankfort from the 1979 Greater Egypt regional survey. The map notes that all locations are approximate.",
    "image": "archival/maps/historic-sites-1979-west-frankfort.webp",
    "thumbnail": "archival/maps/thumbs/historic-sites-1979-west-frankfort.webp",
    "width": 1216,
    "height": 1600,
    "sources": [
      {
        "label": "Greater Egypt Regional Planning and Development Commission, Historic sites in the Greater Egypt Region: Franklin, Jackson, Jefferson, Perry & Williamson counties, Illinois (1979), West Frankfort map (Illinois Digital Archives)",
        "url": "https://www.idaillinois.org/digital/collection/isl/id/21966/"
      }
    ]
  }
];


export const ACTIVE_MAP_CATEGORIES: MapCategory[] = MAP_CATEGORIES.filter((c) =>
  COURTHOUSE_MAPS.some((m) => m.category === c),
);
