import CompactBox from '../compact-box/CompactBox.tsx';
import {BoxName} from '../compact-box/openBoxSlice.ts';
import EnvelopeBox from '../envelope-box/EnvelopeBox.tsx';
import {selectEnvelopeSummary} from '../envelope-box/selectors.ts';
import OscillatorBox from '../oscillator-box/OscillatorBox.tsx';
import {selectOscillatorSummary} from '../oscillator-box/selectors.ts';
import WaveformPlot from '../oscillator-box/waveform-plot/WaveformPlot.tsx';
import PitchBox from '../pitch-box/PitchBox.tsx';
import {selectPitchSummary} from '../pitch-box/selectors.ts';
import ToolTarget from '../toolbox/tool-target/ToolTarget.tsx';
import {Tool} from '../toolbox/tool.ts';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch, RootState} from '../store/store.ts';
import {toolRemoved} from './rowsSlice.ts';
import {selectRow} from './selectors.ts';
import {type Row, hasTool} from './settings.ts';
import type {RowId} from './row-id.ts';
import './RowBoxes.css';

type RowBoxesProps = {
  rowId: RowId;
};

function rowHasTool(row: Row | undefined, tool: Tool): boolean {
  return row !== undefined && hasTool(row, tool);
}

function RowBoxes(props: RowBoxesProps) {
  const hasPitch: boolean = useAppSelector((state: RootState) =>
    rowHasTool(selectRow(state, props.rowId), Tool.Pitch),
  );
  const hasEnvelope: boolean = useAppSelector((state: RootState) =>
    rowHasTool(selectRow(state, props.rowId), Tool.Envelope),
  );
  const dispatch: AppDispatch = useAppDispatch();

  function removePitch(): void {
    dispatch(toolRemoved({rowId: props.rowId, tool: Tool.Pitch}));
  }

  function removeEnvelope(): void {
    dispatch(toolRemoved({rowId: props.rowId, tool: Tool.Envelope}));
  }

  return (
    <div className="compact-boxes">
      <CompactBox
        rowId={props.rowId}
        box={BoxName.Oscillator}
        title="Oscillator"
        selectSummary={selectOscillatorSummary}
        picture={<WaveformPlot rowId={props.rowId} />}
      >
        <OscillatorBox rowId={props.rowId} />
      </CompactBox>
      {hasPitch && (
        <CompactBox
          rowId={props.rowId}
          box={BoxName.Pitch}
          title="Pitch"
          selectSummary={selectPitchSummary}
          onRemove={removePitch}
        >
          <PitchBox rowId={props.rowId} />
        </CompactBox>
      )}
      {hasEnvelope && (
        <CompactBox
          rowId={props.rowId}
          box={BoxName.Envelope}
          title="Envelope"
          selectSummary={selectEnvelopeSummary}
          onRemove={removeEnvelope}
        >
          <EnvelopeBox rowId={props.rowId} />
        </CompactBox>
      )}
      <ToolTarget rowId={props.rowId} />
    </div>
  );
}

export default RowBoxes;
