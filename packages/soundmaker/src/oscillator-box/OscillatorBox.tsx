import {Wave} from 'sounds-of-arcade-synth';
import type {RowId} from '../row/row-id.ts';
import Panel from '../panel/Panel.tsx';
import NumberField from '../number-field/NumberField.tsx';
import {CommitTiming} from '../number-field/commit-timing.ts';
import {
  audibleLimits,
  lengthLimits,
  seedLimits,
  unitLimits,
} from './settings.ts';
import {waveNames} from './wave-names.ts';
import WaveformPlot from './waveform-plot/WaveformPlot.tsx';
import {type OscillatorBoxState, useOscillatorBox} from './useOscillatorBox.ts';

const waves: Wave[] = Object.values(Wave);

const frequencyStep: number = 1;

const unitStep: number = 0.01;

const dutyStep: number = 0.005;

const seedStep: number = 1;

const lengthStep: number = 0.01;

type OscillatorBoxProps = {
  rowId: RowId;
};

function OscillatorBox(props: OscillatorBoxProps) {
  const {settings, actions}: OscillatorBoxState = useOscillatorBox(props.rowId);
  if (settings === undefined) {
    return null;
  }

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
          limits={settings.range}
          step={frequencyStep}
          value={settings.frequency}
          onCommit={actions.setFrequency}
        />
        <div className="field-row">
          <NumberField
            label="Lower bound (Hz)"
            limits={{lower: audibleLimits.lower, upper: settings.range.upper}}
            step={frequencyStep}
            value={settings.range.lower}
            onCommit={actions.setLowerBound}
          />
          {/* Typed digit by digit, 300 passes 30, which would already pull the frequency down to 30 Hz. */}
          <NumberField
            label="Upper bound (Hz)"
            commitTiming={CommitTiming.AfterEditing}
            limits={{lower: settings.range.lower, upper: audibleLimits.upper}}
            step={frequencyStep}
            value={settings.range.upper}
            onCommit={actions.setUpperBound}
          />
        </div>
      </fieldset>

      <div className="field-row">
        <NumberField
          label="Amplitude"
          limits={unitLimits}
          step={unitStep}
          value={settings.amplitude}
          onCommit={actions.setAmplitude}
        />
        <NumberField
          label="Phase (cycles)"
          disabled={settings.wave === Wave.Noise}
          limits={unitLimits}
          step={unitStep}
          value={settings.phase}
          onCommit={actions.setPhase}
        />
        <NumberField
          label="Duty"
          disabled={settings.wave !== Wave.Square}
          limits={unitLimits}
          step={dutyStep}
          value={settings.duty}
          onCommit={actions.setDuty}
        />
        <NumberField
          label="Seed"
          disabled={settings.wave !== Wave.Noise}
          limits={seedLimits}
          step={seedStep}
          value={settings.seed}
          onCommit={actions.setSeed}
        />
      </div>
      <NumberField
        label="Length (s)"
        limits={lengthLimits}
        step={lengthStep}
        value={settings.length}
        onCommit={actions.setLength}
      />
      <WaveformPlot rowId={props.rowId} />
    </Panel>
  );
}

export default OscillatorBox;
