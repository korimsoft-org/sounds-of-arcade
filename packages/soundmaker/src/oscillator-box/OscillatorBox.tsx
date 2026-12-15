import type {ChangeEvent} from 'react';
import {Wave} from 'sounds-of-arcade-synth';
import Panel from '../panel/Panel.tsx';
import './OscillatorBox.css';
import NumberField from '../number-field/NumberField.tsx';
import Slider from '../slider/Slider.tsx';
import {
  FrequencyScale,
  frequencyAtSliderPosition,
  sliderPositionOfFrequency,
} from './frequency-scale.ts';
import WaveformPlot from './waveform-plot/WaveformPlot.tsx';
import {type OscillatorBoxState, useOscillatorBox} from './useOscillatorBox.ts';

const waveNames: Record<Wave, string> = {
  [Wave.Sine]: 'Sine',
  [Wave.Triangle]: 'Triangle',
  [Wave.Sawtooth]: 'Sawtooth',
  [Wave.Square]: 'Square',
};

const waves: Wave[] = Object.values(Wave);

function twoDecimals(value: number): string {
  return value.toFixed(2);
}

function OscillatorBox() {
  const {settings, actions}: OscillatorBoxState = useOscillatorBox();

  return (
    <Panel title="Oscillator" className="oscillator-box">
      <fieldset className="waves">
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
        <Slider
          label="Frequency"
          value={sliderPositionOfFrequency(settings.frequency, settings.range)}
          min={0}
          max={1}
          step={0.001}
          onChange={(position: number) =>
            actions.setFrequency(
              frequencyAtSliderPosition(position, settings.range),
            )
          }
        />
        <NumberField
          label="Frequency (Hz)"
          value={settings.frequency}
          onCommit={actions.setFrequency}
        />
        <div className="bounds">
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
          <label className="switch">
            <input
              type="checkbox"
              role="switch"
              checked={settings.range.scale === FrequencyScale.Logarithmic}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                actions.setScale(
                  event.target.checked
                    ? FrequencyScale.Logarithmic
                    : FrequencyScale.Linear,
                )
              }
            />
            Logarithmic
          </label>
        </div>
      </fieldset>

      <Slider
        label="Amplitude"
        value={settings.amplitude}
        min={0}
        max={1}
        step={0.01}
        readout={twoDecimals(settings.amplitude)}
        onChange={actions.setAmplitude}
      />
      <Slider
        label="Phase"
        value={settings.phase}
        min={0}
        max={1}
        step={0.01}
        readout={`${twoDecimals(settings.phase)} cycle`}
        onChange={actions.setPhase}
      />
      {settings.wave === Wave.Square && (
        <Slider
          label="Duty"
          value={settings.duty}
          min={0}
          max={1}
          step={0.005}
          readout={settings.duty.toFixed(3)}
          onChange={actions.setDuty}
        />
      )}
      <WaveformPlot />
    </Panel>
  );
}

export default OscillatorBox;
