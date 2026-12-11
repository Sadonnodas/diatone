// The wheel's half of the two readings: where each chord of a key sits.
//
// The numbering itself — which chord of the table is the i, the iv, the VII —
// belongs to lib/tonality, so the Numerals drill and the wheel can't drift
// apart. This adds only the geometry: the ring and the spoke offset the
// printed chord wheel puts each one at.

import { DEGREE_KEYS, numeralAt, tableOrder, type Tonality } from '../lib/tonality';
import { WEDGE, type Ring } from './circleData';

export type { Tonality };
export { numerals, tonicChord } from '../lib/tonality';

export interface Cell {
  /** The ring it sits in, and how many spokes clockwise of the key's own. */
  ring: Ring;
  offset: number;
  /** What this reading calls it: I…vii°, or i…VII. */
  numeral: string;
  /** Which of the key table's seven chords it holds. */
  index: number;
}

/** The seven cells in the reading's own order, tonic first. */
export function cells(tonality: Tonality): Cell[] {
  return tableOrder(tonality).map((index) => {
    const w = WEDGE.find((x) => x.degree === DEGREE_KEYS[index])!;
    return { ring: w.ring, offset: w.offset, numeral: numeralAt(tonality, index), index };
  });
}

/** The cell a numeral names in its own reading. */
export const cellOf = (tonality: Tonality, numeral: string): Cell | undefined =>
  cells(tonality).find((c) => c.numeral === numeral);
