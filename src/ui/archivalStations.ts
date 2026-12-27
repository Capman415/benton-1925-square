import { assetUrl } from '../assetUrl';
import { HISTORICAL_PHOTOS, PHOTO_CATEGORIES, type HistoricalPhoto } from '../data/historicalPhotos';
import { COURTHOUSE_RECORDS, DIRECTORY_1921_SQUARE, RECORD_CATEGORIES, type CourthouseRecord } from '../data/courthouseRecords';
import type { ArchivalStationId } from '../scene/archivalStations';
import { ACTIVE_MAP_CATEGORIES, COURTHOUSE_MAPS } from '../data/courthouseMaps';

type ViewerPhoto = Omit<HistoricalPhoto, 'category'> & { category: string; sheet?: string; thumbnail?: string };
const MAP_VIEWER_ITEMS: ViewerPhoto[] = COURTHOUSE_MAPS.map((m) => ({
  id: m.id,
  title: m.title,
  category: m.category,
  date: m.date,
  sheet: m.sheet,
  caption: m.note,
  image: m.image,
  thumbnail: m.thumbnail,
  sources: m.sources,
}));

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function norm(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '');
}

function matches(haystack: string, terms: string[]): boolean {
  const h = norm(haystack);
  return terms.every((t) => h.includes(t));
}

function sourceLinks(sources: { label: string; url?: string }[]): string {
  return sources
    .map((s) =>
      s.url
        ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`
        : `<span>${esc(s.label)}</span>`,
    )
    .join('');
}

export class ArchivalStationModal {
  private el: HTMLElement | null = null;
  private returnFocus: HTMLElement | null = null;
  private category = 'All';
  private query = '';
  private photos: ViewerPhoto[] = [];
  private lightIndex = -1;
  private zoom = 1;
  private lightReturn: HTMLElement | null = null;

  private readonly kind: ArchivalStationId | 'maps';
  constructor(kind: ArchivalStationId | 'maps') { this.kind = kind; }

  get isOpen(): boolean {
    return !!this.el && !this.el.classList.contains('hidden');
  }

  private get title(): string {
    return this.kind === 'photos' ? 'Historical Photos File' : this.kind === 'maps' ? 'Courthouse Maps Archive' : 'Courthouse Records';
  }

  open(): void {
    if (!this.el) this.build();
    const el = this.el!;
    this.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.category = 'All';
    this.query = '';
    this.lightIndex = -1;
    el.querySelector('.archive-lightbox')?.classList.add('hidden');
    el.querySelector<HTMLInputElement>('.archive-search')!.value = '';
    el.classList.remove('hidden');
    this.render();
    el.querySelector<HTMLElement>('.archive-close')!.focus({ preventScroll: true });
  }

  close(): void {
    if (!this.isOpen) return;
    this.closeLightbox();
    this.el!.classList.add('hidden');
    if (this.returnFocus && this.returnFocus !== document.body) this.returnFocus.focus({ preventScroll: true });
    this.returnFocus = null;
  }

  escape(): void {
    if (this.lightIndex >= 0) this.closeLightbox();
    else this.close();
  }

  private build(): void {
    const maps = this.kind === 'maps';
    const photos = this.kind === 'photos' || maps;
    const categories: readonly string[] = maps ? ACTIVE_MAP_CATEGORIES : photos ? PHOTO_CATEGORIES : RECORD_CATEGORIES;
    const el = document.createElement('div');
    el.id = maps ? 'courthouse-maps' : photos ? 'historical-photos' : 'courthouse-records';
    el.className = 'modal lineage-modal archive-modal hidden';
    el.innerHTML = `
      <div class="lineage-panel archive-panel" role="dialog" aria-modal="true" aria-labelledby="${el.id}-title">
        <div class="lineage-top">
          <div class="lineage-heading">
            <div>
              <p class="lineage-kicker">${maps ? 'Franklin County Courthouse · County Clerk’s Office' : 'Franklin County Courthouse · Records Room'}</p>
              <h2 id="${el.id}-title">${esc(this.title)}</h2>
            </div>
            <button type="button" class="lineage-close archive-close" aria-label="Close ${esc(this.title)}">Close</button>
          </div>
          <input type="search" class="archive-search" autocomplete="off"
            placeholder="${maps ? 'Search maps, sheets, dates, or sources…' : photos ? 'Search photos, places, dates, or sources…' : 'Search records, people, dates, or the 1921 directory…'}"
            aria-label="Search ${esc(this.title)}" />
          <div class="lineage-filter-row">
            <div class="lineage-filters" role="group" aria-label="Filter ${esc(this.title)}">
              ${['All', ...categories].map((c) => `<button type="button" data-archive-category="${esc(c)}" aria-pressed="${c === 'All'}">${esc(maps && c === 'All' ? 'All Maps' : c)}</button>`).join('')}
            </div>
            <span class="lineage-count archive-count" aria-live="polite"></span>
          </div>
        </div>
        <div class="lineage-body archive-body"></div>
      </div>
      ${photos ? `
      <div class="archive-lightbox hidden" role="dialog" aria-modal="true" aria-label="${maps ? 'Full-view historical map' : 'Full-view photograph'}">
        <div class="archive-lightbox-bar">
          <div class="archive-lightbox-title"></div>
          <div class="archive-lightbox-tools">
            <button type="button" data-light="out" aria-label="Zoom out">−</button>
            <button type="button" data-light="fit" aria-label="Fit image to screen">Fit</button>
            <button type="button" data-light="in" aria-label="Zoom in">+</button>
            <button type="button" data-light="close" class="archive-lightbox-close" aria-label="Close full view">Close</button>
          </div>
        </div>
        <div class="archive-lightbox-stage"><img class="archive-lightbox-img" alt="" draggable="false" /></div>
        <div class="archive-lightbox-footer">
          <button type="button" data-light="prev" aria-label="Previous image">‹ Previous</button>
          <div class="archive-lightbox-caption"></div>
          <button type="button" data-light="next" aria-label="Next image">Next ›</button>
        </div>
      </div>` : ''}`;
    (document.getElementById('app') ?? document.body).appendChild(el);
    this.el = el;

    // The station opens on pointerup; ignore the click that completes that same gesture.
    let startedInside = false;
    window.addEventListener('pointerdown', (e) => {
      startedInside = e.target instanceof Node && el.contains(e.target);
    }, true);
    el.addEventListener('click', (e) => {
      if (e.detail > 0 && !startedInside) {
        e.stopImmediatePropagation();
        return;
      }
      const target = e.target as HTMLElement;
      if (this.lightIndex >= 0) {
        const action = target.closest<HTMLElement>('[data-light]')?.dataset.light;
        if (action === 'close') this.closeLightbox();
        else if (action === 'in') this.setZoom(this.zoom + 0.5);
        else if (action === 'out') this.setZoom(this.zoom - 0.5);
        else if (action === 'fit') this.setZoom(1);
        else if (action === 'prev') this.step(-1);
        else if (action === 'next') this.step(1);
        else if (target.classList.contains('archive-lightbox-img')) this.setZoom(this.zoom > 1 ? 1 : 2);
        return;
      }
      if (target === el || target.closest('.archive-close')) {
        this.close();
        return;
      }
      const cat = target.closest<HTMLElement>('[data-archive-category]');
      if (cat) {
        this.category = cat.dataset.archiveCategory ?? 'All';
        this.render();
        return;
      }
      if (target.closest('[data-archive-reset]')) {
        this.category = 'All';
        this.query = '';
        el.querySelector<HTMLInputElement>('.archive-search')!.value = '';
        this.render();
        return;
      }
      const photo = target.closest<HTMLElement>('[data-photo-open]');
      if (photo) {
        const i = this.photos.findIndex((p) => p.id === photo.dataset.photoOpen);
        if (i >= 0) this.openLightbox(i, photo);
      }
    });

    el.querySelector<HTMLInputElement>('.archive-search')!.addEventListener('input', (e) => {
      this.query = (e.target as HTMLInputElement).value;
      this.render();
    });

    if (maps) {
      const stage = el.querySelector<HTMLElement>('.archive-lightbox-stage')!;
      stage.addEventListener('wheel', (e) => {
        if (this.lightIndex < 0) return;
        e.preventDefault();
        if (e.deltaY !== 0) this.setZoom(this.zoom + (e.deltaY < 0 ? 0.5 : -0.5));
      }, { passive: false });

      // Two-finger pinch zoom on touch screens; one finger keeps native scrolling.
      const touches = new Map<number, { x: number; y: number }>();
      let pinch: { distance: number; zoom: number } | null = null;
      const distance = () => {
        const [a, b] = Array.from(touches.values());
        return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
      };
      stage.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch') return;
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.size === 2) pinch = { distance: distance(), zoom: this.zoom };
      });
      stage.addEventListener('pointermove', (e) => {
        if (!touches.has(e.pointerId)) return;
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinch && touches.size === 2 && pinch.distance > 0) {
          this.setZoom(pinch.zoom * distance() / pinch.distance);
        }
      });
      const endTouch = (e: PointerEvent) => {
        touches.delete(e.pointerId);
        if (touches.size < 2) pinch = null;
      };
      window.addEventListener('pointerup', endTouch);
      window.addEventListener('pointercancel', endTouch);
    }

    if (photos) {
      const stage = el.querySelector<HTMLElement>('.archive-lightbox-stage')!;
      let drag: { x: number; y: number; left: number; top: number; moved: boolean } | null = null;
      let suppressClick = false;
      stage.addEventListener('pointerdown', (e) => {
        suppressClick = false;
        if (this.zoom <= 1 || e.pointerType !== 'mouse') return;
        drag = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop, moved: false };
      });
      window.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
        stage.scrollLeft = drag.left - dx;
        stage.scrollTop = drag.top - dy;
      });
      window.addEventListener('pointerup', () => {
        if (drag?.moved) suppressClick = true;
        drag = null;
      });
      stage.addEventListener('click', (e) => {
        if (suppressClick) {
          suppressClick = false;
          e.stopPropagation();
        }
      });
    }

    window.addEventListener(
      'keydown',
      (e) => {
        if (!this.isOpen) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          this.escape();
          return;
        }
        if (this.lightIndex >= 0 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          e.stopImmediatePropagation();
          this.step(e.key === 'ArrowLeft' ? -1 : 1);
          return;
        }
        if (e.key === 'Tab') {
          const scope = this.lightIndex >= 0 ? el.querySelector<HTMLElement>('.archive-lightbox')! : el.querySelector<HTMLElement>('.archive-panel')!;
          const focusable = Array.from(scope.querySelectorAll<HTMLElement>('button, input, select, a[href], summary')).filter(
            (n) => !n.hasAttribute('disabled') && n.offsetParent !== null,
          );
          if (focusable.length) {
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && (document.activeElement === first || !scope.contains(document.activeElement))) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && (document.activeElement === last || !scope.contains(document.activeElement))) {
              e.preventDefault();
              first.focus();
            }
          }
          return;
        }
        if (e.code.startsWith('Key') || e.code.startsWith('Arrow') || e.code === 'Space') e.stopPropagation();
      },
      true,
    );
    window.addEventListener('resize', () => {
      if (this.isOpen && this.lightIndex >= 0) this.setZoom(this.zoom);
    });
  }

  private render(): void {
    const el = this.el!;
    const terms = norm(this.query).split(/\s+/).filter(Boolean);
    el.querySelectorAll<HTMLElement>('[data-archive-category]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.archiveCategory === this.category));
    });
    const body = el.querySelector<HTMLElement>('.archive-body')!;
    const count = el.querySelector<HTMLElement>('.archive-count')!;
    const empty = `<div class="lineage-empty"><p>No ${this.kind === 'photos' ? 'images' : this.kind === 'maps' ? 'maps' : 'records'} match this search.</p><button type="button" class="hud-btn" data-archive-reset>Show all</button></div>`;

    if (this.kind === 'photos' || this.kind === 'maps') {
      const maps = this.kind === 'maps';
      const items: readonly ViewerPhoto[] = maps ? MAP_VIEWER_ITEMS : HISTORICAL_PHOTOS;
      const noun = maps ? 'maps' : 'images';
      this.photos = items.filter(
        (p) =>
          (this.category === 'All' || p.category === this.category) &&
          matches([p.title, p.category, p.date, p.sheet ?? '', p.caption, ...p.sources.map((s) => s.label)].join(' '), terms),
      );
      count.textContent =
        this.photos.length === items.length
          ? `${this.photos.length} ${noun}`
          : `${this.photos.length} of ${items.length} ${noun}`;
      const intro = maps
        ? 'Historical maps, aerial photographs, and Courthouse floor plans of Benton and Franklin County. Each item carries the date of its own source. Select a map to zoom in and read its details.'
        : 'Photographs, aerial views, maps, and advertisements from the Benton archive. Select an image to view it full size.';
      body.innerHTML = '<p class="lineage-intro">' + intro + '</p>' +
        (this.photos.length ? '<div class="archive-photo-grid">' + this.photos.map((p, i) => this.photoCard(p, i)).join('') + '</div>' : empty);
    } else {
      const records = COURTHOUSE_RECORDS.filter((r) => {
        if (this.category !== 'All' && r.category !== this.category) return false;
        const base = [r.title, r.category, r.date, r.citation, r.summary, r.note ?? '', ...(r.details ?? []), ...r.sources.map((s) => s.label)].join(' ');
        if (matches(base, terms)) return true;
        return r.id === 'directory-1921' && DIRECTORY_1921_SQUARE.some((d) => matches([base, d.address, d.side, d.name, d.use].join(' '), terms));
      });
      count.textContent =
        records.length === COURTHOUSE_RECORDS.length
          ? `${records.length} records`
          : `${records.length} of ${COURTHOUSE_RECORDS.length} records`;
      body.innerHTML = '<p class="lineage-intro">Documents and indexes for Benton and Franklin County. Each record carries the date of its own source, and this file will grow as more Courthouse and Franklin County records are digitized.</p>' +
        (records.length ? `<div class="archive-record-grid">${records.map((r) => this.recordCard(r, terms)).join('')}</div>` : empty);
    }
    body.scrollTop = 0;
  }

  private photoCard(p: ViewerPhoto, i: number): string {
    return `<article class="archive-photo" data-photo="${esc(p.id)}">
      <button type="button" class="archive-photo-open" data-photo-open="${esc(p.id)}" aria-label="View ${esc(p.title)} full size">
        <img src="${esc(assetUrl(p.thumbnail ?? p.image))}" alt="${esc(p.title)} (${esc(p.date)})" loading="${i < 6 ? 'eager' : 'lazy'}" decoding="async" />
        <span class="archive-photo-zoom" aria-hidden="true">View full size</span>
      </button>
      <div class="archive-photo-text">
        <div class="archive-meta"><span>${esc(p.date)}</span><span>${esc(p.category)}</span></div>
        <h3>${esc(p.title)}</h3>
        ${p.sheet ? `<div class="archive-map-sheet">${esc(p.sheet)}</div>` : ''}
        <p>${esc(p.caption)}</p>
        <footer class="archive-sources"><strong>Source</strong><div>${sourceLinks(p.sources)}</div></footer>
      </div>
    </article>`;
  }

  private recordCard(r: CourthouseRecord, terms: string[]): string {
    let directory = '';
    if (r.id === 'directory-1921') {
      const base = [r.title, r.category, r.date, r.citation, r.summary].join(' ');
      const specific = terms.length > 0 && !matches(base, terms);
      const list = specific
        ? DIRECTORY_1921_SQUARE.filter((d) => matches([base, d.address, d.side, d.name, d.use].join(' '), terms))
        : DIRECTORY_1921_SQUARE;
      directory = `<details class="archive-details archive-directory"${specific ? ' open' : ''}>
        <summary>${specific ? `${list.length} matching 1921 directory listings` : `Browse all ${DIRECTORY_1921_SQUARE.length} listings from 1921`}</summary>
        <ul>${list.map((d) => `<li><strong>${esc(d.address)}</strong> — ${esc(d.name)}${d.use ? ` (${esc(d.use)})` : ''} <span class="archive-directory-pages">${sourceLinks(d.pages)}</span></li>`).join('')}</ul>
      </details>`;
    }
    return `<article class="lineage-card archive-record" data-record="${esc(r.id)}">
      <header>
        <div class="archive-meta"><span>${esc(r.date)}</span><span>${esc(r.category)}</span></div>
        <h3>${esc(r.title)}</h3>
        <p class="archive-citation">${esc(r.citation)}</p>
      </header>
      <p class="archive-summary">${esc(r.summary)}</p>
      ${r.note ? `<div class="lineage-notes"><p>${esc(r.note)}</p></div>` : ''}
      ${r.details?.length ? `<details class="archive-details"><summary>Record details</summary><ul>${r.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></details>` : ''}
      ${directory}
      <footer class="archive-sources"><strong>Sources</strong><div>${sourceLinks(r.sources)}</div></footer>
    </article>`;
  }

  private openLightbox(index: number, from: HTMLElement): void {
    this.lightReturn = from;
    this.showLightbox(index);
    this.el!.querySelector<HTMLElement>('.archive-lightbox-close')!.focus({ preventScroll: true });
  }

  private showLightbox(index: number): void {
    const el = this.el!;
    const p = this.photos[index];
    if (!p) return;
    this.lightIndex = index;
    const light = el.querySelector<HTMLElement>('.archive-lightbox')!;
    light.classList.remove('hidden');
    el.querySelector<HTMLElement>('.archive-panel')!.inert = true;
    light.querySelector('.archive-lightbox-title')!.innerHTML =
      `<strong>${esc(p.title)}</strong><span>${esc(p.date)}${p.sheet ? ' · ' + esc(p.sheet) : ''} · ${index + 1} of ${this.photos.length}</span>`;
    light.querySelector('.archive-lightbox-caption')!.innerHTML =
      `<p>${esc(p.caption)}</p><div class="archive-sources">${sourceLinks(p.sources)}</div>`;
    const img = light.querySelector<HTMLImageElement>('.archive-lightbox-img')!;
    img.onload = () => this.setZoom(this.zoom);
    img.alt = `${p.title} (${p.date})`;
    img.src = assetUrl(p.image);
    for (const a of ['prev', 'next']) {
      light.querySelector<HTMLButtonElement>(`[data-light="${a}"]`)!.disabled = this.photos.length < 2;
    }
    this.setZoom(1);
  }

  private setZoom(z: number): void {
    if (!this.el || this.lightIndex < 0) return;
    const maxZoom = this.kind === 'maps' ? 8 : 4;
    this.zoom = Math.max(1, Math.min(maxZoom, z));
    const stage = this.el.querySelector<HTMLElement>('.archive-lightbox-stage')!;
    const img = this.el.querySelector<HTMLImageElement>('.archive-lightbox-img')!;
    const cx = stage.scrollWidth ? (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth : 0.5;
    const cy = stage.scrollHeight ? (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight : 0.5;
    if (img.naturalWidth && img.naturalHeight) {
      const fit = Math.min((stage.clientWidth - 16) / img.naturalWidth, (stage.clientHeight - 16) / img.naturalHeight);
      const scale = Math.max(0.01, fit) * this.zoom;
      img.style.width = Math.floor(img.naturalWidth * scale) + 'px';
      img.style.height = Math.floor(img.naturalHeight * scale) + 'px';
    }
    stage.classList.toggle('zoomed', this.zoom > 1);
    if (this.zoom > 1) {
      stage.scrollLeft = cx * stage.scrollWidth - stage.clientWidth / 2;
      stage.scrollTop = cy * stage.scrollHeight - stage.clientHeight / 2;
    } else {
      stage.scrollLeft = 0;
      stage.scrollTop = 0;
    }
    this.el.querySelector<HTMLButtonElement>('[data-light="out"]')!.disabled = this.zoom <= 1;
    this.el.querySelector<HTMLButtonElement>('[data-light="in"]')!.disabled = this.zoom >= maxZoom;
    this.el.querySelector<HTMLButtonElement>('[data-light="fit"]')!.textContent = this.zoom === 1 ? 'Fit' : Math.round(this.zoom * 100) + '% · Fit';
  }

  private step(delta: number): void {
    if (this.lightIndex < 0 || !this.photos.length) return;
    this.showLightbox((this.lightIndex + delta + this.photos.length) % this.photos.length);
  }

  private closeLightbox(): void {
    if (!this.el || this.lightIndex < 0) return;
    this.lightIndex = -1;
    this.zoom = 1;
    this.el.querySelector('.archive-lightbox')!.classList.add('hidden');
    const img = this.el.querySelector<HTMLImageElement>('.archive-lightbox-img')!;
    img.onload = null;
    img.removeAttribute('src');
    this.el.querySelector<HTMLElement>('.archive-panel')!.inert = false;
    this.lightReturn?.focus({ preventScroll: true });
    this.lightReturn = null;
  }
}
