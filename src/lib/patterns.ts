// §7 — the progressions the drills deal from, by reading.
//
// Major is the original ten, verbatim. Minor is its own list rather than the
// major one relabelled: the wheel draws the natural minor, so there is no
// major V to ask for, and the chords that do the pulling are the VII and the
// VI above it. These are the shapes that actually get played with those.

import type { Tonality } from './tonality';

export const COMMON_PATTERNS: Record<Tonality, string[][]> = {
  major: [
    ['I', 'V', 'vi', 'IV'],
    ['I', 'IV', 'V', 'IV'],
    ['vi', 'IV', 'I', 'V'],
    ['I', 'vi', 'ii', 'V'],
    ['I', 'iii', 'vi', 'IV'],
    ['ii', 'V', 'I', 'vi'],
    ['I', 'V', 'ii', 'IV'],
    ['vi', 'ii', 'V', 'I'],
    ['I', 'IV', 'vi', 'V'],
    ['iii', 'vi', 'IV', 'V'],
  ],
  minor: [
    ['i', 'iv', 'v'],
    ['i', 'v', 'iv'],
    ['iv', 'v', 'i'],
    ['i', 'VI', 'VII'],
    ['i', 'VII', 'VI'],
    ['VI', 'VII', 'i'],
    ['i', 'iv', 'VII'],
    ['i', 'VII', 'iv'],
    ['i', 'III', 'VII'],
    ['i', 'ii°', 'v'],
    ['ii°', 'v', 'i'], // the minor ii–V–i, half-diminished on top
    ['i', 'VI', 'III', 'VII'], // the minor axis
    ['i', 'III', 'VII', 'VI'],
    ['i', 'VII', 'VI', 'v'],
    ['i', 'iv', 'v', 'VII'],
    ['i', 'iv', 'VI', 'v'],
    ['i', 'iv', 'III', 'VII'],
    ['i', 'VI', 'iv', 'v'],
    ['i', 'v', 'VI', 'III'],
    ['iv', 'VII', 'III', 'VI'], // the walk round the circle
    ['i', 'ii°', 'v', 'VII'],
    ['III', 'VII', 'i', 'v'],
    ['i', 'III', 'iv', 'VI'],
    ['VI', 'iv', 'i', 'v'],
  ],
};
