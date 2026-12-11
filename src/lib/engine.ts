// §10 — question generation via the seed pattern. The visible question is
// *derived* from seed + settings. Toggling a setting rebuilds the same seed's
// question; only Next Question (or seed invalidation) rolls a fresh seed.

import { chordData } from './chordData';
import { COMMON_PATTERNS } from './patterns';
import { chordToJazz, progressionToJazz, display7th, neutralizeNumeral } from './jazz';
import { DEGREE_KEYS, numeralAt, tableIndexOf, tonicChord, type Tonality } from './tonality';
import { choices, tonalitiesWith, type KeySelection } from './keySelection';

export { DEGREE_KEYS };

export type GenerationMethod = 'random' | 'weighted';

export interface Settings {
  /** Which readings of which keys the drill deals from — majors, minors, or
      both of a spoke. A key is always named by its table's own major (C), and
      the reading decides what the chords are called. */
  selectedKeys: KeySelection;
  selectedModes: number[];
  use7thChords: boolean;
  generationMethod: GenerationMethod;
  majorWeights: number[];
  degreeToggles: Record<string, boolean>;
  autoAdvance: boolean;
  hideQuality: boolean;
  playback: boolean; // sound the answer once you've answered
}

export interface Seed {
  key: string;
  /** Which reading of that key: C major, or the same chords as A minor. */
  tonality: Tonality;
  mode: number;
  degreeIndex: number;
  basePattern?: string[];
  keyTo?: string;
}

export interface PromptObj {
  text: string; // template with {key} / {chordType} placeholders
  keys: string[]; // fills {key} occurrences in order
  chordType?: 'triad' | 'tetrad'; // fills {chordType} (hideQuality only)
  content: string; // the chord(s)/numeral(s), space-separated, jazz form
}

export interface Question {
  prompt: PromptObj;
  answer: string; // canonical answer, jazz form (§12)
  key: string; // the key table's own name, always the major
  tonality: Tonality;
  mode: number;
  reminder: string;
  seed: Seed;
}

const formOf = (key: string, use7thChords: boolean) =>
  use7thChords ? chordData[key].sevenths : chordData[key].triads;

// §10 — verbatim engine. Logic must not change.
export const pickSeed = (settings: Settings): Seed | null => {
  const { selectedKeys, selectedModes, majorWeights, degreeToggles, generationMethod } = settings;
  const pool = choices(selectedKeys);
  if (pool.length === 0 || selectedModes.length === 0) return null;

  const availableDegreeIndexes = Object.keys(degreeToggles)
    .map((deg, i) => (degreeToggles[deg] ? i : -1))
    .filter((i) => i !== -1);
  if (availableDegreeIndexes.length === 0) return null;

  // Mode 3 transposes a progression, which can't change its reading on the
  // way: it needs two keys in the *same* tonality, or it's dropped so we
  // don't loop picking a target.
  const canTranspose = tonalitiesWith(selectedKeys, 2);
  const usableModes = selectedModes.filter((m) => m !== 3 || canTranspose.length > 0);
  if (usableModes.length === 0) return null;

  const mode = usableModes[Math.floor(Math.random() * usableModes.length)];
  // Transpose picks among the readings that have somewhere to go.
  const from =
    mode === 3 ? pool.filter((c) => canTranspose.includes(c.tonality)) : pool;
  const { key, tonality } = from[Math.floor(Math.random() * from.length)];

  let selectionPool: number[] = [];
  if (generationMethod === 'random') {
    selectionPool = availableDegreeIndexes;
  } else {
    availableDegreeIndexes.forEach((index) => {
      for (let i = 0; i < majorWeights[index]; i++) selectionPool.push(index);
    });
  }
  if (selectionPool.length === 0) return null;

  const seed: Seed = {
    key,
    tonality,
    mode,
    degreeIndex: selectionPool[Math.floor(Math.random() * selectionPool.length)],
  };
  if (mode === 2 || mode === 3) {
    const basePatterns = COMMON_PATTERNS[tonality];
    seed.basePattern = basePatterns[Math.floor(Math.random() * basePatterns.length)];
  }
  if (mode === 3) {
    const otherKeys = selectedKeys[tonality].filter((k) => k !== key);
    seed.keyTo = otherKeys[Math.floor(Math.random() * otherKeys.length)];
  }
  return seed;
};

// Identifies the question a player actually sees (so we can avoid repeats).
export const questionSig = (q: Question): string =>
  `${q.mode}|${q.prompt.keys.join(',')}|${q.prompt.content}`;

// Roll a seed whose derived question differs from `avoidSig` (the previous
// one). Falls back to whatever it has if it can't differ (e.g. only one
// possible question), so it never loops forever.
export const pickFreshSeed = (settings: Settings, avoidSig?: string): Seed | null => {
  let seed = pickSeed(settings);
  if (!seed || !avoidSig) return seed;
  for (let i = 0; i < 25; i++) {
    if (questionSig(buildQuestionFromSeed(seed, settings)) !== avoidSig) return seed;
    const next = pickSeed(settings);
    if (!next) return seed;
    seed = next;
  }
  return seed;
};

export const isSeedValid = (seed: Seed | null, settings: Settings | null): boolean => {
  if (!seed || !settings) return false;
  const selected = settings.selectedKeys[seed.tonality];
  if (!selected.includes(seed.key)) return false;
  if (!settings.selectedModes.includes(seed.mode)) return false;
  // A transpose target has to still be selected, and in the same reading.
  if (seed.mode === 3 && (!seed.keyTo || !selected.includes(seed.keyTo))) return false;
  if (seed.mode === 1 || seed.mode === 4) {
    const degree = Object.keys(settings.degreeToggles)[seed.degreeIndex];
    if (!settings.degreeToggles[degree]) return false;
  }
  return true;
};

// §14 — hint / reminder string for the current mode + 7-chord setting. A
// minor question is answered in its own numerals, so it gets its own examples.
const getReminder = (mode: number, use7thChords: boolean, tonality: Tonality): string => {
  if (mode === 4) {
    if (use7thChords) {
      return tonality === 'minor'
        ? 'Examples: im7 (or i-7) • IIImaj7 (or III△7) • ivm7 • VII7 • iiø7 (or iim7b5).'
        : 'Examples: Imaj7 (or I△7) • iim7 (or ii-7 or iimin7) • V7 • viiø7 (or viim7b5 or vii-7b5 or vii7b5).';
    }
    return tonality === 'minor'
      ? 'Roman numeral with quality, counted from the minor. Examples: i • III • iv • VI • ii°.'
      : 'Roman numeral with quality. Examples: I • ii • IV • vi • vii°. Case matters.';
  }
  return use7thChords
    ? '7-chord mode. Forms: Cmaj7 (or C△7) • Am7 (or A-7) • Bm7b5 (or B-7b5 or Bø7).'
    : 'Triad mode. Forms: C • Am (or A-) • Bdim (or B°).';
};

// Display a single numeral as the question content (modes 1 & 2).
const numeralContent = (numeral: string, settings: Settings): string => {
  if (settings.hideQuality) return neutralizeNumeral(numeral);
  return progressionToJazz(display7th(numeral, settings.use7thChords));
};

// §10 — derive the visible question from a seed + settings.
export const buildQuestionFromSeed = (seed: Seed, settings: Settings): Question => {
  const { use7thChords, hideQuality } = settings;
  const tonality = seed.tonality;
  const chordType: 'triad' | 'tetrad' = use7thChords ? 'tetrad' : 'triad';
  const reminder = getReminder(seed.mode, use7thChords, tonality);
  // The key is named as you'd call it on a gig — C, or Am — while seed.key
  // stays the table's own name, which is what the chords are read from.
  const keyName = tonicChord(tonality, seed.key);
  // A pattern numeral is in the question's own reading: 'iv' in a minor key
  // names the table's ii, which is the same chord either way.
  const chordFor = (form: { chords: string[] }, n: string) =>
    form.chords[tableIndexOf(tonality, n)];

  if (seed.mode === 1) {
    const form = formOf(seed.key, use7thChords);
    const numeral = numeralAt(tonality, seed.degreeIndex);
    const prompt: PromptObj = {
      text: hideQuality
        ? 'In {key}, what is the {chordType} chord for:'
        : 'In {key}, what is the chord for:',
      keys: [keyName],
      content: numeralContent(numeral, settings),
    };
    if (hideQuality) prompt.chordType = chordType;
    return {
      prompt,
      answer: progressionToJazz(form.chords[seed.degreeIndex]),
      key: seed.key,
      tonality,
      mode: seed.mode,
      reminder,
      seed,
    };
  }

  if (seed.mode === 4) {
    const form = formOf(seed.key, use7thChords);
    const chord = form.chords[seed.degreeIndex];
    const numeral = numeralAt(tonality, seed.degreeIndex);
    // hideQuality does NOT apply to mode 4 (its prompt is a chord, not a numeral).
    const prompt: PromptObj = {
      text: 'In {key}, what is the numeral for:',
      keys: [keyName],
      content: chordToJazz(chord),
    };
    return {
      prompt,
      answer: progressionToJazz(display7th(numeral, use7thChords)),
      key: seed.key,
      tonality,
      mode: seed.mode,
      reminder,
      seed,
    };
  }

  if (seed.mode === 2) {
    const pattern = seed.basePattern ?? [];
    const form = formOf(seed.key, use7thChords);
    const content = pattern.map((n) => numeralContent(n, settings)).join(' ');
    const answer = progressionToJazz(pattern.map((n) => chordFor(form, n)).join(' '));
    const prompt: PromptObj = {
      text: hideQuality
        ? 'In {key}, what are the {chordType} chords for:'
        : 'In {key}, what are the chords for:',
      keys: [keyName],
      content,
    };
    if (hideQuality) prompt.chordType = chordType;
    return { prompt, answer, key: seed.key, tonality, mode: seed.mode, reminder, seed };
  }

  // mode === 3 — Transpose. hideQuality does not apply (content is chords).
  const pattern = seed.basePattern ?? [];
  const keyTo = seed.keyTo as string;
  const sourceForm = formOf(seed.key, use7thChords);
  const targetForm = formOf(keyTo, use7thChords);
  const content = progressionToJazz(pattern.map((n) => chordFor(sourceForm, n)).join(' '));
  const answer = progressionToJazz(pattern.map((n) => chordFor(targetForm, n)).join(' '));
  return {
    prompt: {
      text: 'Transpose from {key} to {key}:',
      keys: [keyName, tonicChord(tonality, keyTo)],
      content,
    },
    answer,
    key: seed.key,
    tonality,
    mode: seed.mode,
    reminder,
    seed,
  };
};
