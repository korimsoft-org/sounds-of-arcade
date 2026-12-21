import NumberField from '../../number-field/NumberField.tsx';
import Panel from '../../panel/Panel.tsx';
import type {RowId} from '../../row/row-id.ts';
import {selectRowIds} from '../../row/selectors.ts';
import {selectIsClipping} from '../../sound/selectors.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {masterLevelSet} from '../masterLevelSlice.ts';
import MixerLine from '../mixer-line/MixerLine.tsx';
import {selectMasterLevel} from '../selectors.ts';
import {levelLimits} from '../settings.ts';
import './MixerBox.css';

const fieldStep: number = 0.01;

function MixerBox() {
  const rowIds: RowId[] = useAppSelector(selectRowIds);
  const masterLevel: number = useAppSelector(selectMasterLevel);
  const isClipping: boolean = useAppSelector(selectIsClipping);
  const dispatch: AppDispatch = useAppDispatch();

  function setMasterLevel(level: number): void {
    dispatch(masterLevelSet(level));
  }

  return (
    <Panel title="Mixer" className="mixer-box">
      {rowIds.map((rowId: RowId) => (
        <MixerLine key={rowId} rowId={rowId} />
      ))}
      <div className="mixer-master">
        <NumberField
          label="Master level"
          limits={levelLimits}
          step={fieldStep}
          value={masterLevel}
          onCommit={setMasterLevel}
        />
        <p className="clipping-warning" role="status">
          {isClipping && '⚠ The mix clips'}
        </p>
      </div>
    </Panel>
  );
}

export default MixerBox;
