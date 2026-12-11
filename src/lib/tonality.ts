// The same seven chords, numbered twice.
//
// A key table (§6) is written from its major: C holds C Dm Em F G Am B°. Call
// its sixth home instead and nothing about the chords changes — only where the
// counting starts. That is the whole of a relative minor, and it's why A minor
// needs no table of its own.
//
// Everything that has to know which reading it's in comes through here: the
// Numerals drill, the wheel (which adds the geometry in circle/tonality.ts),
// and the key pickers.

import { chordData } from './chordData';

export type Tonality = 'major' | 'minor';

export const TONALITIES: Tonality[] = ['major', 'minor'];

/** §9 — the key table's own order. Load-bearing: it indexes chordData rows. */
export const DEGREE_KEYS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];

/** What each chord of the table is called once the sixth is home. */
const MINOR_NUMERAL: Record<string, string> = {
  vi: 'i',
  'vii°': 'ii°',
  I: 'III',
  ii: 'iv',
  iii: 'v',
  IV: 'VI',
  V: 'VII',
};

/** Each reading's scale order, as indexes into the key table. The minor is the
    major list rotated to start on the sixth — the rotation *is* the theory. */
const ORDER: Record<Tonality, number[]> = {
  major: [0, 1, 2, 3, 4, 5, 6],
  minor: [5, 6, 0, 1, 2, 3, 4],
};

/** The table indexes of a reading's seven chords, tonic first. */
export const tableOrder = (tonality: Tonality): number[] => ORDER[tonality];

/** What this reading calls the chord at a table index. */
export const numeralAt = (tonality: Tonality, index: number): string =>
  tonality === 'major' ? DEGREE_KEYS[index] : MINOR_NUMERAL[DEGREE_KEYS[index]];

/** The seven numerals in scale order: I…vii°, or i…VII. */
export const numerals = (tonality: Tonality): string[] =>
  ORDER[tonality].map((i) => numeralAt(tonality, i));

const plain = (numeral: string) => numeral.toLowerCase().replace('°', '');

/** Which chord of the table a numeral names, or -1. Case and the ° are
    ignored: within one reading the seven are distinct without them. */
export const tableIndexOf = (tonality: Tonality, numeral: string): number => {
  const want = plain(numeral);
  return ORDER[tonality].find((i) => plain(numeralAt(tonality, i)) === want) ?? -1;
};

/** The chord you'd call home — which is also how the key is named: C, or Am. */
export const tonicChord = (tonality: Tonality, key: string): string =>
  chordData[key].triads.chords[ORDER[tonality][0]];

/** Is this numeral one of the seven this reading uses? */
export const knownNumeral = (tonality: Tonality, numeral: string): boolean =>
  tableIndexOf(tonality, numeral) >= 0;
