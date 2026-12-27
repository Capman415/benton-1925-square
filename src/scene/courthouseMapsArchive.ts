
import * as THREE from 'three';

export const MAPS_ARCHIVE_POSITION = { x: -11.3, y: 6.8, z: -11.18 };

/** Adds the archive plaque and interaction to the existing County Clerk's county map. */
export function attachMapsArchive(
  g: THREE.Group,
  w: number,
  h: number,
  mats: { darkWalnut: THREE.Material; brass: THREE.Material },
): void {
  g.name = 'archival-station-maps';

  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 400;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#f0d28e');
  grad.addColorStop(0.48, '#d4ac5c');
  grad.addColorStop(1, '#b88c40');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#4c3217';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, c.width - 28, c.height - 28);
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, c.width - 72, c.height - 72);
  for (const [x, y] of [[68, 68], [c.width - 68, 68], [68, c.height - 68], [c.width - 68, c.height - 68]]) {
    ctx.fillStyle = '#5c401b';
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2b1b0d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 142px Georgia, "Times New Roman", serif';
  ctx.fillText('COURTHOUSE MAPS ARCHIVE', c.width / 2, 158, c.width - 190);
  ctx.font = '600 62px Georgia, "Times New Roman", serif';
  ctx.fillText('SANBORN MAPS · AERIAL PHOTOGRAPHS · FLOOR PLANS', c.width / 2, 300, c.width - 220);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  // Fit between the bottom of the frame (y = 4.91) and the wainscoting (y = 3.6).
  const pw = 4.7;
  const ph = pw * c.height / c.width;
  const py = -h / 2 - 0.19 - 0.14 - 0.07 - ph / 2;
  const box = (mat: THREE.Material, bw: number, bh: number, bd: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  box(mats.darkWalnut, pw + 0.18, ph + 0.14, 0.14, 0, py, 0.07);
  box(mats.brass, pw + 0.06, ph + 0.05, 0.04, 0, py, 0.155);
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(pw, ph),
    new THREE.MeshStandardMaterial({
      map: tex,
      emissive: 0xffffff,
      emissiveMap: tex,
      emissiveIntensity: 0.55,
      roughness: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  plaque.name = 'archival-station-maps-plaque';
  plaque.position.set(0, py, 0.185);
  g.add(plaque);

  const face = g.children.find((o) => (o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry instanceof THREE.PlaneGeometry && o !== plaque) as THREE.Mesh | undefined;
  if (face) face.name = 'archival-station-maps-face';

  // Golden trim appears only while the visitor points at the map or its plaque.
  const highlight = new THREE.Group();
  highlight.name = 'archival-station-maps-highlight';
  highlight.visible = false;
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd978 });
  const hw = w + 0.5;
  const hh = h + 0.5;
  const t = 0.1;
  for (const [bw, bh, x, y] of [
    [hw + t, t, 0, hh / 2],
    [hw + t, t, 0, -hh / 2],
    [t, hh + t, -hw / 2, 0],
    [t, hh + t, hw / 2, 0],
  ]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.08), glow);
    m.position.set(x, y, 0.24);
    m.raycast = () => undefined;
    highlight.add(m);
  }
  g.add(highlight);

  g.traverse((o) => {
    o.userData.archivalStation = 'maps';
    o.userData.noBatch = true;
  });
}
