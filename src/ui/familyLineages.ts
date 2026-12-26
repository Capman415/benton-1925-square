import {
  FAMILY_LINEAGES,
  LINEAGE_ERAS,
  LINEAGE_SOURCES,
  type FamilyLineage,
  type LineageCategory,
  type LineageEra,
  type SquareSide,
} from '../data/familyLineages';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function norm(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '');
}

const SIDES: SquareSide[] = ['North', 'East', 'South', 'West', 'Courthouse', 'Off the Square'];

function sideLabel(s: SquareSide): string {
  return s === 'North' || s === 'East' || s === 'South' || s === 'West' ? `${s} Side` : s;
}

function cardHtml(f: FamilyLineage): string {
  const section = (title: string, items: string[]) =>
    items.length
      ? `<section class="lineage-stage"><h4>${title}</h4>${items.map((t) => `<p>${esc(t)}</p>`).join('')}</section>`
      : '';
  const links = f.sources
    .map((id) => LINEAGE_SOURCES[id])
    .map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`)
    .join('');
  return `<article class="lineage-card" data-family="${esc(f.id)}">
    <header>
      <h3>${esc(f.name)}</h3>
      <p class="lineage-subtitle">${esc(f.subtitle)}</p>
      <div class="lineage-tags">${f.sides.map((s) => `<span>${esc(sideLabel(s))}</span>`).join('')}</div>
    </header>
    ${section('Founding roots', f.roots)}
    ${section('The Square &amp; offices around 1925', f.square)}
    ${section('Later generations', f.later)}
    ${f.notes?.length ? `<div class="lineage-notes">${f.notes.map((n) => `<p>${esc(n)}</p>`).join('')}</div>` : ''}
    <footer><strong>Sources</strong><div>${links}</div></footer>
  </article>`;
}

export class FamilyLineagesModal {
  private el: HTMLElement | null = null;
  private returnFocus: HTMLElement | null = null;
  private category: 'all' | LineageCategory = 'all';
  private era: 'all' | LineageEra = 'all';
  private side: 'all' | SquareSide = 'all';
  private query = '';

  get isOpen(): boolean {
    return !!this.el && !this.el.classList.contains('hidden');
  }

  open(): void {
    if (!this.el) this.build();
    const el = this.el!;
    this.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.category = 'all';
    this.era = 'all';
    this.side = 'all';
    this.query = '';
    el.querySelector<HTMLInputElement>('.lineage-search')!.value = '';
    el.querySelector<HTMLSelectElement>('[data-lineage-era]')!.value = 'all';
    el.querySelector<HTMLSelectElement>('[data-lineage-side]')!.value = 'all';
    this.render();
    el.classList.remove('hidden');
    el.querySelector<HTMLElement>('.lineage-body')!.scrollTop = 0;
    el.querySelector<HTMLElement>('.lineage-close')!.focus({ preventScroll: true });
  }

  close(): void {
    if (!this.isOpen) return;
    this.el!.classList.add('hidden');
    if (this.returnFocus && this.returnFocus !== document.body) this.returnFocus.focus({ preventScroll: true });
    this.returnFocus = null;
  }

  private build(): void {
    const el = document.createElement('div');
    el.id = 'family-lineages';
    el.className = 'modal lineage-modal hidden';
    el.innerHTML = `
      <div class="lineage-panel" role="dialog" aria-modal="true" aria-labelledby="family-lineages-title">
        <div class="lineage-top">
          <div class="lineage-heading">
            <div>
              <p class="lineage-kicker">Courthouse Records Room · 1839–Present</p>
              <h2 id="family-lineages-title">Benton Family Lineages</h2>
            </div>
            <button type="button" class="lineage-close" aria-label="Close Benton Family Lineages">Close</button>
          </div>
          <div class="lineage-controls">
            <input type="search" class="lineage-search" placeholder="Search families, people, or buildings…" aria-label="Search family lineages" autocomplete="off" />
            <select data-lineage-era aria-label="Filter by era">
              <option value="all">All eras</option>
              ${LINEAGE_ERAS.map((e) => `<option value="${e.id}">${esc(e.label)}</option>`).join('')}
            </select>
            <select data-lineage-side aria-label="Filter by side of the Square">
              <option value="all">All locations</option>
              ${SIDES.map((s) => `<option value="${esc(s)}">${esc(sideLabel(s))}</option>`).join('')}
            </select>
          </div>
          <div class="lineage-filter-row">
            <div class="lineage-filters" role="group" aria-label="Filter families">
              <button type="button" data-lineage-category="all" aria-pressed="true">All</button>
              <button type="button" data-lineage-category="square" aria-pressed="false">Square Families</button>
              <button type="button" data-lineage-category="civic" aria-pressed="false">Founding &amp; Civic Lines</button>
            </div>
            <span class="lineage-count" aria-live="polite"></span>
          </div>
        </div>
        <div class="lineage-body">
          <p class="lineage-intro">Documented family histories of Benton. Directory addresses are labeled with the year of the directory.</p>
          <div class="lineage-grid"></div>
        </div>
      </div>`;
    (document.getElementById('app') ?? document.body).appendChild(el);
    this.el = el;

    el.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target === el || target.closest('.lineage-close')) {
        this.close();
        return;
      }
      const cat = target.closest<HTMLElement>('[data-lineage-category]');
      if (cat) {
        this.category = cat.dataset.lineageCategory as 'all' | LineageCategory;
        this.render();
      }
      if (target.closest('[data-lineage-reset]')) {
        this.category = 'all';
        this.era = 'all';
        this.side = 'all';
        this.query = '';
        el.querySelector<HTMLInputElement>('.lineage-search')!.value = '';
        el.querySelector<HTMLSelectElement>('[data-lineage-era]')!.value = 'all';
        el.querySelector<HTMLSelectElement>('[data-lineage-side]')!.value = 'all';
        this.render();
      }
    });
    el.querySelector<HTMLInputElement>('.lineage-search')!.addEventListener('input', (e) => {
      this.query = (e.target as HTMLInputElement).value;
      this.render();
    });
    el.querySelector<HTMLSelectElement>('[data-lineage-era]')!.addEventListener('change', (e) => {
      this.era = (e.target as HTMLSelectElement).value as 'all' | LineageEra;
      this.render();
    });
    el.querySelector<HTMLSelectElement>('[data-lineage-side]')!.addEventListener('change', (e) => {
      this.side = (e.target as HTMLSelectElement).value as 'all' | SquareSide;
      this.render();
    });

    // Keep keyboard input inside the modal from moving the visitor or opening other panels.
    window.addEventListener(
      'keydown',
      (e) => {
        if (!this.isOpen) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          this.close();
          return;
        }
        if (e.key === 'Tab') {
          const focusable = Array.from(
            el.querySelectorAll<HTMLElement>('button, input, select, a[href]'),
          ).filter((n) => !n.hasAttribute('disabled') && n.offsetParent !== null);
          if (focusable.length) {
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) {
              e.preventDefault();
              first.focus();
            }
          }
          return;
        }
        if (e.code === 'KeyE' || e.code.startsWith('Key') || e.code.startsWith('Arrow') || e.code === 'Space') {
          // Allow native typing and control activation, but do not pass keys to the game.
          e.stopPropagation();
        }
      },
      true,
    );
  }

  private render(): void {
    const el = this.el!;
    const terms = norm(this.query).split(/\s+/).filter(Boolean);
    const matches = FAMILY_LINEAGES.filter((f) => {
      if (this.category !== 'all' && !f.categories.includes(this.category)) return false;
      if (this.era !== 'all' && !f.eras.includes(this.era)) return false;
      if (this.side !== 'all' && !f.sides.includes(this.side)) return false;
      if (!terms.length) return true;
      const hay = norm(
        [f.name, f.shortName, f.subtitle, ...f.sides.map(sideLabel), ...f.roots, ...f.square, ...f.later, ...(f.notes ?? [])].join(' '),
      );
      return terms.every((t) => hay.includes(t));
    });
    el.querySelectorAll<HTMLElement>('[data-lineage-category]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.lineageCategory === this.category));
    });
    el.querySelector('.lineage-count')!.textContent =
      matches.length === FAMILY_LINEAGES.length
        ? `${matches.length} families`
        : `${matches.length} of ${FAMILY_LINEAGES.length} families`;
    el.querySelector('.lineage-grid')!.innerHTML = matches.length
      ? matches.map(cardHtml).join('')
      : '<div class="lineage-empty"><p>No family lineages match these filters.</p><button type="button" class="hud-btn" data-lineage-reset>Show all families</button></div>';
    el.querySelector<HTMLElement>('.lineage-body')!.scrollTop = 0;
  }
}
