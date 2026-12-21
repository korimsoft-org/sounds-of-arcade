import CompactBox from '../compact-box/CompactBox.tsx';
import {BoxName} from '../compact-box/openBoxSlice.ts';
import EnvelopeBox from '../envelope-box/EnvelopeBox.tsx';
import {selectEnvelopeSummary} from '../envelope-box/selectors.ts';
import OscillatorBox from '../oscillator-box/OscillatorBox.tsx';
import {selectOscillatorSummary} from '../oscillator-box/selectors.ts';
import WaveformPlot from '../oscillator-box/waveform-plot/WaveformPlot.tsx';
import PitchBox from '../pitch-box/PitchBox.tsx';
import {selectPitchSummary} from '../pitch-box/selectors.ts';
import type {RowId} from './row-id.ts';
import './RowBoxes.css';

type RowBoxesProps = {
  rowId: RowId;
};

function RowBoxes(props: RowBoxesProps) {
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
      <CompactBox
        rowId={props.rowId}
        box={BoxName.Pitch}
        title="Pitch"
        selectSummary={selectPitchSummary}
      >
        <PitchBox rowId={props.rowId} />
      </CompactBox>
      <CompactBox
        rowId={props.rowId}
        box={BoxName.Envelope}
        title="Envelope"
        selectSummary={selectEnvelopeSummary}
      >
        <EnvelopeBox rowId={props.rowId} />
      </CompactBox>
    </div>
  );
}

export default RowBoxes;
