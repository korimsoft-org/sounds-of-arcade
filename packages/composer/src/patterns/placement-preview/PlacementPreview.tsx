import {selectBarCount, selectColumnsPerBar} from '../../song/selectors.ts';
import {useAppSelector} from '../../store/hooks.ts';
import type {SongColumn} from '../../track/track.ts';
import {
  type BlockPiece,
  type BlockSpan,
  type SongSize,
  blockPieces,
  blockSpan,
  fitsInSong,
  snappedBlock,
} from '../block.ts';
import type {Pattern} from '../pattern.ts';
import {pieceStyle} from '../piece-style.ts';
import {selectPickedPattern, selectPointedColumn} from '../selectors.ts';
import './PlacementPreview.css';

function PlacementPreview() {
  const pattern: Pattern | undefined = useAppSelector(selectPickedPattern);
  const pointedColumn: SongColumn | null = useAppSelector(selectPointedColumn);
  const size: SongSize = {
    columnsPerBar: useAppSelector(selectColumnsPerBar),
    barCount: useAppSelector(selectBarCount),
  };

  if (pattern === undefined || pointedColumn === null) {
    return null;
  }

  const span: BlockSpan = blockSpan(
    snappedBlock(pattern, pointedColumn),
    pattern,
  );
  const className: string = fitsInSong(span, size)
    ? 'placement-preview'
    : 'placement-preview is-refused';

  return blockPieces(span, size).map((piece: BlockPiece) => (
    <div
      key={piece.startColumn}
      className={className}
      style={pieceStyle(piece)}
    />
  ));
}

export default PlacementPreview;
