import type {ReactNode} from 'react';
import {bendLimits} from 'sounds-of-arcade-synth';
import {NumberField, Panel} from 'sounds-of-arcade-ui';
import type {RowId} from '../row/row-id.ts';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch, AppState} from '../store/store.ts';
import {stageBendSet, stageSecondsSet, sustainSet} from './envelopeSlice.ts';
import {selectEnvelopeSettings} from './selectors.ts';
import {
  type EnvelopeSettings,
  EnvelopeStage,
  secondsLimits,
  sustainLimits,
} from './settings.ts';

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
  const settings: EnvelopeSettings | null | undefined = useAppSelector(
    (state: AppState) => selectEnvelopeSettings(state, props.rowId),
  );
  const dispatch: AppDispatch = useAppDispatch();

  function setStageSeconds(stage: EnvelopeStage, seconds: number): void {
    dispatch(stageSecondsSet({rowId: props.rowId, stage, seconds}));
  }

  function setStageBend(stage: EnvelopeStage, bend: number): void {
    dispatch(stageBendSet({rowId: props.rowId, stage, bend}));
  }

  function setSustain(level: number): void {
    dispatch(sustainSet({rowId: props.rowId, value: level}));
  }

  if (settings === undefined || settings === null) {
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
        onCommit={(seconds: number) => setStageSeconds(stage, seconds)}
      />
      <NumberField
        label={`${stageNames[stage]} bend`}
        limits={bendLimits}
        step={bendStep}
        value={settings[stage].bend}
        onCommit={(bend: number) => setStageBend(stage, bend)}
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
        onCommit={setSustain}
      />
      {stageRow(EnvelopeStage.Release)}
    </Panel>
  );
}

export default EnvelopeBox;
