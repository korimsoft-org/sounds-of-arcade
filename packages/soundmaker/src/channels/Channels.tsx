import type {CSSProperties} from 'react';
import MixerBox from '../mixer/mixer-box/MixerBox.tsx';
import AddRowButton from '../row/add-row-button/AddRowButton.tsx';
import RowBoxes from '../row/RowBoxes.tsx';
import type {RowId} from '../row/row-id.ts';
import {selectRowIds} from '../row/selectors.ts';
import Toolbox from '../toolbox/Toolbox.tsx';
import {useAppSelector} from '../store/hooks.ts';
import './Channels.css';

function Channels() {
  const rowIds: RowId[] = useAppSelector(selectRowIds);
  // The grid needs one track for each row, between the mixer's title and its master level.
  const rowTracks: CSSProperties = {
    '--row-count': rowIds.length,
  } as CSSProperties;

  return (
    <div className="channels" style={rowTracks}>
      <Toolbox />
      <div className="rows">
        {rowIds.map((rowId: RowId) => (
          <RowBoxes key={rowId} rowId={rowId} />
        ))}
        <AddRowButton />
      </div>
      <MixerBox />
    </div>
  );
}

export default Channels;
