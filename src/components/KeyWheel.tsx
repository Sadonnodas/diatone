import { ALL_KEYS, ENHARMONIC_KEYS } from '../lib/chordData';
import { TONALITIES, tonicChord, type Tonality } from '../lib/tonality';
import { hasChoice, type KeySelection } from '../lib/keySelection';
import { renderJazz } from './ChordDisplay';

/**
 * The key picker, built like the wheel the app is about: twelve spokes, the
 * major on the inner ring and its relative minor outside it. Picking a spoke
 * twice is deliberate — C major and A minor hold the same seven chords, but
 * they are two different questions, so each ring is its own choice.
 *
 * Radii are a share of the box, not pixels, so the whole thing scales from
 * one CSS variable and still fits a short screen.
 */
const RING_R: Record<Tonality, number> = { major: 27, minor: 44.5 };

export function KeyWheel({
  selection,
  onToggle,
}: {
  selection: KeySelection;
  onToggle: (key: string, tonality: Tonality) => void;
}) {
  const count = selection.major.length + selection.minor.length;
  const spoke = (k: string, i: number, tonality: Tonality) => {
    const angle = (-90 + i * 30) * (Math.PI / 180);
    const r = RING_R[tonality];
    return {
      left: `${50 + r * Math.cos(angle)}%`,
      top: `${50 + r * Math.sin(angle)}%`,
      on: hasChoice(selection, k, tonality),
    };
  };

  return (
    <div className="wheel-wrap">
      <div className="wheel">
        {TONALITIES.map((tonality) =>
          ALL_KEYS.map((k, i) => {
            const { left, top, on } = spoke(k, i, tonality);
            const name = tonicChord(tonality, k);
            return (
              <button
                key={`${tonality}:${k}`}
                className={`kbtn kbtn-${tonality}${on ? ' on' : ''}`}
                style={{ left, top }}
                aria-pressed={on}
                aria-label={name}
                onClick={() => onToggle(k, tonality)}
              >
                {renderJazz(name, `w${tonality}${k}`)}
              </button>
            );
          }),
        )}
        <div className="wheel-center">
          {count} of 24
        </div>
      </div>
      <div className="enh-row">
        <span>Enharmonic:</span>
        {ENHARMONIC_KEYS.map((k) =>
          TONALITIES.map((tonality) => (
            <button
              key={`${tonality}:${k}`}
              className={`tog${hasChoice(selection, k, tonality) ? ' on' : ''}`}
              aria-pressed={hasChoice(selection, k, tonality)}
              onClick={() => onToggle(k, tonality)}
            >
              {renderJazz(tonicChord(tonality, k), `e${tonality}${k}`)}
            </button>
          )),
        )}
      </div>
    </div>
  );
}
