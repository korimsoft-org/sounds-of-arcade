import {shallowEqual} from 'react-redux';
import {selectBlockPieces, selectPatternById} from '../../song/selectors.ts';
import {blockPlaced} from '../../song/songSlice.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import type {SongColumn} from '../../track/track.ts';
import type {Block, BlockPiece} from '../block.ts';
import type {Pattern} from '../pattern.ts';
import {pieceStyle} from '../piece-style.ts';
import {blockSelected, columnPointedAt} from '../placementSlice.ts';
import {selectPickedPattern, selectSelectedBlock} from '../selectors.ts';
import '../pattern-tint.css';
import './TrackBlock.css';

type TrackBlockProps = {
  block: Block;
};

function TrackBlock(props: TrackBlockProps) {
  const {block}: TrackBlockProps = props;
  const pattern: Pattern | undefined = useAppSelector((state: AppState) =>
    selectPatternById(state, block.patternId),
  );
  const isSelected: boolean = useAppSelector(
    (state: AppState) => selectSelectedBlock(state)?.id === block.id,
  );
  const pickedPattern: Pattern | undefined =
    useAppSelector(selectPickedPattern);
  const pieces: BlockPiece[] = useAppSelector(
    (state: AppState) => selectBlockPieces(state, block),
    (previous: BlockPiece[], next: BlockPiece[]) =>
      previous.length === next.length &&
      previous.every((piece: BlockPiece, index: number) =>
        shallowEqual(piece, next[index]),
      ),
  );
  const dispatch: AppDispatch = useAppDispatch();

  const isPlacing: boolean = pickedPattern !== undefined;
  const start: SongColumn = {bar: block.bar, position: block.position};
  const className: string = [
    'track-block',
    `pattern-tint-${pattern?.tint}`,
    ...(isSelected ? ['is-selected'] : []),
    ...(isPlacing ? ['is-placing'] : []),
  ].join(' ');

  function placeOrSelect(): void {
    dispatch(
      pickedPattern === undefined
        ? blockSelected(block.id)
        : blockPlaced({patternId: pickedPattern.id, column: start}),
    );
  }

  function pointAtStart(): void {
    if (isPlacing) {
      dispatch(columnPointedAt(start));
    }
  }

  return pieces.map((piece: BlockPiece) => (
    <div
      key={piece.startColumn}
      className={className}
      style={pieceStyle(piece)}
    >
      <button
        type="button"
        className="block-name"
        aria-label={`${pattern?.name}, bar ${block.bar + 1}`}
        aria-pressed={isSelected}
        title={`${pattern?.name}. Click to select it, then press Delete to remove it.`}
        onFocus={pointAtStart}
        onClick={placeOrSelect}
      >
        {pattern?.name}
      </button>
    </div>
  ));
}

export default TrackBlock;
