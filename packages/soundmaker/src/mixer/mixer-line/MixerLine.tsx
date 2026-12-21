import type {ChangeEvent} from 'react';
import NumberField from '../../number-field/NumberField.tsx';
import type {RowId} from '../../row/row-id.ts';
import {
  delaySet,
  levelSet,
  muteSwitched,
  rowRemoved,
} from '../../row/rowsSlice.ts';
import {
  selectCanRemoveRow,
  selectRow,
  selectRowNumber,
} from '../../row/selectors.ts';
import type {Row} from '../../row/settings.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, RootState} from '../../store/store.ts';
import {delayLimits, levelLimits} from '../settings.ts';
import './MixerLine.css';

const fieldStep: number = 0.01;

type MixerLineProps = {
  rowId: RowId;
};

// A row's channel strip in the mixer box, standing level with the row's boxes.
function MixerLine(props: MixerLineProps) {
  const row: Row | undefined = useAppSelector((state: RootState) =>
    selectRow(state, props.rowId),
  );
  const rowNumber: number = useAppSelector((state: RootState) =>
    selectRowNumber(state, props.rowId),
  );
  const canRemoveRow: boolean = useAppSelector(selectCanRemoveRow);
  const dispatch: AppDispatch = useAppDispatch();

  function setLevel(level: number): void {
    dispatch(levelSet({rowId: props.rowId, value: level}));
  }

  function setDelay(seconds: number): void {
    dispatch(delaySet({rowId: props.rowId, value: seconds}));
  }

  function switchMute(event: ChangeEvent<HTMLInputElement>): void {
    dispatch(muteSwitched({rowId: props.rowId, value: event.target.checked}));
  }

  function removeRow(): void {
    dispatch(rowRemoved(props.rowId));
  }

  if (row === undefined) {
    return null;
  }

  return (
    <fieldset className="mixer-line">
      <legend>Row {rowNumber}</legend>
      <NumberField
        label="Level"
        limits={levelLimits}
        step={fieldStep}
        value={row.level}
        onCommit={setLevel}
      />
      <NumberField
        label="Delay (s)"
        limits={delayLimits}
        step={fieldStep}
        value={row.delay}
        onCommit={setDelay}
      />
      <div className="mixer-line-switches">
        <label className="switch">
          <input
            type="checkbox"
            role="switch"
            checked={row.muted}
            onChange={switchMute}
          />
          Mute
        </label>
        {canRemoveRow && (
          <button
            type="button"
            className="glow-button remove-row-button"
            aria-label={`Remove row ${rowNumber}`}
            title={`Remove row ${rowNumber}`}
            onClick={removeRow}
          >
            ×
          </button>
        )}
      </div>
    </fieldset>
  );
}

export default MixerLine;
