import { assetUrl } from '../assetUrl';
import { hasVoiceClip } from '../audio/npcVoice';
import { FamilyLineagesModal } from './familyLineages';
import { ArchivalStationModal } from './archivalStations';
import { BUILDINGS } from '../data/buildings';
import { LANDMARKS } from '../data/landmarks';
import { INTERIOR_VIEWS, type InteriorViewId } from '../scene/courthouseInterior';
import { archivalPhotos, evidenceLabel, LAYOUT, COURTHOUSE_OUTLINE, type ArchivalPhoto, type BuildingSpec } from '../data/layout';
import { CHRONICLER_MAPS_NOTE, type DialogueProvider } from '../dialogue/provider';
import type { NpcSpec } from '../data/npcs';
import type { TimeOfDay } from '../scene/atmosphere';
import { queryChronicle, type ChronicleEntry, type ChronicleResult } from '../data/chronicleSearch';
import { chronicleEntryById } from '../data/chronicleBrowse';
import {
  CHRONICLE_SOURCES,
  SOURCE_CATEGORIES,
  sourcesForCitation,
  type ChronicleSource,
  type SourceLink,
} from '../data/chronicleSources';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sourceLinkHtml(link: SourceLink): string {
  return `<a class="chronicler-link" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} ↗</a>`;
}

/** Verified external links for the sources behind one citation (deduplicated). */
function citationLinksHtml(citation: string): string {
  const links: SourceLink[] = [];
  for (const src of sourcesForCitation(citation)) {
    for (const l of src.links) if (!links.some((x) => x.url === l.url)) links.push(l);
  }
  if (links.length === 0) return '';
  return `<p class="chronicler-links"><span class="chronicler-links-label">View online:</span> ${links.map(sourceLinkHtml).join(' <span class="chronicler-sep">·</span> ')}</p>`;
}


/** Grouped directory or chronological timeline returned by a browse query. */
function browseHtml(result: ChronicleResult): string {
  const groups = (result.groups ?? [])
    .map((g) => {
      const items = g.items
        .map((item) => {
          const refs = item.refs.map((id) => chronicleEntryById(id)).filter((e): e is ChronicleEntry => Boolean(e));
          const sources = [...new Set(refs.map((e) => e.source))];
          const when = item.when ? `<span class="chronicler-when">${escapeHtml(item.when)}</span> ` : '';
          const detail = item.detail ? `<p>${escapeHtml(item.detail)}</p>` : '';
          const src = sources.length
            ? `<p class="chronicler-source"><strong>Source:</strong> ${sources.map(escapeHtml).join('; ')}</p>${sources.map(citationLinksHtml).join('')}`
            : '';
          return `<li class="chronicler-browse-item">${when}<strong>${escapeHtml(item.name)}</strong>${detail}${src}</li>`;
        })
        .join('');
      return `<section class="chronicler-browse-group"><h3>${escapeHtml(g.title)} <span class="chronicler-count">${g.items.length}</span></h3><ul>${items}</ul></section>`;
    })
    .join('');
  return `<h3 class="chronicler-browse-title">${escapeHtml(result.browseTitle ?? '')}</h3><p class="chronicler-text">${escapeHtml(result.answer)}</p><div class="chronicler-browse">${groups}</div>`;
}

function directorySourceHtml(src: ChronicleSource): string {
  const links = src.links.length
    ? `<span class="chronicler-links">${src.links.map(sourceLinkHtml).join(' <span class="chronicler-sep">·</span> ')}</span>`
    : `<span class="chronicler-offline">${escapeHtml(src.note ?? 'Physical / offline record')}</span>`;
  return `<li><span class="chronicler-cite">${escapeHtml(src.citation)}</span> ${links}</li>`;
}

/** Full, categorized directory of every archival source behind the Living Benton Chronicle. */
function sourceDirectoryHtml(): string {
  const groups = SOURCE_CATEGORIES.map((cat) => {
    const items = CHRONICLE_SOURCES.filter((s) => s.category === cat);
    if (items.length === 0) return '';
    return `<section class="chronicler-source-group"><h3>${escapeHtml(cat)}</h3><ul>${items.map(directorySourceHtml).join('')}</ul></section>`;
  }).join('');
  const linked = new Set(CHRONICLE_SOURCES.flatMap((s) => s.links.map((l) => l.url))).size;
  return `<div class="chronicler-directory"><p class="chronicler-dir-summary">${CHRONICLE_SOURCES.length} archival sources · ${linked} verified online links</p>${groups}</div>`;
}

function renderTenants(spec: BuildingSpec): string {
  if (!spec.tenants || spec.tenants.length === 0) return '';
  const item = (t: (typeof spec.tenants)[number]) =>
    `<li><span class="tenant-name">${esc(t.name)}</span>${
      t.detail ? `<span class="tenant-detail">${esc(t.detail)}</span>` : ''
    }<span class="tenant-source">${esc(t.source)}</span></li>`;
  const current = spec.tenants.filter((t) => !t.era || t.era === '1925');
  const earlier = spec.tenants.filter((t) => t.era === 'earlier');
  const later = spec.tenants.filter((t) => t.era === 'later');
  const currentBlock =
    current.length > 0
      ? `<h4 class="tenant-era">1925 Tenants &amp; Offices</h4><ul>${current.map(item).join('')}</ul>`
      : `<h4 class="tenant-era">1925 Tenants &amp; Offices</h4><p class="tenant-empty">No upstairs tenant of this building is confirmed for 1925 in the sources found so far.</p>`;
  const earlierBlock =
    earlier.length > 0
      ? `<h4 class="tenant-era tenant-era-former">Earlier / Former Tenants</h4><p class="tenant-era-note">Documented here before 1925, or moved to another building before 1925. Not confirmed as 1925 tenants of this building.</p><ul>${earlier.map(item).join('')}</ul>`
      : '';
  const laterBlock =
    later.length > 0
      ? `<h4 class="tenant-era tenant-era-former">Later / Post-1925 Tenants</h4><ul>${later.map(item).join('')}</ul>`
      : '';
  return `
      <section class="tenant-roster" aria-label="Tenants and offices inside">
        <h3>Tenants &amp; Offices Inside</h3>
        ${spec.tenantSource ? `<p class="tenant-src-note">${esc(spec.tenantSource)}</p>` : ''}
        ${currentBlock}
        ${earlierBlock}
        ${laterBlock}
      </section>`;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const SUBMIT_FORM_BASE =
  'https://docs.google.com/forms/d/e/1FAIpQLScjIGrLQude0OIGSaFPvsV8EtFj5JFA8wKTvrJOvKpKSdANZA/viewform?usp=pp_url&entry.1868000717=';

/** Pre-filled Google Form link so visitors can send a photo, memory, or correction for this building. */
/** Collapsed-by-default later history, kept below the 1925 card facts. */
function renderAfter1925(spec: BuildingSpec): string {
  const items = (spec.after1925 ?? []).map((s) => s.trim()).filter(Boolean);
  if (items.length === 0) return '';
  return `
      <details class="after-1925">
        <summary>After 1925</summary>
        <ul>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
      </details>`;
}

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

function photoMeta(p: ArchivalPhoto): string {
  return [p.year, p.source].filter((v): v is string => Boolean(v && v.trim())).join(' · ');
}

function photoAlt(p: ArchivalPhoto, title: string): string {
  return p.caption || title;
}

/** Archival photo gallery for the building info card (single photo, or main preview + thumbnail strip). */
function renderGallery(spec: BuildingSpec): string {
  const photos = archivalPhotos(spec);
  if (photos.length === 0) return '';
  const first = photos[0];
  const multi = photos.length > 1;
  const meta = photoMeta(first);
  const thumbs = multi
    ? `<div class="gallery-strip">
        <button type="button" class="gallery-nav" data-gallery-prev aria-label="Previous photo">&#8249;</button>
        <div class="gallery-thumbs" role="tablist" aria-label="Archival photos and plans">
          ${photos
            .map(
              (p, i) =>
                `<button type="button" class="gallery-thumb${i === 0 ? ' active' : ''}" data-gallery-thumb="${i}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" aria-label="Photo ${i + 1} of ${photos.length}: ${esc(photoAlt(p, spec.title))}"><img src="${esc(p.src)}" alt="" loading="lazy" decoding="async" /></button>`,
            )
            .join('')}
        </div>
        <button type="button" class="gallery-nav" data-gallery-next aria-label="Next photo">&#8250;</button>
      </div>`
    : '';
  return `
      <figure class="inspect-archival gallery${multi ? ' gallery-multi' : ''}" data-gallery>
        <div class="gallery-head">
          <span class="gallery-label">${multi ? 'Archival Photos &amp; Plans' : 'Archival Photo'}</span>
          ${multi ? `<span class="gallery-counter" data-gallery-counter>1 / ${photos.length}</span>` : ''}
        </div>
        <button type="button" class="gallery-main" data-gallery-open aria-label="Open larger view">
          <img class="inspect-photo" data-gallery-main src="${esc(first.src)}" alt="${esc(photoAlt(first, spec.title))}" decoding="async" />
          <span class="gallery-zoom-hint" aria-hidden="true">&#9906; Click to zoom</span>
        </button>
        <figcaption>
          <span class="gallery-caption" data-gallery-caption>${esc(first.caption)}</span>
          <span class="gallery-meta" data-gallery-meta${meta ? '' : ' hidden'}>${esc(meta)}</span>
        </figcaption>
        ${thumbs}
      </figure>`;
}


function renderFactList(
  bullets: string[] | undefined,
  fallback: string,
  extraClass = '',
): string {
  const items = (bullets && bullets.length > 0 ? bullets : [fallback])
    .map((s) => s.trim())
    .filter(Boolean);
  if (items.length === 0) return '';
  const cls = extraClass ? `card-facts ${extraClass}` : 'card-facts';
  return `<ul class="${cls}">${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
}

// The minimap is centered on the Square's building fronts, with uniform scale and margins.
const MINIMAP_CX = (LAYOUT.westFront + LAYOUT.eastFront) / 2;
const MINIMAP_CZ = (LAYOUT.northFront + LAYOUT.southFront) / 2;
const MINIMAP_HALF = Math.max(
  ...BUILDINGS.flatMap((b) => [
    Math.abs(b.x0 - MINIMAP_CX), Math.abs(b.x1 - MINIMAP_CX),
    Math.abs(b.z0 - MINIMAP_CZ), Math.abs(b.z1 - MINIMAP_CZ),
  ]),
);

// Non-overlapping hit regions, as percentages of the map: left, top, right, bottom.
const MINIMAP_SPOTS: Record<string, { area: [number, number, number, number]; x: number; z: number; mark: string }> = {
  courthouse: { area: [28, 27, 72, 71], x: 0, z: 0, mark: '' },
  capitol: { area: [68, 71, 100, 100], x: 198, z: 201, mark: '★' },
  bank: { area: [0, 0, 100, 27], x: 50, z: -187, mark: 'N' },
  hudson: { area: [72, 27, 100, 71], x: 193, z: 7, mark: 'E' },
  ward: { area: [0, 71, 68, 100], x: 48, z: 207, mark: 'S' },
  nolen: { area: [0, 27, 28, 71], x: -193, z: 7, mark: 'W' },
};

export class Hud {
  private inspectEl = document.getElementById('inspect')!;
  private dialogueEl = document.getElementById('dialogue')!;
  private helpEl = document.getElementById('help')!;
  private landmarksEl = document.getElementById('landmarks')!;
  private minimap = document.getElementById('minimap') as HTMLCanvasElement;
  private activeMinimapSpot: string | null = null;
  private clearMinimapTooltip: () => void = () => undefined;
  private promptEl = document.getElementById('npc-prompt')!;
  private promptState: { text: string; name?: string; role?: string } | null = null;
  private renderedPromptKey = '';
  onLandmark: (id: string) => void = () => undefined;
  onInteriorView: (id: InteriorViewId) => void = () => undefined;
  onToggleInterior: () => void = () => undefined;
  onOpenCourthouseNotes: () => void = () => undefined;
  onCloseDialogue: () => void = () => undefined;
  /** A dialogue line (NPC id + resolved node id) was rendered on a character dialogue card. */
  onDialogueLine: (npcId: string, nodeId: string) => void = () => undefined;
  /** Speaker/replay button on a voiced dialogue card was clicked. */
  onVoiceReplay: () => void = () => undefined;
  /** A non-character dialogue card (townsfolk remark, Chronicler) replaced the dialogue card. */
  onDialogueOther: () => void = () => undefined;
  onInspectOpen: (id: string) => void = () => undefined;
  onInspectClose: () => void = () => undefined;
  readonly familyLineages = new FamilyLineagesModal();
  readonly archivalStations = {
    photos: new ArchivalStationModal('photos'),
    records: new ArchivalStationModal('records'),
    maps: new ArchivalStationModal('maps'),
  };
  private hoverPillEl: HTMLElement | null = null;
  private galleryPhotos: ArchivalPhoto[] = [];
  private galleryIndex = 0;
  private galleryTitle = '';
  private lightboxEl: HTMLElement | null = null;
  private lightboxReturnFocus: HTMLElement | null = null;

  mountLandmarks(): void {
    this.landmarksEl.innerHTML = '';
    this.landmarksEl.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button');
      if (!btn) return;
      if (btn.dataset.interiorView) this.onInteriorView(btn.dataset.interiorView as InteriorViewId);
      if (btn.dataset.interiorAction === 'notes') this.onOpenCourthouseNotes();
      if (btn.dataset.interiorAction === 'exit') this.onToggleInterior();
    });

    const wrap = document.getElementById('minimap-wrap')!;
    const spots = document.getElementById('minimap-hotspots')!;
    const tooltip = document.getElementById('minimap-tooltip')!;
    spots.innerHTML = LANDMARKS.map((l) => {
      const spot = MINIMAP_SPOTS[l.id];
      if (!spot) return '';
      const [left, top, right, bottom] = spot.area;
      const label = escapeHtml(l.label);
      return `<button type="button" class="minimap-hotspot" data-map-landmark="${l.id}" aria-label="Travel to ${label}" aria-describedby="minimap-tooltip" style="left:${left}%;top:${top}%;width:${right-left}%;height:${bottom-top}%"></button>`;
    }).join('');

    let hovered: string | null = null;
    let focused: string | null = null;
    let touched: string | null = null;
    let touchTimer = 0;
    const refresh = () => {
      const id = touched ?? hovered ?? focused;
      this.activeMinimapSpot = id;
      const mark = LANDMARKS.find((l) => l.id === id);
      tooltip.hidden = !mark;
      tooltip.textContent = mark ? mark.label : '';
      spots.querySelectorAll<HTMLButtonElement>('[data-map-landmark]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.mapLandmark === id);
      });
    };
    this.clearMinimapTooltip = () => {
      window.clearTimeout(touchTimer);
      hovered = focused = touched = null;
      refresh();
    };

    let lastPointerType = '';
    spots.querySelectorAll<HTMLButtonElement>('[data-map-landmark]').forEach((btn) => {
      const id = btn.dataset.mapLandmark!;
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        hovered = id;
        refresh();
      });
      btn.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'touch') return;
        if (hovered === id) hovered = null;
        refresh();
      });
      btn.addEventListener('pointerdown', (e) => {
        lastPointerType = e.pointerType;
      });
      btn.addEventListener('focus', () => {
        if (btn.matches(':focus-visible')) {
          focused = id;
          refresh();
        }
      });
      btn.addEventListener('blur', () => {
        if (focused === id) focused = null;
        refresh();
      });
      btn.addEventListener('keydown', (e) => {
        lastPointerType = '';
        if (e.code === 'Space' || e.code === 'Enter') {
          // Keep native button activation; the walking controls otherwise cancel Space.
          e.stopPropagation();
        }
        if (e.code === 'Escape') this.clearMinimapTooltip();
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onLandmark(id);
        if (lastPointerType === 'touch') {
          touched = id;
          window.clearTimeout(touchTimer);
          touchTimer = window.setTimeout(() => {
            touched = null;
            refresh();
          }, 1600);
          refresh();
        }
        lastPointerType = '';
      });
    });

    // Isolate the map from the 3D view, while still allowing a drag begun on the scene to end.
    let mapGesture = false;
    const isolate = [
      'pointerdown', 'pointermove', 'pointerup', 'pointercancel',
      'mousedown', 'mousemove', 'mouseup', 'click', 'dblclick', 'auxclick',
      'touchstart', 'touchmove', 'touchend', 'touchcancel', 'wheel', 'contextmenu',
    ];
    for (const type of isolate) {
      wrap.addEventListener(type, (e) => {
        if (type === 'pointerdown') mapGesture = true;
        if ((type === 'pointerup' || type === 'pointercancel') && !mapGesture) return;
        if (type === 'pointermove' && (e as PointerEvent).buttons !== 0 && !mapGesture) return;
        if (type === 'click' && this.settingsOpen()) this.toggleSettings(false);
        e.stopPropagation();
      });
    }
    window.addEventListener('pointerdown', () => { mapGesture = false; }, true);
  }

  showChrome(): void {
    for (const id of ['hud-top', 'minimap-wrap', 'hint']) {
      document.getElementById(id)?.classList.remove('hidden');
    }
    this.landmarksEl.classList.toggle('hidden', this.landmarksEl.childElementCount === 0);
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
    const modeBtn = document.getElementById('btn-overview');
    const todBtn = document.getElementById('btn-tod');
    const evBtn = document.getElementById('btn-evidence');
    modeBtn?.classList.toggle('hidden', inside);
    todBtn?.classList.toggle('hidden', inside);
    evBtn?.classList.toggle('hidden', inside);
    document.getElementById('minimap-wrap')?.classList.toggle('hidden', inside);
    this.landmarksEl.classList.toggle('hidden', !inside);
    this.landmarksEl.setAttribute('aria-label', 'Courthouse navigation');
    this.clearMinimapTooltip();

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
      this.landmarksEl.innerHTML = '';
    }
  }

  /** Icon-only overview button: folded map at street level, walking person while the overview camera is up. */
  setModeLabel(orbit: boolean): void {
    const btn = document.getElementById('btn-overview');
    if (!btn) return;
    btn.dataset.overview = orbit ? 'aerial' : 'street';
    const label = orbit ? 'Walk at street level' : 'Overview map';
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', orbit ? 'true' : 'false');
    btn.classList.toggle('active', orbit);
  }

  /** Icon-only time-of-day button: swap the visible SVG and refresh the hover/screen-reader label. */
  setTimeLabel(tod: TimeOfDay): void {
    const btn = document.getElementById('btn-tod');
    if (!btn) return;
    btn.dataset.tod = tod;
    const label =
      tod === 'day'
        ? 'Time of day: Daylight (click for Sunset)'
        : tod === 'golden'
          ? 'Time of day: Sunset (click for Night)'
          : 'Time of day: Night (click for Daylight)';
    btn.title = label;
    btn.setAttribute('aria-label', label);
  }

  /** Icon-only evidence button: keep the magnifying-glass SVG, fixed "Evidence" tooltip, and reflect the toggled state. */
  setEvidenceLabel(on: boolean): void {
    const btn = document.getElementById('btn-evidence');
    if (!btn) return;
    btn.title = 'Evidence';
    btn.setAttribute('aria-label', 'Evidence');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.toggle('active', on);
  }

  /** Icon-only sound button: swap the muted/unmuted SVG and refresh the hover/screen-reader label. */
  setSoundLabel(on: boolean): void {
    const btn = document.getElementById('btn-sound');
    if (!btn) return;
    btn.dataset.sound = on ? 'on' : 'off';
    btn.title = on ? 'Sound: On (click to mute)' : 'Sound: Off (click to turn on)';
    btn.setAttribute('aria-label', on ? 'Sound: On' : 'Sound: Off');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  /** Settings popover Look Mode selector: highlight Drag or Pointer Lock. */
  setLockLabel(locked: boolean): void {
    document.querySelectorAll<HTMLElement>('#settings-popover [data-look]').forEach((opt) => {
      const on = (opt.dataset.look === 'lock') === locked;
      opt.classList.toggle('active', on);
      opt.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }

  /** Settings popover Graphics selector: highlight the active quality choice. */
  setGraphicsChoice(mode: string): void {
    document.querySelectorAll<HTMLElement>('#settings-popover [data-gfx]').forEach((opt) => {
      const on = opt.dataset.gfx === mode;
      opt.classList.toggle('active', on);
      opt.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }

  settingsOpen(): boolean {
    const pop = document.getElementById('settings-popover');
    return !!pop && !pop.classList.contains('hidden');
  }

  toggleSettings(force?: boolean): void {
    const pop = document.getElementById('settings-popover');
    const btn = document.getElementById('btn-settings');
    if (!pop || !btn) return;
    const open = force ?? pop.classList.contains('hidden');
    pop.classList.toggle('hidden', !open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.classList.toggle('active', open);
  }

  openInspect(spec: BuildingSpec): void {
    this.closeDialogue();
    this.galleryPhotos = archivalPhotos(spec);
    this.galleryIndex = 0;
    this.galleryTitle = spec.title;
    const photo = renderGallery(spec);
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
      ${renderFactList(spec.businessBullets, spec.businessNote)}
      ${renderTenants(spec)}
      ${spec.id === 'courthouse' ? '<section class="courthouse-archive-notes"><h3>Courthouse Archival Stations</h3><ul class="card-facts card-notes">' +
        '<li><strong>Courthouse Maps Archive</strong> — County Clerk’s Office (First Floor West): select the framed Franklin County, Ill. · 1925 wall map to browse the 1925 and earlier Sanborn maps, 1938 aerial photographs, and 1941 Courthouse floor plans.</li>' +
        '<li><strong>Historical Photos File</strong> — Courthouse Records Room: photographs, advertisements, and other archival images.</li>' +
        '<li><strong>Courthouse Records</strong> — Courthouse Records Room: land, government, and vital records and the 1921 directory.</li>' +
        '<li><strong>Benton Family Lineages</strong> — Courthouse Records Room: the framed chart of documented family histories.</li>' +
        '</ul></section>' : ''}
      ${renderFactList(spec.noteBullets, spec.notes, 'card-notes')}
      ${spec.id === 'courthouse' ? '<button type="button" class="hud-btn" data-enter-courthouse="1" style="margin-top:0.6rem;width:100%">Enter 1925 Courthouse Interior</button>' : ''}
      ${renderAfter1925(spec)}
      ${renderSubmitMemory(spec)}
    `;
    this.inspectEl.classList.remove('hidden');
    this.onInspectOpen(spec.id);
  }

  closeInspect(): void {
    this.closeLightbox();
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
            <div class="portrait-frame">
              <img class="portrait-img" src="${assetUrl(npc.portrait)}" alt="${npc.portraitKind === 'archival' ? 'Archival photograph of' : npc.portraitKind === 'likeness' ? '1925 period likeness of' : 'Illustrated 1925-style portrait of'} ${npc.name}" width="256" height="320" decoding="async" />
            </div>
            <figcaption class="portrait-tag" data-npc="${npc.id}">${npc.id === 'roy_c_martin' ? 'Illustrative 1925 Portrait' : npc.portraitKind === 'archival' ? 'Archival Photo' : npc.portraitKind === 'likeness' ? '1925 Period Likeness' : '1925 Portrait'}</figcaption>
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
        <div class="speech-row">
          <p class="speech">${node.text}</p>
          ${hasVoiceClip(npc.id, node.id) ? `<button type="button" class="voice-replay" data-voice-replay aria-pressed="false" title="Replay this spoken line" aria-label="Replay this spoken line"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 9.2v5.6h3.6L12 18.6V5.4L7.6 9.2H4z" fill="currentColor"/><path class="voice-wave voice-wave-1" d="M14.6 9.1a4 4 0 0 1 0 5.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path class="voice-wave voice-wave-2" d="M17.2 6.8a7.4 7.4 0 0 1 0 10.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>` : ''}
        </div>
        <div class="questions">
          ${node.choices
            .map((c) => `<button type="button" data-next="${c.nextId}">${c.label}</button>`)
            .join('')}
        </div>
      `;
      this.onDialogueLine(npc.id, node.id);
    };
    renderNode('root');
    this.dialogueEl.classList.remove('hidden');
    this.promptEl.classList.add('hidden');
    this.dialogueEl.onclick = (e) => {
      const t = (e.target as HTMLElement).closest('button') as HTMLElement | null;
      if (!t) return;
      if (t.dataset.close === 'dialogue') {
        this.closeDialogue();
        return;
      }
      if (t.hasAttribute('data-voice-replay')) {
        this.onVoiceReplay();
        return;
      }
      if (t.dataset.next) {
        renderNode(t.dataset.next);
      }
    };
  }

  openTownsfolkRemark(name: string, role: string, remark: string): void {
    this.closeInspect();
    this.onDialogueOther();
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
    this.promptEl.classList.add('hidden');
    this.dialogueEl.onclick = (e) => {
      const t = (e.target as HTMLElement).closest('button') as HTMLElement | null;
      if (!t) return;
      if (t.dataset.close === 'dialogue') {
        this.closeDialogue();
      }
    };
  }


  /** The Town Chronicler Q&A drawer: local, zero-API search over the Living Benton Chronicle. */
  openChronicler(npc: NpcSpec): void {
    this.closeInspect();
    this.onDialogueOther();
    const browseChips = [
      'Citizens & Families',
      'Square Stores',
      '1925 County Officers',
      'Benton Timeline (1841–2020s)',
      'Show all sources',
    ];
    const storyChips = [
      'Who was Circuit Clerk Mary Y. Runnels?',
      'Tell me about the 1925 tornado',
      'Whatever happened to the Capitol Theatre?',
      'Tell me about the 1875 Courthouse',
    ];
    const chipHtml = (c: string, browse: boolean) =>
      `<button type="button" class="chronicler-chip${browse ? ' chronicler-chip-browse' : ''}${c === 'Show all sources' ? ' chronicler-chip-sources' : ''}" data-question="${c.replace(/"/g, '&quot;')}">${c}</button>`;
    const portraitHtml = npc.portrait
      ? `<figure class="portrait-card">
            <div class="portrait-frame portrait-frame-captioned">
              <img class="portrait-img" src="${assetUrl(npc.portrait)}" alt="Illustrated portrait of ${npc.name}" width="512" height="640" decoding="async" />
              <span class="portrait-tag">Historian</span>
            </div>
          </figure>`
      : '';
    this.dialogueEl.innerHTML = `
      <div class="dialogue-head">
        ${portraitHtml}
        <div class="dialogue-title">
          <p class="eyebrow">Benton’s Storyteller</p>
          <h2>${npc.name}</h2>
          <p class="chronicler-greeting">Welcome, friend! Pull up a chair here in the Courthouse Records Room, among the County Clerk’s vaults. Ask me anything about Benton’s Public Square — its stores, its neighbors, and the stories the old records still tell.</p>
            <p class="chronicler-greeting">${CHRONICLER_MAPS_NOTE}</p>
        </div>
        <button type="button" class="drawer-close" data-close="dialogue">Close</button>
      </div>
      <div class="chronicler-chips" aria-label="Browse the vaults">
        ${browseChips.map((c) => chipHtml(c, true)).join('')}
      </div>
      <div class="chronicler-chips chronicler-chips-stories" aria-label="Favorite stories">
        ${storyChips.map((c) => chipHtml(c, false)).join('')}
      </div>
      <form class="chronicler-form" autocomplete="off">
        <input type="text" class="chronicler-input" name="question" maxlength="200" placeholder="Ask The Town Chronicler a question…" aria-label="Ask The Town Chronicler a question" />
        <button type="submit" class="chronicler-ask">Ask</button>
      </form>
      <div class="chronicler-answer hidden" aria-live="polite"></div>
    `;
    this.dialogueEl.classList.remove('hidden');
    this.promptEl.classList.add('hidden');
    this.dialogueEl.classList.add('chronicler-open');

    const input = this.dialogueEl.querySelector<HTMLInputElement>('.chronicler-input')!;
    const answerEl = this.dialogueEl.querySelector<HTMLElement>('.chronicler-answer')!;
    const form = this.dialogueEl.querySelector<HTMLFormElement>('.chronicler-form')!;

    const showAnswer = (question: string) => {
      const q = question.trim();
      if (!q) return;
      const result: ChronicleResult = queryChronicle(q);
      const images = result.entries
        .filter((e) => e.image)
        .map(
          (e) => `<figure class="chronicler-photo">
              <img src="${assetUrl(e.image!)}" alt="${escapeHtml(e.title)}" loading="lazy" decoding="async" />
              <figcaption>${escapeHtml(e.title)}</figcaption>
            </figure>`,
        )
        .join('');
      let body: string;
      if (result.kind === 'sources') {
        body = `<p class="chronicler-text">${escapeHtml(result.answer)}</p>${sourceDirectoryHtml()}`;
      } else if (result.kind === 'browse' && result.groups) {
        body = browseHtml(result);
      } else if (!result.matched) {
        const sugg = (result.suggestions ?? [])
          .map((c) => `<button type="button" class="chronicler-chip chronicler-chip-browse" data-question="${c.replace(/"/g, '&quot;')}">${escapeHtml(c)}</button>`)
          .join('');
        body = `<p class="chronicler-text">${escapeHtml(result.answer)}</p>${sugg ? `<div class="chronicler-chips chronicler-suggestions">${sugg}</div>` : ''}`;
      } else {
        const cards = result.entries
          .map((e) => {
            const eraTag = e.era === 'after-1925' ? 'After 1925' : e.era === 'pre-1925' ? 'Before 1925' : '1925';
            return `<article class="chronicler-entry">
                <h3>${escapeHtml(e.title)} <span class="chronicler-era">${eraTag}</span></h3>
                <p>${escapeHtml(e.summary)}</p>
                <p class="chronicler-source"><strong>Source:</strong> ${escapeHtml(e.source)}</p>
                ${citationLinksHtml(e.source)}
              </article>`;
          })
          .join('');
        const lead = result.entries.length > 1 ? 'Let me tell you what the records say.' : 'Here’s what the records tell us.';
        body = `<p class="chronicler-text">${lead}</p>${cards}`;
      }
      answerEl.innerHTML = `<p class="chronicler-asked">You asked: “${q.replace(/</g, '&lt;')}”</p>${images}${body}`;
      answerEl.classList.remove('hidden');
      answerEl.classList.toggle('chronicler-fallback', !result.matched);
      answerEl.scrollTop = 0;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showAnswer(input.value);
    });
    // Keep typing inside the question box from reaching game shortcuts.
    input.addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); });
    input.addEventListener('keyup', (e) => e.stopPropagation());

    this.dialogueEl.onclick = (e) => {
      const target = e.target as HTMLElement;
      const close = target.closest('[data-close="dialogue"]');
      if (close) {
        this.closeDialogue();
        return;
      }
      const chip = target.closest<HTMLElement>('.chronicler-chip');
      if (chip?.dataset.question) {
        input.value = chip.dataset.question;
        showAnswer(chip.dataset.question);
      }
    };
  }

  closeDialogue(): void {
    this.dialogueEl.classList.add('hidden');
    this.dialogueEl.classList.remove('chronicler-open');
    this.onCloseDialogue();
    this.renderPrompt(this.promptState);
  }

  toggleHelp(force?: boolean): void {
    const open = force ?? this.helpEl.classList.contains('hidden');
    if (open) {
      this.helpEl.innerHTML = `
        <div class="modal-card">
          <button type="button" class="drawer-close" data-close="help">Close</button>
          <p class="eyebrow">How to visit</p>
          <h2 id="help-title">Walking the 1925 square</h2>
          <section class="help-section">
            <h3>Controls</h3>
            <ul>
              <li><strong>Walk:</strong> WASD or arrow keys. On touch screens, use the on-screen pad.</li>
              <li><strong>Look:</strong> drag with the mouse or a finger. The Settings gear switches look mode between drag and pointer lock, and sets graphics quality.</li>
              <li><strong>Quick travel:</strong> click or tap a marked section of the corner map to travel to that part of the Square.</li>
              <li><strong>Overview:</strong> lifts the camera above the Square.</li>
              <li><strong>Time of day:</strong> cycles Daylight, Golden Hour, and 1925 Evening.</li>
            </ul>
          </section>
          <section class="help-section">
            <h3>Exploring &amp; Talking</h3>
            <ul>
              <li>Click or tap any building or storefront to inspect its archival history and evidence badge.</li>
              <li>Click or tap the Courthouse exterior and interior doors directly to step inside or exit.</li>
              <li>Visit The Town Chronicler inside the Courthouse Records Room (First Floor, Clerks &amp; Vaults) to ask questions and browse all primary sources. Nearby, the framed Benton Family Lineages chart opens the town’s documented family histories.</li>
              <li>Click or tap a neighbor to talk. Answers stay grounded in 1925 records.</li>
              <li>Evidence colors: gold photo-verified, blue Sanborn plus roster, tan inferred fronts.</li>
            </ul>
          </section>
          <section class="help-section">
            <h3>Historical Sources</h3>
            <ul class="help-sources">
              <li>September 1925 Sanborn fire insurance map of Benton, which sets the building footprints and occupants.</li>
              <li><em>1925&ndash;1926 Illinois Blue Book</em>.</li>
              <li><em>Benton Evening News</em>, 1925 pages.</li>
              <li>Franklin County histories, including the 1912 <em>Prospects of Franklin County, Illinois</em> facade photographs.</li>
              <li>Vintage postcards, yearbooks, and period photographs. Click any archival photo on a building card to view it full-size.</li>
              <li>July 6, 1938 aerial photographs, used as a later roof and alley reference (not 1925).</li>
            </ul>
          </section>
          <figure class="help-sanborn">
            <img src="${assetUrl('refs/sanborn-1925-square-crop.jpg')}" alt="September 1925 Sanborn map of the Benton Public Square, with the Courthouse centered and the North, East, South, and West sides visible" />
            <figcaption>September 1925 Sanborn map &mdash; Benton Public Square</figcaption>
          </figure>
        </div>
      `;
      this.helpEl.classList.remove('hidden');
    } else {
      this.helpEl.classList.add('hidden');
    }
  }
  get dialogueOpen(): boolean {

    return !this.dialogueEl.classList.contains('hidden');
  }

  setPrompt(text: string | null): void {
    this.renderPrompt(text ? { text } : null);
  }

  setNpcPrompt(verb: string, name: string, role?: string | null): void {
    const cleanName = name.trim();
    const cleanRole = (role ?? '').trim();
    const action = [verb.trim(), cleanName].filter(Boolean).join(' ');
    this.renderPrompt({
      text: cleanRole ? [action, cleanRole].filter(Boolean).join(' · ') : action,
      name: action,
      role: cleanRole,
    });
  }

  private renderPrompt(state: { text: string; name?: string; role?: string } | null): void {
    this.promptState = state;
    if (!state || this.dialogueOpen) {
      this.promptEl.classList.add('hidden');
      return;
    }
    const key = JSON.stringify(state);
    if (key !== this.renderedPromptKey) {
      this.renderedPromptKey = key;
      this.promptEl.classList.toggle('npc-prompt-person', state.name !== undefined);
      if (state.name !== undefined) {
        const action = document.createElement('span');
        action.className = 'npc-prompt-action';
        action.textContent = state.name;
        const nodes: (Node | string)[] = [action];
        if (state.role) {
          const separator = document.createElement('span');
          separator.className = 'npc-prompt-separator';
          separator.textContent = ' · ';
          const role = document.createElement('span');
          role.className = 'npc-prompt-role';
          role.textContent = state.role;
          nodes.push(separator, role);
        }
        this.promptEl.replaceChildren(...nodes);
      } else {
        this.promptEl.textContent = state.text;
      }
    }
    this.promptEl.classList.remove('hidden');
  }

  drawMinimap(px: number, pz: number, heading: number): void {
    const ctx = this.minimap.getContext('2d');
    if (!ctx) return;
    const w = this.minimap.clientWidth;
    const h = this.minimap.clientHeight;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    const bw = Math.round(w * dpr);
    const bh = Math.round(h * dpr);
    if (this.minimap.width !== bw) this.minimap.width = bw;
    if (this.minimap.height !== bh) this.minimap.height = bh;
    ctx.setTransform(bw / w, 0, 0, bh / h, 0, 0);

    const margin = 5;
    const scale = (Math.min(w, h) - margin * 2) / (MINIMAP_HALF * 2);
    const to = (x: number, z: number) => [
      w / 2 + (x - MINIMAP_CX) * scale,
      h / 2 + (z - MINIMAP_CZ) * scale,
    ] as const;

    ctx.fillStyle = '#d8c8a4';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#6a8a48';
    const [lx, lz] = to(LAYOUT.lawnWest, LAYOUT.lawnNorth);
    const [lx2, lz2] = to(LAYOUT.lawnEast, LAYOUT.lawnSouth);
    ctx.fillRect(lx, lz, lx2 - lx, lz2 - lz);
    ctx.fillStyle = '#c9a090';
    for (const b of BUILDINGS) {
      if (b.id === 'courthouse') continue;
      const [x0, z0] = to(b.x0, b.z0);
      const [x1, z1] = to(b.x1, b.z1);
      ctx.fillRect(x0, z0, x1 - x0, z1 - z0);
    }

    // Subtle brass-colored highlights mark the four sides, the center, and the theatre.
    for (const l of LANDMARKS) {
      const spot = MINIMAP_SPOTS[l.id];
      if (!spot) continue;
      const active = this.activeMinimapSpot === l.id;
      ctx.fillStyle = active ? 'rgba(255, 235, 166, 0.72)' : 'rgba(244, 220, 151, 0.38)';
      for (const b of BUILDINGS) {
        const relevant =
          (l.id === 'bank' && b.side === 'north') ||
          (l.id === 'hudson' && b.side === 'east') ||
          (l.id === 'ward' && b.side === 'south') ||
          (l.id === 'nolen' && b.side === 'west') ||
          (l.id === 'capitol' && b.id === 'capitol');
        if (!relevant) continue;
        const [x0, z0] = to(b.x0, b.z0);
        const [x1, z1] = to(b.x1, b.z1);
        ctx.fillRect(x0, z0, x1 - x0, z1 - z0);
      }
      if (active) {
        const [left, top, right, bottom] = spot.area;
        ctx.fillStyle = 'rgba(255, 244, 207, 0.22)';
        ctx.fillRect(w * left / 100, h * top / 100, w * (right-left) / 100, h * (bottom-top) / 100);
      }
    }

    ctx.fillStyle = '#e8d8c0';
    ctx.beginPath();
    COURTHOUSE_OUTLINE.forEach(([x, z], i) => {
      if (i === 0) ctx.moveTo(...to(x, z));
      else ctx.lineTo(...to(x, z));
    });
    ctx.closePath();
    ctx.fill();

    const radius = w < 180 ? 6.5 : 7.5;
    for (const l of LANDMARKS) {
      const spot = MINIMAP_SPOTS[l.id];
      if (!spot) continue;
      const [x, z] = to(spot.x, spot.z);
      const active = this.activeMinimapSpot === l.id;
      const r = radius + (active ? 1.5 : 0);
      ctx.save();
      ctx.beginPath();
      if (l.id === 'courthouse') {
        ctx.moveTo(x, z - r);
        ctx.lineTo(x + r, z);
        ctx.lineTo(x, z + r);
        ctx.lineTo(x - r, z);
        ctx.closePath();
      } else {
        ctx.arc(x, z, r, 0, Math.PI * 2);
      }
      ctx.fillStyle = active ? '#6f2b22' : '#493522';
      ctx.strokeStyle = active ? '#fff4cc' : '#f1dfb4';
      ctx.lineWidth = 1.3;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f6e8c5';
      if (l.id === 'courthouse') {
        ctx.beginPath();
        ctx.arc(x, z, 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.font = `bold ${w < 180 ? 8.5 : 9.5}px Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(spot.mark, x, z + 0.5);
      }
      ctx.restore();
    }

    const [rawX, rawZ] = to(px, pz);
    const pxm = Math.max(6, Math.min(w - 6, rawX));
    const pzm = Math.max(7, Math.min(h - 7, rawZ));
    ctx.save();
    ctx.translate(pxm, pzm);
    // heading: 0 = looking North (-z, up on the minimap), +PI/2 = East (right).
    // The triangle tip is drawn at (0, -7), pointing up at heading 0.
    ctx.rotate(heading);
    ctx.fillStyle = '#1c2418';
    ctx.strokeStyle = '#f6eedb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 6);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  /** Selects a photo in the open building card gallery (wraps around). */
  private showGalleryPhoto(index: number): void {
    const n = this.galleryPhotos.length;
    if (n === 0) return;
    this.galleryIndex = ((index % n) + n) % n;
    const p = this.galleryPhotos[this.galleryIndex];
    const main = this.inspectEl.querySelector<HTMLImageElement>('[data-gallery-main]');
    if (main) {
      main.src = p.src;
      main.alt = photoAlt(p, this.galleryTitle);
    }
    const cap = this.inspectEl.querySelector<HTMLElement>('[data-gallery-caption]');
    if (cap) cap.textContent = p.caption;
    const meta = this.inspectEl.querySelector<HTMLElement>('[data-gallery-meta]');
    if (meta) {
      const text = photoMeta(p);
      meta.textContent = text;
      meta.hidden = !text;
    }
    const counter = this.inspectEl.querySelector<HTMLElement>('[data-gallery-counter]');
    if (counter) counter.textContent = `${this.galleryIndex + 1} / ${n}`;
    this.inspectEl.querySelectorAll<HTMLElement>('[data-gallery-thumb]').forEach((t) => {
      const active = Number(t.dataset.galleryThumb) === this.galleryIndex;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active) t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    if (this.lightboxOpen) this.renderLightbox();
  }

  get lightboxOpen(): boolean {
    return Boolean(this.lightboxEl && !this.lightboxEl.classList.contains('hidden'));
  }

  private ensureLightbox(): HTMLElement {
    if (this.lightboxEl) return this.lightboxEl;
    const el = document.createElement('div');
    el.id = 'lightbox';
    el.className = 'lightbox hidden';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Archival photo viewer');
    el.innerHTML = `
      <button type="button" class="lightbox-close" data-lb="close" aria-label="Close photo viewer">&times; Close</button>
      <button type="button" class="lightbox-arrow lightbox-prev" data-lb="prev" aria-label="Previous photo">&#8249;</button>
      <div class="lightbox-stage" data-lb="stage">
        <img class="lightbox-img" data-lb="img" alt="" draggable="false" />
      </div>
      <button type="button" class="lightbox-arrow lightbox-next" data-lb="next" aria-label="Next photo">&#8250;</button>
      <div class="lightbox-bar">
        <span class="lightbox-counter" data-lb="counter"></span>
        <span class="lightbox-caption" data-lb="caption"></span>
        <span class="lightbox-meta" data-lb="meta"></span>
        <span class="lightbox-hint" data-lb="hint">Click image to zoom in / out &middot; &larr; &rarr; to browse &middot; Esc to close</span>
      </div>`;
    // Keep every pointer event inside the lightbox so nothing reaches the 3D canvas,
    // pointer-lock look controls, or the info card underneath.
    for (const type of ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu', 'touchstart', 'touchmove', 'touchend']) {
      el.addEventListener(type, (e) => e.stopPropagation());
    }
    el.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-lb]');
      const kind = t?.dataset.lb;
      if (kind === 'close') {
        this.closeLightbox();
      } else if (kind === 'prev') {
        this.showGalleryPhoto(this.galleryIndex - 1);
      } else if (kind === 'next') {
        this.showGalleryPhoto(this.galleryIndex + 1);
      } else if (kind === 'img') {
        this.toggleLightboxZoom(e as MouseEvent);
      } else if (!t || kind === 'stage') {
        this.closeLightbox();
      }
    });
    (document.getElementById('app') ?? document.body).appendChild(el);
    this.lightboxEl = el;
    return el;
  }

  private openLightbox(opener: HTMLElement): void {
    if (this.galleryPhotos.length === 0) return;
    const el = this.ensureLightbox();
    this.lightboxReturnFocus = opener;
    if (document.pointerLockElement) document.exitPointerLock();
    el.classList.remove('hidden');
    document.body.classList.add('lightbox-open');
    this.renderLightbox();
    el.querySelector<HTMLElement>('[data-lb="close"]')?.focus({ preventScroll: true });
  }

  closeLightbox(): void {
    if (!this.lightboxEl || this.lightboxEl.classList.contains('hidden')) return;
    this.lightboxEl.classList.add('hidden');
    this.lightboxEl.classList.remove('zoomed');
    document.body.classList.remove('lightbox-open');
    const back = this.lightboxReturnFocus;
    this.lightboxReturnFocus = null;
    if (back && back.isConnected) back.focus({ preventScroll: true });
  }

  private renderLightbox(): void {
    const el = this.lightboxEl;
    const p = this.galleryPhotos[this.galleryIndex];
    if (!el || !p) return;
    const n = this.galleryPhotos.length;
    el.classList.remove('zoomed');
    const stage = el.querySelector<HTMLElement>('[data-lb="stage"]')!;
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
    const img = el.querySelector<HTMLImageElement>('[data-lb="img"]')!;
    img.src = p.src;
    img.alt = photoAlt(p, this.galleryTitle);
    el.querySelector<HTMLElement>('[data-lb="caption"]')!.textContent = p.caption || this.galleryTitle;
    const meta = el.querySelector<HTMLElement>('[data-lb="meta"]')!;
    const metaText = photoMeta(p);
    meta.textContent = metaText;
    meta.hidden = !metaText;
    el.querySelector<HTMLElement>('[data-lb="counter"]')!.textContent = n > 1 ? `${this.galleryIndex + 1} / ${n}` : '';
    el.querySelectorAll<HTMLElement>('.lightbox-arrow').forEach((b) => b.classList.toggle('hidden', n < 2));
    el.querySelector<HTMLElement>('[data-lb="hint"]')!.textContent =
      n > 1 ? 'Click image to zoom in / out · ← → to browse · Esc to close' : 'Click image to zoom in / out · Esc to close';
  }

  /** Toggles between fit-to-screen and native-resolution view, centering on the clicked point. */
  private toggleLightboxZoom(e: MouseEvent): void {
    const el = this.lightboxEl;
    if (!el) return;
    const stage = el.querySelector<HTMLElement>('[data-lb="stage"]')!;
    const img = el.querySelector<HTMLImageElement>('[data-lb="img"]')!;
    if (el.classList.contains('zoomed')) {
      el.classList.remove('zoomed');
      stage.scrollTop = 0;
      stage.scrollLeft = 0;
      return;
    }
    const rect = img.getBoundingClientRect();
    const fx = rect.width ? (e.clientX - rect.left) / rect.width : 0.5;
    const fy = rect.height ? (e.clientY - rect.top) / rect.height : 0.5;
    el.classList.add('zoomed');
    stage.scrollLeft = fx * stage.scrollWidth - stage.clientWidth / 2;
    stage.scrollTop = fy * stage.scrollHeight - stage.clientHeight / 2;
  }

  /** Capture-phase keys so Escape / arrows drive the lightbox without closing the card or moving the walker. */
  private bindLightboxKeys(): void {
    window.addEventListener(
      'keydown',
      (e) => {
        if (!this.lightboxOpen) return;
        if (e.code === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          this.closeLightbox();
        } else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
          e.preventDefault();
          e.stopImmediatePropagation();
          this.showGalleryPhoto(this.galleryIndex + (e.code === 'ArrowRight' ? 1 : -1));
        } else if (['ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE'].includes(e.code)) {
          e.preventDefault();
          e.stopImmediatePropagation();
        } else if (e.code === 'Tab') {
          const focusables = Array.from(
            this.lightboxEl!.querySelectorAll<HTMLElement>('button:not(.hidden)'),
          );
          if (focusables.length) {
            e.preventDefault();
            const i = focusables.indexOf(document.activeElement as HTMLElement);
            const next = e.shiftKey ? i - 1 : i + 1;
            focusables[(next + focusables.length) % focusables.length].focus();
          }
        }
      },
      true,
    );
    window.addEventListener(
      'keyup',
      (e) => {
        if (!this.lightboxOpen) return;
        if (['Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
          e.stopImmediatePropagation();
        }
      },
      true,
    );
  }

  bindChrome(): void {
    this.bindLightboxKeys();
    this.inspectEl.addEventListener('click', (e) => {
      const el = e.target as HTMLElement;
      if (el.dataset.close === 'inspect') this.closeInspect();
      const thumb = el.closest<HTMLElement>('[data-gallery-thumb]');
      if (thumb) {
        this.showGalleryPhoto(Number(thumb.dataset.galleryThumb));
        return;
      }
      if (el.closest('[data-gallery-prev]')) {
        this.showGalleryPhoto(this.galleryIndex - 1);
        return;
      }
      if (el.closest('[data-gallery-next]')) {
        this.showGalleryPhoto(this.galleryIndex + 1);
        return;
      }
      const opener = el.closest<HTMLElement>('[data-gallery-open]');
      if (opener) {
        this.openLightbox(opener);
        return;
      }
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
