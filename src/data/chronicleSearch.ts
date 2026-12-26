/**
 * Living Benton Chronicle — standalone, zero-API-cost search helper.
 *
 * queryChronicle(question) searches only the verified entries in benton-chronicle.json
 * and answers in the warm voice of The Town Chronicler (Benton's Storyteller), with the
 * exact source citation for every fact. Designed to be reused by a future voice assistant.
 */
import chronicleData from './benton-chronicle.json';
import { isSourcesQuery } from './chronicleSources';
import { buildBrowse, detectBrowseView, BROWSE_SUGGESTIONS, type BrowseGroup, type BrowseView } from './chronicleBrowse';

export type ChronicleEra = 'pre-1925' | '1925' | 'after-1925';

export interface ChronicleEntry {
  id: string;
  title: string;
  era: ChronicleEra;
  keywords: string[];
  summary: string;
  source: string;
  /** Optional archival image path relative to public/, e.g. "archival/courthouse-1875-postcard-1915.webp". */
  image?: string;
}

export interface ChronicleResult {
  matched: boolean;
  answer: string;
  entries: ChronicleEntry[];
  /** 'sources' for the archival source directory; 'browse' for a full directory or timeline view. */
  kind?: 'sources' | 'browse';
  browseView?: BrowseView;
  browseTitle?: string;
  groups?: BrowseGroup[];
  /** Closest verified topics offered with the honest fallback. */
  suggestions?: string[];
}

export const CHRONICLE_ENTRIES: ChronicleEntry[] = (chronicleData as { entries: ChronicleEntry[] }).entries;

export const CHRONICLE_FALLBACK =
  'We don’t have a verified record on that in the vaults yet. As more Benton records are gathered, I’ll be glad to share them. Meanwhile, here are some records we do have:';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'for', 'by', 'with', 'from', 'as', 'is', 'was',
  'were', 'are', 'be', 'been', 'am', 'do', 'does', 'did', 'what', 'whatever', 'who', 'whom', 'whose', 'which',
  'when', 'where', 'why', 'how', 'tell', 'me', 'about', 'please', 'can', 'could', 'would', 'you', 'your', 'i',
  'my', 'we', 'our', 'us', 'it', 'its', 'this', 'that', 'these', 'those', 'there', 'here', 'any', 'some',
  'know', 'say', 'said', 'happened', 'happen', 'story', 'something', 'anything', 'have', 'has', 'had', 'will',
  'shall', 'should', 'into', 'than', 'then', 'so', 'if', 'up', 'out', 'over', 'just', 'also', 'very', 'much',
  'many', 'more', 'most', 'all', 'ever', 'benton', 'town', 'illinois',
]);

/** Synonyms / related terms expanded at low weight so partial questions still land. */
const SYNONYMS: Record<string, string[]> = {
  movie: ['theatre', 'capitol', 'pictures'],
  movies: ['theatre', 'capitol', 'pictures'],
  theater: ['theatre', 'capitol'],
  cinema: ['theatre', 'capitol'],
  film: ['theatre', 'capitol'],
  pictures: ['theatre', 'capitol'],
  bookstore: ['book', 'browning'],
  books: ['book', 'browning'],
  undertaker: ['undertaking', 'threewitt'],
  funeral: ['undertaking', 'threewitt'],
  dime: ['woolworth'],
  five: ['woolworth'],
  twister: ['tornado'],
  cyclone: ['tornado'],
  earlier: ['earlier', 'before'],
  previous: ['earlier', 'before'],
  old: ['earlier', 'before'],
  car: ['auto', 'cars'],
  cars: ['auto', 'car', 'theft'],
  stolen: ['theft', 'auto'],
  robbery: ['robbers', 'rifle', 'bank'],
  robbers: ['rifle', 'bank'],
  miner: ['coal', 'mine', 'miners'],
  miners: ['coal', 'mine'],
  librarian: ['dickson', 'library'],
  officials: ['officers', 'county'],
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function stem(word: string): string {
  if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3) + 'y';
  if (word.length > 4 && word.endsWith('es') && !word.endsWith('ses')) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

function tokens(text: string): string[] {
  return normalize(text)
    .split(' ')
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    .map(stem);
}

interface IndexedEntry {
  entry: ChronicleEntry;
  title: Set<string>;
  keywords: Set<string>;
  summary: Set<string>;
  keywordPhrases: string[];
}

const INDEX: IndexedEntry[] = CHRONICLE_ENTRIES.map((entry) => ({
  entry,
  title: new Set(tokens(entry.title)),
  keywords: new Set(entry.keywords.flatMap((k) => tokens(k))),
  summary: new Set(tokens(entry.summary)),
  keywordPhrases: entry.keywords.map((k) => normalize(k)).filter((k) => k.includes(' ')),
}));

function prefixMatch(a: string, set: Set<string>): boolean {
  if (set.has(a)) return true;
  if (a.length < 4) return false;
  for (const b of set) {
    if (b.length >= 4 && (b.startsWith(a) || a.startsWith(b))) return true;
  }
  return false;
}

const AFTER_HINTS = /\b(after|later|became|become|eventually|now|today|closed|demolished|whatever happened|what happened)\b/i;
const BEFORE_HINTS = /\b(before|earlier|previous|prior|pre-?1912|old)\b/i;


/** Suggest the closest verified topics for an unrecorded question. */
function closestSuggestions(question: string): string[] {
  const n = question.toLowerCase();
  const picks: string[] = [];
  if (/\b(who|person|people|family|lived|born|died)\b/.test(n)) picks.push('Citizens & Families');
  if (/\b(store|shop|business|building|square)\b/.test(n)) picks.push('Square Stores');
  if (/\b(officer|official|sheriff|judge|clerk|mayor)\b/.test(n)) picks.push('1925 County Officers');
  if (/\b(when|year|decade|event|history|\d{4})\b/.test(n)) picks.push('Benton Timeline (1841–2020s)');
  for (const s of BROWSE_SUGGESTIONS) if (!picks.includes(s)) picks.push(s);
  return picks.slice(0, 5);
}

/**
 * Search the Living Benton Chronicle. Returns the best verified entries and a
 * storyteller answer with source citations, or the polite fallback when nothing matches.
 */
export function queryChronicle(question: string): ChronicleResult {
  const q = String(question ?? '');
  if (isSourcesQuery(q)) {
    return {
      matched: true,
      kind: 'sources',
      answer: 'Here is every archival source behind the Living Benton Chronicle, grouped by kind. Where a verified online copy exists, the source is linked.',
      entries: [],
    };
  }
  const browse = detectBrowseView(q);
  if (browse) {
    const view = buildBrowse(browse, q);
    return {
      matched: view.groups.length > 0,
      kind: 'browse',
      browseView: view.view,
      browseTitle: view.title,
      answer: view.intro,
      entries: [],
      groups: view.groups,
    };
  }
  const qTokens = tokens(q);
  if (qTokens.length === 0) return { matched: false, answer: CHRONICLE_FALLBACK, entries: [], suggestions: BROWSE_SUGGESTIONS };

  const expanded = new Map<string, number>();
  for (const t of qTokens) expanded.set(t, 1);
  for (const t of qTokens) {
    for (const syn of SYNONYMS[t] ?? []) {
      const s = stem(syn);
      if (!expanded.has(s)) expanded.set(s, 0.45);
    }
  }
  const qNorm = normalize(q);
  const wantsAfter = AFTER_HINTS.test(q);
  const wantsBefore = BEFORE_HINTS.test(q);

  const scored = INDEX.map((ix) => {
    let score = 0;
    let directHits = 0;
    for (const [term, weight] of expanded) {
      let termScore = 0;
      if (prefixMatch(term, ix.keywords)) termScore += 3;
      if (prefixMatch(term, ix.title)) termScore += 2.2;
      if (termScore === 0 && prefixMatch(term, ix.summary)) termScore += 1;
      if (termScore > 0 && weight === 1) directHits += 1;
      score += termScore * weight;
    }
    for (const phrase of ix.keywordPhrases) {
      if (phrase && qNorm.includes(phrase)) score += 2;
    }
    if (wantsAfter && ix.entry.era === 'after-1925') score += 2.5;
    if (wantsBefore && ix.entry.era === 'pre-1925') score += 2.5;
    if (!wantsAfter && ix.entry.era === 'after-1925') score -= 0.6;
    const coverage = directHits / qTokens.length;
    score *= 0.6 + 0.4 * Math.min(1, coverage * 1.5);
    return { ix, score, directHits };
  })
    .filter((s) => s.directHits > 0 && s.score >= 2.6)
    .sort((a, b) => b.score - a.score);

  // A match that rests only on the town name "Lincoln" (Lincoln School, Abraham Lincoln film) is not a record of the person asked about.
  const asksLincolnPerson = /\babraham lincoln\b|\bpresident lincoln\b/.test(q.toLowerCase());
  const lincolnOnly = asksLincolnPerson && scored.every((sc) => !/abraham lincoln/i.test(sc.ix.entry.title));
  if (scored.length === 0 || lincolnOnly) return { matched: false, answer: CHRONICLE_FALLBACK, entries: [], suggestions: closestSuggestions(q) };

  const best = scored[0].score;
  const picked = scored.filter((s) => s.score >= best * 0.62).slice(0, 3).map((s) => s.ix.entry);

  const opener = picked.length > 1 ? 'Let me tell you what the records say.' : 'Here’s what the records tell us.';
  const body = picked
    .map((e) => {
      const eraTag = e.era === 'after-1925' ? ' (After 1925)' : e.era === 'pre-1925' ? ' (Before 1925)' : '';
      return e.title + eraTag + ': ' + e.summary + '\nSource: ' + e.source;
    })
    .join('\n\n');

  return { matched: true, answer: opener + '\n\n' + body, entries: picked };
}

export { isSourcesQuery };
