import { assetUrl } from '../assetUrl';
import { BUILDINGS } from '../data/buildings';
import { LANDMARKS } from '../data/landmarks';
import { INTERIOR_VIEWS, type InteriorViewId } from '../scene/courthouseInterior';
import { evidenceLabel, type BuildingSpec } from '../data/layout';
import type { DialogueProvider } from '../dialogue/provider';
import type { NpcSpec } from '../data/npcs';
import type { TimeOfDay } from '../scene/atmosphere';

function renderTenants(spec: BuildingSpec): string {
  if (!spec.tenants || spec.tenants.length === 0) return '';
  const items = spec.tenants
    .map(
      (t) =>
        `<li><span class="tenant-name">${esc(t.name)}</span>${
          t.detail ? `<span class="tenant-detail">${esc(t.detail)}</span>` : ''
        }<span class="tenant-source">${esc(t.source)}</span></li>`,
    )
    .join('');
  return `
      <section class="tenant-roster" aria-label="Tenants and offices inside">
        <h3>Tenants &amp; Offices Inside</h3>
        ${spec.tenantSource ? `<p class="tenant-src-note">${esc(spec.tenantSource)}</p>` : ''}
        <ul>${items}</ul>
      </section>`;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const SUBMIT_FORM_BASE =
  'https://docs.google.com/forms/d/e/1FAIpQLScjIGrLQude0OIGSaFPvsV8EtFj5JFA8wKTvrJOvKpKSdANZA/viewform?usp=pp_url&entry.1868000717=';

/** Pre-filled Google Form link so visitors can send a photo, memory, or correction for this building. */
function renderSubmitMemory(spec: BuildingSpec): string {
  const address = (spec.address ?? '').trim();
  const label = address ? `${spec.title} (${address})` : spec.title;
  const href = SUBMIT_FORM_BASE + encodeURIComponent(label);
  return `
      <div class="submit-memory">
        <a class="submit-memory-btn" href="${esc(href)}" target="_blank" rel="noopener noreferrer">Submit a Photo or Memory</a>
        <p class="submit-memory-caption">Have an old photo, family story, or correction for this spot?</p>
      </div>`;
}

export class Hud {
  private inspectEl = document.getElementById('inspect')!;
  private dialogueEl = document.getElementById('dialogue')!;
  private helpEl = document.getElementById('help')!;
  private landmarksEl = document.getElementById('landmarks')!;
  private minimap = document.getElementById('minimap') as HTMLCanvasElement;
  private promptEl = document.getElementById('npc-prompt')!;
  onLandmark: (id: string) => void = () => undefined;
  onInteriorView: (id: InteriorViewId) => void = () => undefined;
  onToggleInterior: () => void = () => undefined;
  onOpenCourthouseNotes: () => void = () => undefined;
  onCloseDialogue: () => void = () => undefined;
  onInspectOpen: (id: string) => void = () => undefined;
  onInspectClose: () => void = () => undefined;
  private hoverPillEl: HTMLElement | null = null;

  mountLandmarks(): void {
    this.landmarksEl.innerHTML = LANDMARKS.map(
      (l) => `<button type="button" data-landmark="${l.id}">${l.label}</button>`,
    ).join('');
    this.landmarksEl.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button');
      if (!btn) return;
      if (btn.dataset.landmark) this.onLandmark(btn.dataset.landmark);
      if (btn.dataset.interiorView) this.onInteriorView(btn.dataset.interiorView as InteriorViewId);
      if (btn.dataset.interiorAction === 'notes') this.onOpenCourthouseNotes();
      if (btn.dataset.interiorAction === 'exit') this.onToggleInterior();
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

  setInteriorMode(inside: boolean): void {
    const btn = document.getElementById('btn-interior');
    if (btn) {
      btn.textContent = inside ? 'Exit to Square' : 'Enter Courthouse';
      btn.classList.toggle('active', inside);
    }
    const modeBtn = document.getElementById('btn-mode');
    const todBtn = document.getElementById('btn-tod');
    const evBtn = document.getElementById('btn-evidence');
    modeBtn?.classList.toggle('hidden', inside);
    todBtn?.classList.toggle('hidden', inside);
    evBtn?.classList.toggle('hidden', inside);
    document.getElementById('minimap-wrap')?.classList.toggle('hidden', inside);

    const hint = document.getElementById('hint');
    if (hint) {
      hint.textContent = inside
        ? 'WASD or arrows to walk (climb the spiral stairs!) · drag to look · press E near doors to exit'
        : 'WASD or arrows to walk · drag to look · click Courthouse doors or a building/neighbor';
    }

    if (inside) {
      this.landmarksEl.innerHTML = [
        ...INTERIOR_VIEWS.map(
          (v) => `<button type="button" data-interior-view="${v.id}">${v.label}</button>`,
        ),
        '<button type="button" data-interior-action="notes">Courthouse Notes</button>',
        '<button type="button" data-interior-action="exit">Exit to Square</button>',
      ].join('');
    } else {
      this.landmarksEl.innerHTML = LANDMARKS.map(
        (l) => `<button type="button" data-landmark="${l.id}">${l.label}</button>`,
      ).join('');
    }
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

  setSoundLabel(on: boolean): void {
    const btn = document.getElementById('btn-sound');
    if (btn) {
      btn.textContent = on ? 'Sound: On' : 'Sound: Off';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    btn?.classList.toggle('active', on);
  }

  setLockLabel(locked: boolean): void {
    const btn = document.getElementById('btn-lock');
    if (btn) btn.textContent = locked ? 'Look: locked' : 'Look: drag';
  }

  openInspect(spec: BuildingSpec): void {
    this.closeDialogue();
    const photo = spec.photoRef
      ? `<figure class="inspect-archival">
          <img class="inspect-photo" src="${spec.photoRef}" alt="${esc(spec.photoCaption ?? spec.title)}" decoding="async" />
          ${spec.photoCaption ? `<figcaption>${esc(spec.photoCaption)}</figcaption>` : ''}
        </figure>`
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
      ${renderTenants(spec)}
      <p class="note">${spec.notes}</p>
      ${spec.id === 'courthouse' ? '<button type="button" class="hud-btn" data-enter-courthouse="1" style="margin-top:0.6rem;width:100%">Enter 1925 Courthouse Interior</button>' : ''}
      ${renderSubmitMemory(spec)}
    `;
    this.inspectEl.classList.remove('hidden');
    this.onInspectOpen(spec.id);
  }

  closeInspect(): void {
    const wasOpen = !this.inspectEl.classList.contains('hidden');
    this.inspectEl.classList.add('hidden');
    if (wasOpen) this.onInspectClose();
  }

  get inspectOpen(): boolean {
    return !this.inspectEl.classList.contains('hidden');
  }

  /** Small warm pill naming the building currently hovered / aimed at. */
  setHoverPill(text: string | null, locked = false): void {
    if (!this.hoverPillEl) {
      const el = document.createElement('div');
      el.id = 'hover-pill';
      el.className = 'hover-pill hidden';
      el.setAttribute('aria-hidden', 'true');
      document.getElementById('app')?.appendChild(el);
      this.hoverPillEl = el;
    }
    const el = this.hoverPillEl;
    el.classList.toggle('locked', locked);
    if (!text) {
      el.classList.add('hidden');
      return;
    }
    if (el.textContent !== text) el.textContent = text;
    el.classList.remove('hidden');
  }

  setCrosshair(visible: boolean, active: boolean): void {
    let el = document.getElementById('aim-crosshair');
    if (!el) {
      if (!visible) return;
      el = document.createElement('div');
      el.id = 'aim-crosshair';
      el.className = 'aim-crosshair';
      el.setAttribute('aria-hidden', 'true');
      document.getElementById('app')?.appendChild(el);
    }
    el.classList.toggle('hidden', !visible);
    el.classList.toggle('active', active);
  }

  openDialogue(npc: NpcSpec, provider: DialogueProvider, tod?: TimeOfDay): void {
    this.closeInspect();
    const renderNode = (nodeId: string) => {
      const node = provider.getNode(npc.id, nodeId, tod);
      const portraitHtml = npc.portrait
        ? `<figure class="portrait-card">
            <img class="portrait-img" src="${assetUrl(npc.portrait)}" alt="${npc.portraitKind === 'archival' ? 'Archival photograph of' : 'Illustrated 1925-style portrait of'} ${npc.name}" width="256" height="320" decoding="async" />
            <figcaption class="portrait-tag">${npc.portraitKind === 'archival' ? 'Archival Photo' : '1925 Portrait'}</figcaption>
          </figure>`
        : '';
      this.dialogueEl.innerHTML = `
        <div class="dialogue-head">
          ${portraitHtml}
          <div class="dialogue-title">
            <p class="eyebrow">${npc.role}</p>
            <h2>${npc.name}</h2>
          </div>
          <button type="button" class="drawer-close" data-close="dialogue">Close</button>
        </div>
        <p class="speech">${node.text}</p>
        <div class="questions">
          ${node.choices
            .map((c) => `<button type="button" data-next="${c.nextId}">${c.label}</button>`)
            .join('')}
        </div>
      `;
    };
    renderNode('root');
    this.dialogueEl.classList.remove('hidden');
    this.dialogueEl.onclick = (e) => {
      const t = (e.target as HTMLElement).closest('button') as HTMLElement | null;
      if (!t) return;
      if (t.dataset.close === 'dialogue') {
        this.closeDialogue();
        return;
      }
      if (t.dataset.next) {
        renderNode(t.dataset.next);
      }
    };
  }

  openTownsfolkRemark(name: string, role: string, remark: string): void {
    this.closeInspect();
    this.dialogueEl.innerHTML = `
      <div class="dialogue-head">
        <div>
          <p class="eyebrow">${role}</p>
          <h2>${name}</h2>
        </div>
        <button type="button" class="drawer-close" data-close="dialogue">Close</button>
      </div>
      <p class="speech">${remark}</p>
    `;
    this.dialogueEl.classList.remove('hidden');
    this.dialogueEl.onclick = (e) => {
      const t = (e.target as HTMLElement).closest('button') as HTMLElement | null;
      if (!t) return;
      if (t.dataset.close === 'dialogue') {
        this.closeDialogue();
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

  drawMinimap(px: number, pz: number, heading: number): void {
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
    // heading: 0 = looking North (-z, up on the minimap), +PI/2 = East (right).
    // The triangle tip is drawn at (0, -7), pointing up at heading 0.
    ctx.rotate(heading);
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
      const el = e.target as HTMLElement;
      if (el.dataset.close === 'inspect') this.closeInspect();
      if (el.dataset.enterCourthouse === '1') {
        this.closeInspect();
        this.onToggleInterior();
      }
    });
    this.helpEl.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).dataset.close === 'help') this.toggleHelp(false);
    });
  }
}
