# Benton, Illinois — 1925 Public Square

A walkable Three.js recreation of the Franklin County seat square in September 1925, laid out from the Sanborn Fire Insurance Map and the accompanying historical dossier.

## Run

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## What is documented

- Building footprints, story counts, heights, and materials follow Sheet 2 of the September 1925 Sanborn map.
- Photo-verified facades: 1874–75 courthouse (1916 postcard), First National Bank Building (1922 Scarab), Capitol Theatre (1924 exterior).
- Business names come from 1921–1929 Scarab ads and Sanborn occupancy labels. Most other storefronts are period infill and are marked that way in the evidence overlay.

## GitHub Pages

The public test build is meant for `https://capman415.github.io/benton-1925-square/`.
That build uses `npm run build:pages` so asset paths include the repository name.

## Controls

- Walk: WASD or arrows, drag to look, optional pointer lock
- Overview: elevated orbit camera
- Landmarks, minimap, evidence overlay, and time of day are in the HUD
