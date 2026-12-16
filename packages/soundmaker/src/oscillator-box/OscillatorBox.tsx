import {Wave} from 'sounds-of-arcade-synth';
import Panel from '../panel/Panel.tsx';
import NumberField from '../number-field/NumberField.tsx';
import WaveformPlot from './waveform-plot/WaveformPlot.tsx';
import {type OscillatorBoxState, useOscillatorBox} from './useOscillatorBox.ts';

const waveNames: Record<Wave, string> = {
  [Wave.Sine]: 'Sine',
  [Wave.Triangle]: 'Triangle',
  [Wave.Sawtooth]: 'Sawtooth',
  [Wave.Square]: 'Square',
};

const waves: Wave[] = Object.values(Wave);

function OscillatorBox() {
  const {settings, actions}: OscillatorBoxState = useOscillatorBox();

  return (
    <Panel title="Oscillator">
      <fieldset className="choices">
        <legend>Wave</legend>
        {waves.map((wave: Wave) => (
          <label key={wave}>
            <input
              type="radio"
              name="wave"
              value={wave}
              checked={settings.wave === wave}
              onChange={() => actions.pickWave(wave)}
            />
            {waveNames[wave]}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Frequency</legend>
        <NumberField
          label="Frequency (Hz)"
          value={settings.frequency}
          onCommit={actions.setFrequency}
        />
        <div className="field-row">
          <NumberField
            label="Lower bound (Hz)"
            value={settings.range.lower}
            onCommit={actions.setLowerBound}
          />
          <NumberField
            label="Upper bound (Hz)"
            value={settings.range.upper}
            onCommit={actions.setUpperBound}
          />
        </div>
      </fieldset>

      <div className="field-row">
        <NumberField
          label="Amplitude"
          value={settings.amplitude}
          onCommit={actions.setAmplitude}
        />
        <NumberField
          label="Phase (cycles)"
          value={settings.phase}
          onCommit={actions.setPhase}
        />
        {settings.wave === Wave.Square && (
          <NumberField
            label="Duty"
            value={settings.duty}
            onCommit={actions.setDuty}
          />
        )}
      </div>
      <WaveformPlot />
    </Panel>
  );
}

export default OscillatorBox;
