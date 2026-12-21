import { assetUrl } from '../assetUrl';
import { BUILDINGS } from '../data/buildings';
import { LANDMARKS } from '../data/landmarks';
import { evidenceLabel, type BuildingSpec } from '../data/layout';
import type { DialogueProvider } from '../dialogue/provider';
import type { NpcSpec } from '../data/npcs';

export class Hud {
  private inspectEl = document.getElementById('inspect')!;
  private dialogueEl = document.getElementById('dialogue')!;
  private helpEl = document.getElementById('help')!;
  private landmarksEl = document.getElementById('landmarks')!;
  private minimap = document.getElementById('minimap') as HTMLCanvasElement;
  private promptEl = document.getElementById('npc-prompt')!;
  onLandmark: (id: string) => void = () => undefined;
  onCloseDialogue: () => void = () => undefined;

  mountLandmarks(): void {
    this.landmarksEl.innerHTML = LANDMARKS.map(
      (l) => `<button type="button" data-landmark="${l.id}">${l.label}</button>`,
    ).join('');
    this.landmarksEl.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button');
      if (btn?.dataset.landmark) this.onLandmark(btn.dataset.landmark);
    });
    this.minimap.addEventListener('click', (e) => {
      const rect = this.minimap.getBoundingClientRect();
      const u = (e.clientX - rect.left) / rect.width;
      const v = (e.clientY - rect.top) / rect.height;
      const x = (u - 0.5) * 460;
      const z = (v - 0.5) * 460;
      let best = LANDMARKS[0];
      let bestD = Infinity;
      for (const l of LANDMARKS) {
        const d = Math.hypot(l.lookX - x, l.lookZ - z);
        if (d < bestD) {
          bestD = d;
          best = l;
        }
      }
      if (bestD < 70) this.onLandmark(best.id);
    });
  }

  showChrome(): void {
    for (const id of ['hud-top', 'landmarks', 'minimap-wrap', 'hint']) {
      document.getElementById(id)?.classList.remove('hidden');
    }
    if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900) {
      document.getElementById('touch-pad')?.classList.remove('hidden');
    }
  }

  hideLoading(): void {
    document.getElementById('loading')?.classList.add('hidden');
  }

  setLoading(text: string): void {
    const el = document.getElementById('loading-status');
    if (el) el.textContent = text;
  }

  setModeLabel(orbit: boolean): void {
    const btn = document.getElementById('btn-mode');
    if (btn) btn.textContent = orbit ? 'Walk' : 'Overview';
  }

  setTimeLabel(label: string): void {
    const btn = document.getElementById('btn-tod');
    if (btn) btn.textContent = label;
  }

  setEvidenceLabel(on: boolean): void {
    const btn = document.getElementById('btn-evidence');
    if (btn) btn.textContent = on ? 'Evidence on' : 'Evidence';
    btn?.classList.toggle('active', on);
  }

  setLockLabel(locked: boolean): void {
    const btn = document.getElementById('btn-lock');
    if (btn) btn.textContent = locked ? 'Look: locked' : 'Look: drag';
  }

  openInspect(spec: BuildingSpec): void {
    this.closeDialogue();
    const photo = spec.photoRef
      ? `<img class="inspect-photo" src="${spec.photoRef}" alt="${spec.title} historical reference" />`
      : '';
    this.inspectEl.innerHTML = `
      <button type="button" class="drawer-close" data-close="inspect">Close</button>
      <p class="eyebrow">${spec.address}</p>
      <h2>${spec.title}</h2>
      <span class="badge badge-${spec.evidence}">${evidenceLabel(spec.evidence)}</span>
      ${photo}
      <dl>
        <div><dt>Stories / height</dt><dd>${spec.stories} / ${spec.height} ft</dd></div>
        <div><dt>Material</dt><dd>${spec.material}</dd></div>
        <div><dt>Sanborn occupancy</dt><dd>${spec.occupancy}</dd></div>
        <div><dt>1925 business</dt><dd>${spec.business}</dd></div>
      </dl>
      <p>${spec.businessNote}</p>
      <p class="note">${spec.notes}</p>
    `;
    this.inspectEl.classList.remove('hidden');
  }

  closeInspect(): void {
    this.inspectEl.classList.add('hidden');
  }

  openDialogue(npc: NpcSpec, provider: DialogueProvider): void {
    this.closeInspect();
    const qs = provider.questions(npc.id);
    this.dialogueEl.innerHTML = `
      <button type="button" class="drawer-close" data-close="dialogue">Close</button>
      <p class="eyebrow">${npc.role}</p>
      <h2>${npc.name}</h2>
      <p class="speech">${provider.greeting(npc.id)}</p>
      <div class="questions">
        ${qs.map((q) => `<button type="button" data-q="${q.id}">${q.label}</button>`).join('')}
      </div>
      <p class="answer" id="dialogue-answer"></p>
    `;
    this.dialogueEl.classList.remove('hidden');
    this.dialogueEl.onclick = (e) => {
      const t = e.target as HTMLElement;
      if (t.dataset.close === 'dialogue') this.closeDialogue();
      if (t.dataset.q) {
        const ans = document.getElementById('dialogue-answer');
        if (ans) ans.textContent = provider.answer(npc.id, t.dataset.q);
      }
    };
  }

  closeDialogue(): void {
    this.dialogueEl.classList.add('hidden');
    this.onCloseDialogue();
  }

  toggleHelp(force?: boolean): void {
    const open = force ?? this.helpEl.classList.contains('hidden');
    if (open) {
      this.helpEl.innerHTML = `
        <div class="modal-card">
          <button type="button" class="drawer-close" data-close="help">Close</button>
          <p class="eyebrow">How to visit</p>
          <h2 id="help-title">Walking the 1925 square</h2>
          <ul>
            <li>WASD or arrow keys walk the sidewalks, streets, and courthouse lawn.</li>
            <li>Drag to look. Use Look to toggle pointer lock.</li>
            <li>Overview lifts the camera above the square.</li>
            <li>Click a building for Sanborn facts and the evidence badge.</li>
            <li>Click a neighbor to talk. Questions stay grounded in 1925 records.</li>
            <li>Evidence colors: gold photo-verified, blue Sanborn plus roster, tan inferred fronts.</li>
            <li>Time of day cycles Daylight, Golden Hour, and 1925 Evening.</li>
          </ul>
          <p class="note">Massing follows the September 1925 Sanborn map. Only the courthouse, First National Bank Building, and Capitol Theatre have period facade photographs. South and west fronts are reconstructed.</p>
          <img class="inspect-photo" src="${assetUrl('refs/sanborn-1925-square-crop.jpg')}" alt="1925 Sanborn map of the Benton Public Square" />
        </div>
      `;
      this.helpEl.classList.remove('hidden');
    } else {
      this.helpEl.classList.add('hidden');
    }
  }

  setPrompt(text: string | null): void {
    if (!text) {
      this.promptEl.classList.add('hidden');
      return;
    }
    this.promptEl.textContent = text;
    this.promptEl.classList.remove('hidden');
  }

  drawMinimap(px: number, pz: number, yaw: number): void {
    const ctx = this.minimap.getContext('2d');
    if (!ctx) return;
    const w = this.minimap.width;
    const h = this.minimap.height;
    const to = (x: number, z: number) => [((x + 230) / 460) * w, ((z + 230) / 460) * h] as const;
    ctx.fillStyle = '#d8c8a4';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#6a8a48';
    const [lx, lz] = to(-130.5, -123.7);
    const [lx2, lz2] = to(129.8, 142.6);
    ctx.fillRect(lx, lz, lx2 - lx, lz2 - lz);
    ctx.fillStyle = '#c9a090';
    for (const b of BUILDINGS) {
      if (b.id === 'courthouse') continue;
      const [x0, z0] = to(b.x0, b.z0);
      const [x1, z1] = to(b.x1, b.z1);
      ctx.fillRect(x0, z0, x1 - x0, z1 - z0);
    }
    ctx.fillStyle = '#e8d8c0';
    ctx.beginPath();
    ctx.moveTo(...to(-11, -38));
    ctx.lineTo(...to(11, -38));
    ctx.lineTo(...to(40, 17));
    ctx.lineTo(...to(-40, 17));
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8b2e2e';
    for (const l of LANDMARKS) {
      const [x, z] = to(l.lookX, l.lookZ);
      ctx.beginPath();
      ctx.arc(x, z, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    const [pxm, pzm] = to(px, pz);
    ctx.save();
    ctx.translate(pxm, pzm);
    ctx.rotate(-yaw);
    ctx.fillStyle = '#1c2418';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 6);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  bindChrome(): void {
    this.inspectEl.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).dataset.close === 'inspect') this.closeInspect();
    });
    this.helpEl.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).dataset.close === 'help') this.toggleHelp(false);
    });
  }
}
