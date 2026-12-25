import CompactBox from '../compact-box/CompactBox.tsx';
import {BoxName} from '../compact-box/openBoxSlice.ts';
import OscillatorBox from '../oscillator-box/OscillatorBox.tsx';
import {selectOscillatorSummary} from '../oscillator-box/selectors.ts';
import WaveformPlot from '../oscillator-box/waveform-plot/WaveformPlot.tsx';
import ToolTarget from '../toolbox/tool-target/ToolTarget.tsx';
import {Tool} from '../toolbox/tool.ts';
import OptionalBox from './optional-box/OptionalBox.tsx';
import type {RowId} from './row-id.ts';
import './RowBoxes.css';

type RowBoxesProps = {
  rowId: RowId;
};

function RowBoxes(props: RowBoxesProps) {
  return (
    <div className="compact-boxes-row">
      <CompactBox
        rowId={props.rowId}
        box={BoxName.Oscillator}
        title="Oscillator"
        selectSummary={selectOscillatorSummary}
        picture={<WaveformPlot rowId={props.rowId} />}
      >
        <OscillatorBox rowId={props.rowId} />
      </CompactBox>
      {Object.values(Tool).map((tool: Tool) => (
        <OptionalBox key={tool} rowId={props.rowId} tool={tool} />
      ))}
      <ToolTarget rowId={props.rowId} />
    </div>
  );
}

export default RowBoxes;
