import {Wave} from 'sounds-of-arcade-synth';
import type {RowId} from '../row/row-id.ts';
import {
  CommitTiming,
  NumberField,
  Panel,
  RadioChoice,
} from 'sounds-of-arcade-ui';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch, AppState} from '../store/store.ts';
import {
  amplitudeSet,
  dutySet,
  frequencySet,
  lengthSet,
  lowerBoundSet,
  phaseSet,
  seedSet,
  upperBoundSet,
  wavePicked,
} from './oscillatorSlice.ts';
import {selectOscillatorSettings} from './selectors.ts';
import {
  type OscillatorSettings,
  audibleLimits,
  lengthLimits,
  seedLimits,
  unitLimits,
} from './settings.ts';
import {waveNames} from './wave-names.ts';
import WaveformPlot from './waveform-plot/WaveformPlot.tsx';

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
  const settings: OscillatorSettings | undefined = useAppSelector(
    (state: AppState) => selectOscillatorSettings(state, props.rowId),
  );
  const dispatch: AppDispatch = useAppDispatch();

  function pickWave(wave: Wave): void {
    dispatch(wavePicked({rowId: props.rowId, value: wave}));
  }

  function setFrequency(hertz: number): void {
    dispatch(frequencySet({rowId: props.rowId, value: hertz}));
  }

  function setLowerBound(hertz: number): void {
    dispatch(lowerBoundSet({rowId: props.rowId, value: hertz}));
  }

  function setUpperBound(hertz: number): void {
    dispatch(upperBoundSet({rowId: props.rowId, value: hertz}));
  }

  function setAmplitude(amplitude: number): void {
    dispatch(amplitudeSet({rowId: props.rowId, value: amplitude}));
  }

  function setPhase(phase: number): void {
    dispatch(phaseSet({rowId: props.rowId, value: phase}));
  }

  function setDuty(duty: number): void {
    dispatch(dutySet({rowId: props.rowId, value: duty}));
  }

  function setSeed(seed: number): void {
    dispatch(seedSet({rowId: props.rowId, value: seed}));
  }

  function setLength(seconds: number): void {
    dispatch(lengthSet({rowId: props.rowId, value: seconds}));
  }

  if (settings === undefined) {
    return null;
  }

  return (
    <Panel title="Oscillator">
      <RadioChoice
        legend="Wave"
        name="wave"
        options={waves}
        optionNames={waveNames}
        picked={settings.wave}
        onPick={pickWave}
      />

      <fieldset>
        <legend>Frequency</legend>
        <NumberField
          label="Frequency (Hz)"
          limits={settings.range}
          step={frequencyStep}
          value={settings.frequency}
          onCommit={setFrequency}
        />
        <div className="field-row">
          <NumberField
            label="Lower bound (Hz)"
            limits={{lower: audibleLimits.lower, upper: settings.range.upper}}
            step={frequencyStep}
            value={settings.range.lower}
            onCommit={setLowerBound}
          />
          {/* Typed digit by digit, 300 passes 30, which would already pull the frequency down to 30 Hz. */}
          <NumberField
            label="Upper bound (Hz)"
            commitTiming={CommitTiming.AfterEditing}
            limits={{lower: settings.range.lower, upper: audibleLimits.upper}}
            step={frequencyStep}
            value={settings.range.upper}
            onCommit={setUpperBound}
          />
        </div>
      </fieldset>

      <div className="field-row">
        <NumberField
          label="Amplitude"
          limits={unitLimits}
          step={unitStep}
          value={settings.amplitude}
          onCommit={setAmplitude}
        />
        <NumberField
          label="Phase (cycles)"
          disabled={settings.wave === Wave.Noise}
          limits={unitLimits}
          step={unitStep}
          value={settings.phase}
          onCommit={setPhase}
        />
        <NumberField
          label="Duty"
          disabled={settings.wave !== Wave.Square}
          limits={unitLimits}
          step={dutyStep}
          value={settings.duty}
          onCommit={setDuty}
        />
        <NumberField
          label="Seed"
          disabled={settings.wave !== Wave.Noise}
          limits={seedLimits}
          step={seedStep}
          value={settings.seed}
          onCommit={setSeed}
        />
      </div>
      <NumberField
        label="Length (s)"
        limits={lengthLimits}
        step={lengthStep}
        value={settings.length}
        onCommit={setLength}
      />
      <WaveformPlot rowId={props.rowId} />
    </Panel>
  );
}

export default OscillatorBox;
