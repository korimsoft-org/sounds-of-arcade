import {selectColumnsPerBar} from '../../song/selectors.ts';
import {useAppSelector} from '../../store/hooks.ts';
import {columnNumber} from '../../track/track.ts';
import type {BlockSpan} from '../block.ts';
import {blockPieceStyle} from '../block-piece-style.ts';
import {selectMarkedColumns} from '../selectors.ts';
import './MarkedBeats.css';

function MarkedBeats() {
  const markedColumns: BlockSpan | undefined =
    useAppSelector(selectMarkedColumns);
  const columnsPerBar: number = useAppSelector(selectColumnsPerBar);

  return (
    markedColumns && (
      <div
        className="marked-beats"
        style={blockPieceStyle({
          startColumn: columnNumber(markedColumns, columnsPerBar),
          columnCount: markedColumns.columnCount,
        })}
      />
    )
  );
}

export default MarkedBeats;
