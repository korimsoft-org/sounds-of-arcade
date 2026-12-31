import {haveSameValues} from 'sounds-of-arcade-ui';
import {selectBlocks, selectSongSize} from '../../song/selectors.ts';
import {useAppSelector} from '../../store/hooks.ts';
import type {SongColumn} from '../../track/track.ts';
import {
  type Block,
  type BlockPiece,
  type BlockPlacement,
  type SongSize,
  blockPiece,
  placementOf,
} from '../block.ts';
import type {Pattern} from '../pattern.ts';
import {blockPieceStyle} from '../block-piece-style.ts';
import {selectPickedPattern, selectPointedColumn} from '../selectors.ts';
import './PlacementPreview.css';

function PlacementPreview() {
  const pattern: Pattern | undefined = useAppSelector(selectPickedPattern);
  const pointedColumn: SongColumn | null = useAppSelector(selectPointedColumn);
  const size: SongSize = useAppSelector(selectSongSize, haveSameValues);
  const blocks: Block[] = useAppSelector(selectBlocks);

  if (pattern === undefined || pointedColumn === null) {
    return null;
  }

  const {span, isFitting}: BlockPlacement = placementOf(
    pattern,
    pointedColumn,
    size,
    blocks,
  );
  const piece: BlockPiece | undefined = blockPiece(span, size);
  const className: string = isFitting
    ? 'placement-preview'
    : 'placement-preview is-refused';

  return piece && <div className={className} style={blockPieceStyle(piece)} />;
}

export default PlacementPreview;
