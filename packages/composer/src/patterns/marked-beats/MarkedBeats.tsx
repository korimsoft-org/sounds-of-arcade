import {haveSameValues} from 'sounds-of-arcade-ui';
import {selectColumnsPerBar} from '../../song/selectors.ts';
import {useAppSelector} from '../../store/hooks.ts';
import type {BlockSpan} from '../block.ts';
import {blockPieceStyle} from '../block-piece-style.ts';
import {selectMarkedBeatsSpan} from '../selectors.ts';
import './MarkedBeats.css';

function MarkedBeats() {
  const span: BlockSpan | undefined = useAppSelector(
    selectMarkedBeatsSpan,
    haveSameValues,
  );
  const columnsPerBar: number = useAppSelector(selectColumnsPerBar);

  return (
    span && (
      <div
        className="marked-beats"
        style={blockPieceStyle({
          startColumn: span.bar * columnsPerBar + span.position,
          columnCount: span.columnCount,
        })}
      />
    )
  );
}

export default MarkedBeats;
