/**
 * Shared by the whole-world tests (world-*.test.ts): each walks every room, person, thing,
 * creature, gathering place or recipe in the world and tries it as a player would.
 */

/** Text that should never reach a player: a value that was not there, or a {placeholder} nobody filled. */
export const HOLE = /undefined|\bNaN\b|\[object|\{[a-z_]+\}/;

/** A reply on one line, cut short, for a failure message. */
export function flat(s: string, max = 180): string {
  return s.replace(/\n/g, ' / ').slice(0, max);
}

/** Light markup off, for comparing what was shown with what was written. */
export function strip(s: string): string {
  return s.replace(/[*_]/g, '');
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';
/** A fresh character name for the nth stand-in: names are letters only, and each must be new. */
export function standIn(prefix: string, n: number): string {
  return prefix + LETTERS[Math.floor(n / 676) % 26] + LETTERS[Math.floor(n / 26) % 26] + LETTERS[n % 26];
}

/** What went wrong, as one readable block for an assertion message. */
export function report(fails: string[], max = 40): string {
  if (!fails.length) return '';
  return `${fails.length} failure(s):\n  ${fails.slice(0, max).join('\n  ')}${fails.length > max ? `\n  … and ${fails.length - max} more` : ''}`;
}
