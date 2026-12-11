import type { Settings } from '../lib/engine';
import { DEGREE_KEYS, numeralAt } from '../lib/tonality';
import { display7th } from '../lib/jazz';
import { toggleChoice } from '../lib/keySelection';
import { MODES, transposeStranded } from '../lib/modes';
import { KeyWheel } from './KeyWheel';
import { ThemeSettingRow } from './ThemeSwitch';
import { InstrumentRow } from './InstrumentRow';

function Switch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return <button className={`switch${on ? ' on' : ''}`} onClick={onClick} aria-pressed={on} />;
}

export function SettingsSheet({
  settings,
  onChange,
  onClose,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  onClose: () => void;
}) {
  const update = (partial: Partial<Settings>) => onChange({ ...settings, ...partial });

  const toggleKey: Parameters<typeof KeyWheel>[0]['onToggle'] = (k, tonality) =>
    update({ selectedKeys: toggleChoice(settings.selectedKeys, k, tonality) });

  const toggleMode = (m: number) => {
    const has = settings.selectedModes.includes(m);
    update({
      selectedModes: has
        ? settings.selectedModes.filter((x) => x !== m)
        : [...settings.selectedModes, m].sort((a, b) => a - b),
    });
  };

  const toggleDegree = (deg: string) => {
    update({ degreeToggles: { ...settings.degreeToggles, [deg]: !settings.degreeToggles[deg] } });
  };

  const setWeight = (i: number, v: number) => {
    const majorWeights = [...settings.majorWeights];
    majorWeights[i] = v;
    update({ majorWeights });
  };

  // §9 — a degree is a chord of the key table, so the toggles are the same
  // seven whichever reading is being drilled; with minors selected each one
  // carries both of its names. 7-chord mode relabels them all.
  const bothNames = settings.selectedKeys.minor.length > 0;
  const degLabel = (i: number) => {
    const major = display7th(numeralAt('major', i), settings.use7thChords);
    if (!bothNames) return major;
    return `${major} · ${display7th(numeralAt('minor', i), settings.use7thChords)}`;
  };
  const degLabels = DEGREE_KEYS.map((_, i) => degLabel(i));

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-label="Settings">
        <div className="grab" />
        <div className="sheet-head">
          <div className="sheet-title">Settings</div>
          <button className="done-btn" onClick={onClose}>
            Done
          </button>
        </div>

        <div className="sheet-body">
          {/* Keys — circle of fifths */}
          <div>
            <div className="group-label">Keys — circle of fifths</div>
            <KeyWheel selection={settings.selectedKeys} onToggle={toggleKey} />
          </div>

          {/* Modes */}
          <div>
            <div className="group-label">Modes</div>
            <div className="chiprow">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  className={`tog${settings.selectedModes.includes(m.id) ? ' on' : ''}`}
                  onClick={() => toggleMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {transposeStranded(settings.selectedModes, settings.selectedKeys) && (
              <div className="desc" style={{ marginTop: 8 }}>
                Transpose needs at least 2 keys — it's skipped until you add another.
              </div>
            )}
          </div>

          {/* Chord type + hide quality */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="setting-row">
              <div>
                <div className="label">7th chords</div>
                <div className="desc">Tetrads (Cmaj7, Am7…) instead of triads.</div>
              </div>
              <Switch
                on={settings.use7thChords}
                onClick={() => update({ use7thChords: !settings.use7thChords })}
              />
            </div>
            <div className="setting-row">
              <div>
                <div className="label">Hide quality</div>
                <div className="desc">Show bare degrees (I, II…); prompt asks triad/tetrad.</div>
              </div>
              <Switch
                on={settings.hideQuality}
                onClick={() => update({ hideQuality: !settings.hideQuality })}
              />
            </div>
            <ThemeSettingRow />
            <div className="setting-row">
              <div>
                <div className="label">Hear the answer</div>
                <div className="desc">
                  Play the chord once you've answered, under the key's home chord.
                </div>
              </div>
              <Switch
                on={settings.playback}
                onClick={() => update({ playback: !settings.playback })}
              />
            </div>
            {settings.playback && <InstrumentRow />}
            <div className="setting-row">
              <div>
                <div className="label">Auto-advance</div>
                <div className="desc">
                  Move on shortly after a correct answer
                  {settings.playback ? ', once the chord has finished' : ''}.
                </div>
              </div>
              <Switch
                on={settings.autoAdvance}
                onClick={() => update({ autoAdvance: !settings.autoAdvance })}
              />
            </div>
          </div>

          {/* Generation method */}
          <div>
            <div className="group-label">Degree selection</div>
            <div className="seg">
              <button
                className={settings.generationMethod === 'weighted' ? 'on' : ''}
                onClick={() => update({ generationMethod: 'weighted' })}
              >
                Weighted
              </button>
              <button
                className={settings.generationMethod === 'random' ? 'on' : ''}
                onClick={() => update({ generationMethod: 'random' })}
              >
                Equal
              </button>
            </div>
          </div>

          {/* Degree toggles */}
          <div>
            <div className="group-label">Scale degrees</div>
            <div className="chiprow">
              {DEGREE_KEYS.map((deg, i) => (
                <button
                  key={deg}
                  className={`tog${settings.degreeToggles[deg] ? ' on' : ''}`}
                  onClick={() => toggleDegree(deg)}
                >
                  {degLabels[i]}
                </button>
              ))}
            </div>
          </div>

          {/* Weights (weighted mode only) */}
          {settings.generationMethod === 'weighted' && (
            <div>
              <div className="group-label">Frequency weights (0–10)</div>
              {DEGREE_KEYS.map((deg, i) => (
                <div className="slider-row" key={deg}>
                  <span className="deg">{degLabels[i]}</span>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={settings.majorWeights[i]}
                    disabled={!settings.degreeToggles[deg]}
                    onChange={(e) => setWeight(i, Number(e.target.value))}
                  />
                  <span className="val">{settings.majorWeights[i]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
