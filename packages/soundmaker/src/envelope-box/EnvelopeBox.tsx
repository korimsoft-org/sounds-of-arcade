import type {ChangeEvent, ReactNode} from 'react';
import {Curve} from 'sounds-of-arcade-synth';
import NumberField from '../number-field/NumberField.tsx';
import Panel from '../panel/Panel.tsx';
import {
  EnvelopeStage,
  SampleRate,
  secondsLimits,
  sustainLimits,
} from './settings.ts';
import {type EnvelopeBoxState, useEnvelopeBox} from './useEnvelopeBox.ts';

const stageNames: Record<EnvelopeStage, string> = {
  [EnvelopeStage.Attack]: 'Attack',
  [EnvelopeStage.Decay]: 'Decay',
  [EnvelopeStage.Release]: 'Release',
};

const fieldStep: number = 0.01;

const sampleRates: SampleRate[] = Object.values(SampleRate);

const sampleRateNames: Record<SampleRate, string> = {
  [SampleRate.Hz11025]: '11 025 Hz',
  [SampleRate.Hz22050]: '22 050 Hz',
  [SampleRate.Hz32000]: '32 000 Hz',
  [SampleRate.Hz44100]: '44 100 Hz',
};

function EnvelopeBox() {
  const {settings, actions}: EnvelopeBoxState = useEnvelopeBox();

  function stageRow(stage: EnvelopeStage): ReactNode {
    return (
      <div className="field-row" role="group" aria-label={stageNames[stage]}>
        <NumberField
          label={`${stageNames[stage]} (s)`}
          limits={secondsLimits}
          step={fieldStep}
          value={settings[stage].seconds}
          onCommit={(seconds: number) =>
            actions.setStageSeconds(stage, seconds)
          }
        />
        <label className="switch">
          <input
            type="checkbox"
            role="switch"
            checked={settings[stage].curve === Curve.Exponential}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              actions.setCurve(
                stage,
                event.target.checked ? Curve.Exponential : Curve.Linear,
              )
            }
          />
          Exponential
        </label>
      </div>
    );
  }

  return (
    <Panel title="Envelope">
      {stageRow(EnvelopeStage.Attack)}
      {stageRow(EnvelopeStage.Decay)}
      <NumberField
        label="Sustain level"
        limits={sustainLimits}
        step={fieldStep}
        value={settings.sustain}
        onCommit={actions.setSustain}
      />
      {stageRow(EnvelopeStage.Release)}
      <NumberField
        label="Gate length (s)"
        limits={secondsLimits}
        step={fieldStep}
        value={settings.gate}
        onCommit={actions.setGate}
      />

      <fieldset className="choices">
        <legend>Sample rate</legend>
        {sampleRates.map((sampleRate: SampleRate) => (
          <label key={sampleRate}>
            <input
              type="radio"
              name="sample-rate"
              value={sampleRate}
              checked={settings.sampleRate === sampleRate}
              onChange={() => actions.pickSampleRate(sampleRate)}
            />
            {sampleRateNames[sampleRate]}
          </label>
        ))}
      </fieldset>
    </Panel>
  );
}

export default EnvelopeBox;
