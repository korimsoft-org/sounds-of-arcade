import type {ReactNode} from 'react';
import {bendLimits} from 'sounds-of-arcade-synth';
import NumberField from '../number-field/NumberField.tsx';
import type {RowId} from '../row/row-id.ts';
import Panel from '../panel/Panel.tsx';
import {EnvelopeStage, secondsLimits, sustainLimits} from './settings.ts';
import {type EnvelopeBoxState, useEnvelopeBox} from './useEnvelopeBox.ts';

const stageNames: Record<EnvelopeStage, string> = {
  [EnvelopeStage.Attack]: 'Attack',
  [EnvelopeStage.Decay]: 'Decay',
  [EnvelopeStage.Release]: 'Release',
};

const fieldStep: number = 0.01;

const bendStep: number = 0.1;

type EnvelopeBoxProps = {
  rowId: RowId;
};

function EnvelopeBox(props: EnvelopeBoxProps) {
  const {settings, actions}: EnvelopeBoxState = useEnvelopeBox(props.rowId);
  if (settings === undefined) {
    return null;
  }

  // An arrow function, as it keeps the narrowing of the settings above: a function declaration would not.
  const stageRow = (stage: EnvelopeStage): ReactNode => (
    <div className="field-row" role="group" aria-label={stageNames[stage]}>
      <NumberField
        label={`${stageNames[stage]} (s)`}
        limits={secondsLimits}
        step={fieldStep}
        value={settings[stage].seconds}
        onCommit={(seconds: number) => actions.setStageSeconds(stage, seconds)}
      />
      <NumberField
        label={`${stageNames[stage]} bend`}
        limits={bendLimits}
        step={bendStep}
        value={settings[stage].bend}
        onCommit={(bend: number) => actions.setStageBend(stage, bend)}
      />
    </div>
  );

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
    </Panel>
  );
}

export default EnvelopeBox;
