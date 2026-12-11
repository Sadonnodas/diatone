// Which keys a drill deals from.
//
// A spoke of the wheel is one place, and it can be asked for twice: C as a
// major, and the same seven chords counted from Am. So a selection isn't a
// list of keys but a list of *readings* of keys — which is what the two-ring
// picker shows you, inner ring major, outer ring its relative minor.

import { tonicChord, type Tonality } from './tonality';

export interface KeyChoice {
  /** The key table's own name, always the major: C, Eb, F#. */
  key: string;
  tonality: Tonality;
}

export interface KeySelection {
  major: string[];
  minor: string[];
}

export const emptySelection = (): KeySelection => ({ major: [], minor: [] });

export const selectionOf = (keys: string[], tonality: Tonality): KeySelection =>
  tonality === 'minor' ? { major: [], minor: [...keys] } : { major: [...keys], minor: [] };

/** Every selected reading, majors first, in the order the rings are drawn. */
export const choices = (s: KeySelection): KeyChoice[] => [
  ...s.major.map((key): KeyChoice => ({ key, tonality: 'major' })),
  ...s.minor.map((key): KeyChoice => ({ key, tonality: 'minor' })),
];

export const choiceCount = (s: KeySelection): number => s.major.length + s.minor.length;

export const hasChoice = (s: KeySelection, key: string, tonality: Tonality): boolean =>
  s[tonality].includes(key);

export const toggleChoice = (s: KeySelection, key: string, tonality: Tonality): KeySelection => ({
  ...s,
  [tonality]: hasChoice(s, key, tonality)
    ? s[tonality].filter((k) => k !== key)
    : [...s[tonality], key],
});

export const sameChoice = (a: KeyChoice, b: KeyChoice): boolean =>
  a.key === b.key && a.tonality === b.tonality;

/** How a reading is named on screen: C, or Am. */
export const choiceName = (c: KeyChoice): string => tonicChord(c.tonality, c.key);

/** The readings that have at least `n` keys to choose from — Transpose needs
    two in the same reading, since a progression can't change its tonality. */
export const tonalitiesWith = (s: KeySelection, n: number): Tonality[] =>
  (['major', 'minor'] as Tonality[]).filter((t) => s[t].length >= n);

/**
 * Read a stored value that may predate two-ring selection: a bare array of
 * keys becomes that many majors (or minors, if the saved tonality said so).
 * Anything unrecognisable gives `fallback` rather than an empty drill.
 */
export function asSelection(
  saved: unknown,
  fallback: KeySelection,
  savedTonality?: string,
): KeySelection {
  if (Array.isArray(saved)) {
    const keys = saved.filter((k): k is string => typeof k === 'string');
    if (keys.length === 0) return fallback;
    if (savedTonality === 'minor') return selectionOf(keys, 'minor');
    if (savedTonality === 'both') return { major: [...keys], minor: [...keys] };
    return selectionOf(keys, 'major');
  }
  if (saved && typeof saved === 'object') {
    const s = saved as Partial<KeySelection>;
    const major = Array.isArray(s.major) ? s.major.filter((k) => typeof k === 'string') : [];
    const minor = Array.isArray(s.minor) ? s.minor.filter((k) => typeof k === 'string') : [];
    if (major.length || minor.length) return { major, minor };
  }
  return fallback;
}
