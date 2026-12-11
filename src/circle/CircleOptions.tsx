import { GAP_CHOICES, type CircleSettings, type TonalityChoice } from './circleData';
import { ALL_KEYS, chordData } from '../lib/chordData';
import { KeyWheel } from '../components/KeyWheel';
import { prettyChord } from './CircleWheel';

/** The spoke, named as a minor key: C → Am. Its own table's sixth. */
const relativeMinorOf = (key: string): string =>
  prettyChord(chordData[key]?.triads.chords[5] ?? key);

function Switch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return <button className={`switch${on ? ' on' : ''}`} onClick={onClick} aria-pressed={on} />;
}

/** Can a drill actually be generated from these settings? */
export const circleReady = (s: CircleSettings): boolean => {
  const layoutOk = s.rings.major || s.rings.minor;
  const wedgeOk = s.keys.length > 0;
  if (s.drill === 'wedge' || s.drill === 'progression') return wedgeOk;
  if (s.drill === 'layout') return layoutOk;
  return layoutOk || wedgeOk; // a mix plays whichever it can
};

/**
 * Which drill, and how it's set up. Shared by the setup screen and the
 * settings sheet so the two can't drift apart — the same pattern Numerals uses
 * for its drill list.
 */
export function CircleOptions({
  settings,
  onChange,
}: {
  settings: CircleSettings;
  onChange: (s: CircleSettings) => void;
}) {
  const update = (patch: Partial<CircleSettings>) => onChange({ ...settings, ...patch });
  const drill = settings.drill;
  const showLayout = drill === 'layout' || drill === 'mix';
  const showWedge = drill === 'wedge' || drill === 'mix';
  const usesKeys = drill !== 'layout';

  const toggleKey = (k: string) =>
    update({
      keys: settings.keys.includes(k)
        ? settings.keys.filter((x) => x !== k)
        : [...settings.keys, k],
    });

  return (
    <>
      <div>
        <div className="group-label">Drill</div>
        <div className="seg">
          <button className={drill === 'layout' ? 'on' : ''} onClick={() => update({ drill: 'layout' })}>
            Layout
          </button>
          <button className={drill === 'wedge' ? 'on' : ''} onClick={() => update({ drill: 'wedge' })}>
            Key wedge
          </button>
          <button
            className={drill === 'progression' ? 'on' : ''}
            onClick={() => update({ drill: 'progression' })}
          >
            Progression
          </button>
          <button className={drill === 'mix' ? 'on' : ''} onClick={() => update({ drill: 'mix' })}>
            Mix
          </button>
        </div>
        <div className="desc" style={{ marginTop: 8 }}>
          {drill === 'wedge'
            ? 'One key at a time, turned to the top — fill in the chords that go there.'
            : drill === 'layout'
              ? 'Name the missing segments of the wheel.'
              : drill === 'progression'
                ? 'A progression in numerals: for each one, tap its slot on the wedge and then build the chord that goes there.'
                : 'Layout, key-wedge and progression questions, shuffled together. All the options below apply.'}
        </div>
      </div>

      {showLayout && (
        <>
          <div>
            <div className="group-label">Rings</div>
            <div className="chiprow">
              <button
                className={`tog${settings.rings.major ? ' on' : ''}`}
                onClick={() => update({ rings: { ...settings.rings, major: !settings.rings.major } })}
              >
                Major
              </button>
              <button
                className={`tog${settings.rings.minor ? ' on' : ''}`}
                onClick={() => update({ rings: { ...settings.rings, minor: !settings.rings.minor } })}
              >
                Minor
              </button>
            </div>
            <div className="desc" style={{ marginTop: 8 }}>
              {!settings.rings.major && !settings.rings.minor
                ? 'Turn on at least one ring.'
                : 'Start with majors alone; add the relative minors once the names are automatic.'}
            </div>
          </div>

          <div>
            <div className="group-label">Gaps at once</div>
            <div className="seg">
              {GAP_CHOICES.map((g) => (
                <button
                  key={String(g)}
                  className={settings.gaps === g ? 'on' : ''}
                  onClick={() => update({ gaps: g })}
                >
                  {g === 'all' ? 'All' : g}
                </button>
              ))}
            </div>
            <div className="desc" style={{ marginTop: 8 }}>
              {settings.gaps === 'all'
                ? 'Every segment of the rings above, blank from the start — one question each, until the wheel is full again.'
                : 'How many segments are missing at a time.'}
            </div>
          </div>

          {/* The rest of the wheel is a reference you can read the answer off:
              the ring you aren't filling tells you the spoke, and a vii° tab
              names it outright. Turning this on takes all of it away. */}
          <div className="setting-row">
            <div>
              <div className="label">No reference</div>
              <div className="desc">
                Blanks the rest of the wheel as well — the other ring and the vii° tabs. Only what
                you've named stays on it, so the shape has to come from memory. The wheel never
                turns: C is always at the top.
              </div>
            </div>
            <Switch on={settings.bare} onClick={() => update({ bare: !settings.bare })} />
          </div>
        </>
      )}

      {showWedge && (
        <>
          <div>
            <div className="group-label">Answer with</div>
            <div className="seg">
              <button
                className={settings.place === 'chords' ? 'on' : ''}
                onClick={() => update({ place: 'chords' })}
              >
                Chords
              </button>
              <button
                className={settings.place === 'numerals' ? 'on' : ''}
                onClick={() => update({ place: 'numerals' })}
              >
                Numerals
              </button>
            </div>
            <div className="desc" style={{ marginTop: 8 }}>
              {settings.place === 'chords'
                ? 'Build each slot’s chord — root, accidental, quality — spelled the way the key spells it.'
                : 'The wedge shows the chords; tap a slot and give its numeral.'}
            </div>
          </div>

          {settings.place === 'chords' && (
            <div>
              <div className="group-label">Style</div>
              <div className="seg">
                {(['build', 'pick', 'mix'] as const).map((st) => (
                  <button
                    key={st}
                    className={settings.style === st ? 'on' : ''}
                    onClick={() => update({ style: st })}
                  >
                    {st === 'build' ? 'Build' : st === 'pick' ? 'Pick' : 'Mix'}
                  </button>
                ))}
              </div>
              <div className="desc" style={{ marginTop: 8 }}>
                {settings.style === 'build'
                  ? 'Tap any slot and build its chord on the keypad — pure recall.'
                  : settings.style === 'pick'
                    ? 'Each slot is highlighted in turn; choose its chord from six. The wrong ones are near-misses: wrong quality, wrong spelling, the neighbouring key.'
                    : 'Build and pick questions, shuffled together.'}
              </div>
            </div>
          )}
        </>
      )}

      {usesKeys && (
        <>
          {drill !== 'progression' && (drill !== 'wedge' || settings.place === 'chords') && (
            <div className="setting-row">
              <div>
                <div className="label">Show the numerals</div>
                <div className="desc">
                  Prints each slot’s numeral, so you only need the chords. Off, you need to know
                  where each one sits as well. (Progression questions never print them — finding
                  the slot is the question.)
                </div>
              </div>
              <Switch on={settings.guide} onClick={() => update({ guide: !settings.guide })} />
            </div>
          )}

          {/* The same spokes, counted from a different chord. Nothing about
              the wheel changes — C major and A minor share a window — so this
              only decides which chord is home and what the other six are
              called. */}
          <div>
            <div className="group-label">Tonality</div>
            <div className="seg">
              {(['major', 'minor', 'both'] as TonalityChoice[]).map((t) => (
                <button
                  key={t}
                  className={settings.tonality === t ? 'on' : ''}
                  onClick={() => update({ tonality: t })}
                >
                  {t === 'both' ? 'Both' : t === 'major' ? 'Major' : 'Minor'}
                </button>
              ))}
            </div>
            <div className="desc" style={{ marginTop: 8 }}>
              {settings.tonality === 'major'
                ? 'The spoke’s own key: I ii iii IV V vi vii°.'
                : settings.tonality === 'minor'
                  ? 'The relative minor of each spoke — the same seven chords, counted from the sixth: i ii° III iv v VI VII. The wheel draws the natural minor, so the v is minor.'
                  : 'Both readings, dealt at random. The wedge looks the same; what the slots are called is the question.'}
            </div>
          </div>

          <div>
            <div className="group-label">Keys</div>
            <KeyWheel
              selected={settings.keys}
              onToggle={toggleKey}
              label={settings.tonality === 'minor' ? relativeMinorOf : undefined}
            />
            <div className="chiprow" style={{ marginTop: 10, justifyContent: 'center' }}>
              <button className="tog" onClick={() => update({ keys: [...ALL_KEYS] })}>
                All 12
              </button>
              <button className="tog" onClick={() => update({ keys: [] })}>
                None
              </button>
            </div>
            <div className="desc" style={{ marginTop: 8 }}>
              {settings.keys.length === 0
                ? 'Pick at least one key.'
                : settings.tonality === 'major'
                  ? 'Pick one to grind a single key, or all twelve once the shape transfers.'
                  : 'Pick one to grind a single key, or all twelve once the shape transfers. A spoke is one place on the wheel: picking it takes the major and the relative minor together.'}
            </div>
          </div>
        </>
      )}
    </>
  );
}
