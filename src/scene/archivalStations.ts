import * as THREE from 'three';
import { assetUrl } from '../assetUrl';

export type ArchivalStationId = 'photos' | 'records';

export const ARCHIVAL_STATIONS: Record<ArchivalStationId, { title: string; x: number; z: number; rotation: number }> = {
  photos: { title: 'Historical Photos File', x: -22.6, z: -1.3, rotation: Math.atan2(5.1, -9.2) },
  records: { title: 'Courthouse Records', x: -11.9, z: -1.5, rotation: Math.atan2(-5.6, -9.0) },
};

const SERIF = 'Georgia, "Times New Roman", serif';

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function plaque(title: string, subtitle: string): THREE.CanvasTexture {
  return canvasTexture(1024, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f0d28e');
    g.addColorStop(0.48, '#d4ac5c');
    g.addColorStop(1, '#b88c40');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#4c3217';
    ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, w - 60, h - 60);
    for (const [x, y] of [[52, 52], [w - 52, 52], [52, h - 52], [w - 52, h - 52]]) {
      ctx.fillStyle = '#5c401b';
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2b1b0d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 112px ' + SERIF;
    ctx.fillText(title, w / 2, 126, w - 130);
    ctx.font = '600 48px ' + SERIF;
    ctx.fillText(subtitle, w / 2, 232, w - 150);
  });
}

function labelTexture(text: string): THREE.CanvasTexture {
  return canvasTexture(256, 96, (ctx, w, h) => {
    ctx.fillStyle = '#c6a052';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f3e7c8';
    ctx.fillRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#3d2a19';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 42px ' + SERIF;
    ctx.fillText(text, w / 2, h / 2 + 2, w - 36);
  });
}

function ledgerTexture(): THREE.CanvasTexture {
  return canvasTexture(1024, 640, (ctx, w, h) => {
    ctx.fillStyle = '#f1e3bf';
    ctx.fillRect(0, 0, w, h);
    const shade = ctx.createLinearGradient(w / 2 - 45, 0, w / 2 + 45, 0);
    shade.addColorStop(0, 'rgba(80,50,20,0)');
    shade.addColorStop(0.5, 'rgba(80,50,20,.35)');
    shade.addColorStop(1, 'rgba(80,50,20,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(w / 2 - 45, 0, 90, h);
    const pages = [
      { head: 'FRANKLIN COUNTY', rows: ['Land Records', 'Municipal Files', 'County Archives', 'City Directories'] },
      { head: 'BENTON, ILLINOIS', rows: ['Vital Records', 'Marriage Index', 'Business Records', 'Newspapers'] },
    ];
    pages.forEach((p, i) => {
      const x = i * w / 2;
      ctx.fillStyle = '#6e3828';
      ctx.textAlign = 'center';
      ctx.font = 'bold 43px ' + SERIF;
      ctx.fillText(p.head, x + w / 4, 82, 430);
      ctx.strokeStyle = '#8c6a40';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 45, 112); ctx.lineTo(x + w / 2 - 45, 112); ctx.stroke();
      p.rows.forEach((r, j) => {
        const y = 190 + j * 112;
        ctx.fillStyle = '#3b2a1b';
        ctx.textAlign = 'left';
        ctx.font = 'italic 43px ' + SERIF;
        ctx.fillText(r, x + 55, y, 410);
        ctx.strokeStyle = 'rgba(90,110,120,.45)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 45, y + 18); ctx.lineTo(x + w / 2 - 45, y + 18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 45, y + 65); ctx.lineTo(x + w / 2 - 45, y + 65); ctx.stroke();
      });
    });
  });
}

/** Freestanding dark-wood and brass archival furniture. Local origin is on the floor; local +Z is the front. */
export function buildArchivalStation(
  id: ArchivalStationId,
  mats: { darkWalnut: THREE.Material; walnut: THREE.Material; brass: THREE.Material },
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'archival-station-' + id;
  const spec = ARCHIVAL_STATIONS[id];
  g.position.set(spec.x, 0, spec.z);
  g.rotation.y = spec.rotation;
  g.scale.setScalar(0.85);

  const drawerWood = new THREE.MeshStandardMaterial({ color: 0x6b4528, roughness: 0.62 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x24160e, roughness: 0.8 });
  const paper = new THREE.MeshStandardMaterial({ color: 0xf1e4c4, roughness: 0.9 });
  const green = new THREE.MeshStandardMaterial({ color: 0x24483b, roughness: 0.8 });

  const add = (parent: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) =>
    add(g, mat, w, h, d, x, y, z);

  const face = (parent: THREE.Object3D, tex: THREE.Texture, w: number, h: number, x: number, y: number, z: number, glow = 0.32) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: glow, roughness: 0.55 }),
    );
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  const drawer = (x: number, y: number, z: number, w: number, h: number, label: string) => {
    box(drawerWood, w, h, 0.1, x, y, z);
    box(mats.brass, w * 0.42, h * 0.34, 0.035, x, y + h * 0.12, z + 0.065);
    face(g, labelTexture(label), w * 0.38, h * 0.27, x, y + h * 0.12, z + 0.086, 0.18);
    // Brass bail pull.
    box(mats.brass, w * 0.3, 0.055, 0.09, x, y - h * 0.25, z + 0.12);
    for (const s of [-1, 1]) box(mats.brass, 0.06, 0.1, 0.1, x + s * w * 0.14, y - h * 0.25, z + 0.08);
  };

  const sign = (y: number, z: number, w: number, title: string, subtitle: string) => {
    const h = w * 320 / 1024;
    box(mats.darkWalnut, w + 0.22, h + 0.22, 0.16, 0, y, z);
    box(mats.brass, w + 0.08, h + 0.08, 0.04, 0, y, z + 0.09);
    const p = face(g, plaque(title, subtitle), w, h, 0, y, z + 0.116, 0.48);
    p.name = 'archival-station-' + id + '-plaque';
    // Stepped Art Deco crest.
    box(mats.darkWalnut, w * 0.55, 0.13, 0.16, 0, y + h / 2 + 0.17, z);
    box(mats.brass, w * 0.22, 0.1, 0.18, 0, y + h / 2 + 0.28, z);
  };

  if (id === 'photos') {
    const w = 3.7;
    const d = 1.9;
    for (const x of [-1.55, 1.55]) for (const z of [-0.7, 0.7]) {
      box(mats.darkWalnut, 0.28, 0.55, 0.28, x, 0.275, z);
      box(mats.brass, 0.3, 0.1, 0.3, x, 0.05, z);
    }
    box(mats.darkWalnut, w, 2.65, d, 0, 1.82, 0);
    box(mats.walnut, w + 0.28, 0.18, d + 0.28, 0, 3.22, 0);
    box(mats.walnut, w + 0.16, 0.16, d + 0.12, 0, 0.55, 0);
    box(mats.brass, w + 0.3, 0.045, d + 0.3, 0, 3.12, 0);
    for (const s of [-1, 1]) {
      box(mats.walnut, 0.16, 2.55, 0.12, s * (w / 2 - 0.08), 1.82, d / 2 + 0.02);
      for (const y of [0.75, 2.9]) box(mats.brass, 0.2, 0.2, 0.05, s * (w / 2 - 0.1), y, d / 2 + 0.1);
    }
    const labels = ['SQUARE', 'COURTHOUSE', 'MAPS', 'ADVERTISEMENTS', 'FAMILIES'];
    labels.forEach((l, i) => drawer(0, 2.82 - i * 0.49, d / 2 + 0.04, w - 0.48, 0.43, l));

    // Upright display frame holding mounted photographs.
    const back = -0.55;
    for (const s of [-1, 1]) box(mats.darkWalnut, 0.16, 3.15, 0.16, s * 1.55, 4.85, back);
    box(mats.darkWalnut, 3.4, 1.85, 0.16, 0, 4.25, back);
    box(green, 3.12, 1.58, 0.04, 0, 4.25, back + 0.1);

    const loader = new THREE.TextureLoader();
    const photos = [
      { path: 'archival/courthouse-1912-prospects.webp', x: -0.98, w: 0.92, h: 0.569, y: 4.2 },
      { path: 'archival/ward-building-street-scene-1912.webp', x: 0, w: 0.92, h: 0.569, y: 4.43 },
      { path: 'archival/first-national-bank-1920s.webp', x: 0.98, w: 0.72, h: 0.876, y: 4.25 },
    ];
    for (const p of photos) {
      box(paper, p.w + 0.14, p.h + 0.22, 0.035, p.x, p.y, back + 0.14);
      const tex = loader.load(assetUrl(p.path));
      tex.colorSpace = THREE.SRGBColorSpace;
      face(g, tex, p.w, p.h, p.x, p.y + 0.03, back + 0.162, 0.35);
    }
    sign(5.85, back, 3.55, 'Historical Photos File', 'PHOTOGRAPHS · MAPS · ADVERTISEMENTS');
  } else {
    const w = 3.25;
    const d = 1.75;
    box(mats.darkWalnut, w + 0.18, 0.28, d + 0.16, 0, 0.14, 0);
    box(mats.darkWalnut, w, 3.0, d, 0, 1.72, 0);
    box(mats.walnut, w + 0.3, 0.18, d + 0.3, 0, 3.3, 0);
    box(mats.brass, w + 0.32, 0.045, d + 0.32, 0, 3.2, 0);

    // Paneled lower cupboard doors.
    for (const s of [-1, 1]) {
      box(mats.walnut, 1.43, 1.05, 0.09, s * 0.76, 0.91, d / 2 + 0.04);
      box(dark, 1.12, 0.76, 0.04, s * 0.76, 0.91, d / 2 + 0.1);
      box(drawerWood, 1.02, 0.66, 0.04, s * 0.76, 0.91, d / 2 + 0.125);
      box(mats.brass, 0.07, 0.25, 0.09, s * 0.16, 0.95, d / 2 + 0.17);
    }
    // Index-card drawers.
    const labels = ['LAND', '1838–', '1900–', '1910–', '1920–', 'INDEX'];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const n = r * 3 + c;
        drawer(-0.98 + c * 0.98, 2.88 - r * 0.53, d / 2 + 0.04, 0.9, 0.47, n < labels.length ? labels[n] : ['A–F', 'G–M', 'N–Z'][c]);
      }
    }

    // Slanted reading desk with an open ledger.
    const desk = new THREE.Group();
    desk.position.set(0, 3.85, 0.12);
    desk.rotation.x = -0.95;
    g.add(desk);
    box(mats.darkWalnut, 2.6, 0.45, 1.25, 0, 3.6, -0.05);
    add(desk, mats.walnut, 2.85, 1.65, 0.12, 0, 0, 0);
    add(desk, mats.brass, 2.65, 0.06, 0.12, 0, -0.77, 0.10);
    add(desk, new THREE.MeshStandardMaterial({ color: 0x5c2b20, roughness: 0.7 }), 2.5, 1.5, 0.08, 0, 0, 0.1);
    face(desk, ledgerTexture(), 2.34, 1.38, 0, 0, 0.145, 0.38);

    const back = -0.72;
    for (const s of [-1, 1]) box(mats.darkWalnut, 0.17, 3.2, 0.17, s * 1.43, 4.95, back);
    // Bound ledgers standing on a small upper shelf.
    box(mats.walnut, 3.0, 0.12, 0.55, 0, 4.55, back + 0.12);
    const colors = [0x6d3026, 0x2d4b40, 0x3b3f55, 0x79552f, 0x5b2c2b, 0x314d3d, 0x6b4a2c];
    colors.forEach((color, i) => {
      const h = 0.62 + (i % 3) * 0.07;
      const x = -1.05 + i * 0.35;
      box(new THREE.MeshStandardMaterial({ color, roughness: 0.75 }), 0.27, h, 0.4, x, 4.61 + h / 2, back + 0.12);
      for (const yy of [0.13, h - 0.13]) box(mats.brass, 0.28, 0.035, 0.41, x, 4.61 + yy, back + 0.12);
    });
    sign(6.0, back, 3.35, 'Courthouse Records', 'LAND · GOVERNMENT · VITAL RECORDS');
  }

  g.traverse((o) => {
    o.userData.archivalStation = id;
    o.userData.noBatch = true;
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}
