/** Small text, number and randomness helpers shared by the whole engine. */

export function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
export function randf(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}
export function chance(p: number): boolean {
  return Math.random() < p;
}
export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
export function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}
export function rollRange(r: number | [number, number] | undefined, fallback = 1): number {
  if (r === undefined) return fallback;
  return typeof r === 'number' ? r : rand(r[0], r[1]);
}
export function weightedPick<T>(entries: readonly T[], weight: (e: T) => number): T | undefined {
  const total = entries.reduce((s, e) => s + Math.max(0, weight(e)), 0);
  if (total <= 0) return undefined;
  let r = Math.random() * total;
  for (const e of entries) {
    r -= Math.max(0, weight(e));
    if (r <= 0) return e;
  }
  return entries[entries.length - 1];
}

export function cap(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/** "a"/"an" for a noun phrase. */
export function article(name: string): string {
  const w = name.trim().toLowerCase();
  if (/^(hour|honest|heir)/.test(w)) return 'an';
  if (/^(uni|use|eu|one\b|u[bcfhjkqrstz][aeiou])/.test(w)) return 'a';
  return /^[aeiou]/.test(w) ? 'an' : 'a';
}
export function withArticle(name: string, art?: string): string {
  if (art === '') return name;
  return `${art ?? article(name)} ${name}`;
}

export function pluralize(name: string): string {
  // Pluralise the head noun of phrases like "flask of oil" → "flasks of oil".
  const of = name.match(/^(.*?)( of .*)$/);
  if (of) return pluralize(of[1]) + of[2];
  if (/(deer|sheep|fowl|sambar|buffalo|cattle)$/i.test(name)) return name;
  if (/(s|x|z|ch|sh)$/i.test(name)) return name + 'es';
  if (/[^aeiou]y$/i.test(name)) return name.slice(0, -1) + 'ies';
  if (/(fe)$/i.test(name)) return name.slice(0, -2) + 'ves';
  if (/[^f]f$/i.test(name) && !/(roof|chief|reef|cliff)$/i.test(name)) return name.slice(0, -1) + 'ves';
  return name + 's';
}

/** "a, b and c" */
export function listJoin(parts: string[], conj = 'and'): string {
  if (parts.length === 0) return 'nothing';
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} ${conj} ${parts[1]}`;
  return `${parts.slice(0, -1).join(', ')} ${conj} ${parts[parts.length - 1]}`;
}

// ── Money ── 12 challis = 1 fanam, 12 fanams = 1 rix-dollar.

export const CHALLIS_PER_FANAM = 12;
export const CHALLIS_PER_RIX = 144;

export function money(challis: number): string {
  const n = Math.max(0, Math.floor(challis));
  if (n === 0) return 'nothing';
  const rd = Math.floor(n / CHALLIS_PER_RIX);
  const f = Math.floor((n % CHALLIS_PER_RIX) / CHALLIS_PER_FANAM);
  const c = n % CHALLIS_PER_FANAM;
  const parts: string[] = [];
  if (rd) parts.push(`${rd} rix-dollar${rd === 1 ? '' : 's'}`);
  if (f) parts.push(`${f} fanam${f === 1 ? '' : 's'}`);
  if (c) parts.push(`${c} challi${c === 1 ? '' : 's'}`);
  return listJoin(parts);
}
export function moneyShort(challis: number): string {
  const n = Math.max(0, Math.floor(challis));
  const rd = Math.floor(n / CHALLIS_PER_RIX);
  const f = Math.floor((n % CHALLIS_PER_RIX) / CHALLIS_PER_FANAM);
  const c = n % CHALLIS_PER_FANAM;
  const parts: string[] = [];
  if (rd) parts.push(`${rd}rd`);
  if (f) parts.push(`${f}f`);
  if (c || parts.length === 0) parts.push(`${c}c`);
  return parts.join(' ');
}

/**
 * Parse an amount such as "5 fanams", "2 rd 3 f", "40", "1 rix-dollar 6 fanams".
 * A bare number means challis. Returns null if nothing parseable.
 */
export function parseMoney(input: string): number | null {
  const s = input.toLowerCase().replace(/,|\band\b/g, ' ').trim();
  if (!s) return null;
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  const re = /(\d+)\s*(rix-?dollars?|rix|rd|fanams?|f|challis|challies|challi|c)\b/g;
  let total = 0;
  let matched = false;
  let rest = s;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    matched = true;
    const n = parseInt(m[1], 10);
    const unit = m[2];
    if (unit.startsWith('r')) total += n * CHALLIS_PER_RIX;
    else if (unit.startsWith('f')) total += n * CHALLIS_PER_FANAM;
    else total += n;
    rest = rest.replace(m[0], ' ');
  }
  if (!matched || rest.trim()) return null;
  return total;
}

export function fmtDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} second${s === 1 ? '' : 's'}`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'}`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return `${h} hour${h === 1 ? '' : 's'}${rm ? ` ${rm} min` : ''}`;
}

/** Fill {placeholders} in a template. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

const ORDINALS: Record<string, number> = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10,
  '1st': 1, '2nd': 2, '3rd': 3, '4th': 4, '5th': 5, '6th': 6, '7th': 7, '8th': 8, '9th': 9, '10th': 10,
  other: 2,
};

export interface TargetSpec {
  /** Which match to take (1-based). */
  ordinal: number;
  /** How many to affect; Infinity for "all". */
  qty: number;
  /** True if a quantity was explicitly given. */
  hasQty: boolean;
  /** True for "all" / "everything". */
  all: boolean;
  /** Remaining words to match against names. Empty = anything. */
  words: string[];
}

/**
 * Parse "sword", "2.sword", "second sword", "5 arrows", "all arrows", "all", "my pack".
 */
export function parseTarget(input: string): TargetSpec {
  let s = input.trim().toLowerCase().replace(/^(the|a|an|some|my)\s+/, '');
  const spec: TargetSpec = { ordinal: 1, qty: 1, hasQty: false, all: false, words: [] };
  if (s === 'all' || s === 'everything') {
    return { ...spec, qty: Infinity, all: true };
  }
  let m = s.match(/^all\s+(?:the\s+|my\s+)?(.+)$/);
  if (m) {
    spec.qty = Infinity; spec.all = true; spec.hasQty = true; s = m[1];
  } else if ((m = s.match(/^(\d+)\.(.+)$/))) {
    spec.ordinal = Math.max(1, parseInt(m[1], 10)); s = m[2];
  } else if ((m = s.match(/^(\d+)\s+(.+)$/))) {
    spec.qty = Math.max(1, parseInt(m[1], 10)); spec.hasQty = true; s = m[2];
  } else {
    const first = s.split(/\s+/)[0];
    if (ORDINALS[first] && s.includes(' ')) {
      spec.ordinal = ORDINALS[first]; s = s.slice(first.length).trim();
    }
  }
  // A typed "Mr. Quint" or "Dr. Cobb," names the same person as "mr quint": the stop is no part of the word.
  spec.words = s.replace(/^(the|a|an|some|my)\s+/, '').split(/\s+/).map(w => w.replace(/[.,;:!?]+$/, '')).filter(Boolean);
  return spec;
}

/** ALL or EVERYTHING typed by itself, with no thing named after it. */
export function bareAll(spec: TargetSpec): boolean {
  return spec.all && !spec.words.length;
}

/** Singularise a simple plural word for matching ("arrows" → "arrow"). */
function singular(w: string): string {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 4 && w.endsWith('ves')) return w.slice(0, -3) + 'f';
  if (w.length > 3 && /(ses|xes|zes|ches|shes)$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

/** The forms a typed plural might stand for: "leaves" is a leaf, but "staves" is a stave and "gloves" a glove. */
function singulars(w: string): string[] {
  const out = new Set([w, singular(w)]);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) out.add(w.slice(0, -1));
  return [...out];
}

/** Lower-cased, with apostrophes of every kind dropped: "Explorer’s" and "explorer's" both become "explorers". */
export function fold(s: string): string {
  return s.toLowerCase().replace(/['’‘`]/g, '');
}

/** Does every query word match the start of some word in the candidate's names/keywords? */
export function matchesWords(words: string[], names: (string | undefined)[]): boolean {
  if (words.length === 0) return true;
  const hay: string[] = [];
  for (const n of names) {
    if (!n) continue;
    for (const w of n.toLowerCase().split(/[\s\-,.()]+/)) {
      if (!w) continue;
      const flat = fold(w);
      if (flat) hay.push(flat);
      // "d'Oyly" answers to "oyly" as well as to "doyly".
      if (flat !== w) for (const part of w.split(/['’‘`]+/)) if (part) hay.push(part);
    }
  }
  // A typed "thumb-ring" or "dop-stick" is taken apart the same way the names are.
  return words.flatMap(w => w.split(/-+/)).every(word => {
    const q = fold(word);
    if (!q) return true;
    const forms = singulars(q);
    return hay.some(h => forms.some(f => h.startsWith(f)) || forms.includes(singular(h)));
  });
}

/** Score for ranking matches: exact full-name matches first. */
export function matchScore(words: string[], name: string): number {
  const q = fold(words.join(' '));
  const n = fold(name);
  const ns = n.replace(/\S+$/, w => singular(w));
  // "oysters" asks for the same thing as "oyster", and "staves" for a "stave".
  const last = q.match(/\S+$/)?.[0] ?? '';
  const qs = singulars(last).map(f => q.slice(0, q.length - last.length) + f);
  if (qs.some(x => n === x || ns === x)) return 4;
  // The head noun counts for more than a describing word: an "oyster" is a pearl oyster before it is an oyster knife.
  if (qs.some(x => n.endsWith(' ' + x) || ns.endsWith(' ' + x))) return 3;
  if (qs.some(x => n.startsWith(x + ' '))) return 2;
  return 1;
}

/**
 * Does every query word name a whole word of the candidate (allowing for plurals)? Stricter than
 * matchesWords, which also takes the beginning of a word: used to choose between two different
 * things that both answer to what was typed ("rake": the rake in hand, or the raker standing by).
 */
export function matchesWholeWords(words: string[], names: (string | undefined)[]): boolean {
  if (words.length === 0) return false;
  const hay = new Set<string>();
  for (const n of names) {
    if (!n) continue;
    for (const w of n.toLowerCase().split(/[\s\-,.()]+/)) {
      const flat = fold(w);
      if (!flat) continue;
      hay.add(flat);
      hay.add(singular(flat));
    }
  }
  return words.flatMap(w => w.split(/-+/)).every(word => {
    const q = fold(word);
    return !q || singulars(q).some(f => hay.has(f));
  });
}

/** Pick from a list of candidates using a parsed target spec. */
export function findMatch<T>(spec: TargetSpec, candidates: T[], names: (c: T) => (string | undefined)[]): T | undefined {
  // A bare ALL or EVERYTHING is not the name of any one thing: commands that take it say what it covers themselves.
  if (bareAll(spec)) return undefined;
  const hits = candidates.filter(c => matchesWords(spec.words, names(c)));
  if (hits.length === 0) return undefined;
  if (spec.ordinal === 1 && spec.words.length) {
    const scored = hits.map((h, i) => ({ h, i, s: matchScore(spec.words, names(h)[0] || '') }));
    scored.sort((a, b) => b.s - a.s || a.i - b.i);
    return scored[0].h;
  }
  return hits[spec.ordinal - 1];
}

export function findAll<T>(spec: TargetSpec, candidates: T[], names: (c: T) => (string | undefined)[]): T[] {
  return candidates.filter(c => matchesWords(spec.words, names(c)));
}

/** Escape text for inclusion in HTML (e-mails). */
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}

/** Strip the engine's light markup (**bold**, *italic*) for plain contexts. */
export function plain(s: string): string {
  return s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1');
}

/** A text progress bar, e.g. [#####-----]. */
export function bar(value: number, max: number, width = 10): string {
  const filled = max > 0 ? clamp(Math.round((value / max) * width), 0, width) : 0;
  return `[${'#'.repeat(filled)}${'-'.repeat(width - filled)}]`;
}
