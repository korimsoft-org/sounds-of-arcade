import {haveSameValues} from 'sounds-of-arcade-ui';
import {
  selectBlockPiece,
  selectColumnsPerBeat,
  selectPatternById,
} from '../../song/selectors.ts';
import {blockPlaced} from '../../song/songSlice.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import type {SongColumn} from '../../track/track.ts';
import type {Block, BlockPiece} from '../block.ts';
import type {Pattern} from '../pattern.ts';
import {patternTintClass} from '../pattern-tint.ts';
import {blockPieceStyle} from '../block-piece-style.ts';
import {patternOpened} from '../editorSlice.ts';
import {blockSelected, columnPointedAt} from '../placementSlice.ts';
import {selectPickedPattern, selectSelectedBlock} from '../selectors.ts';
import '../pattern-tint.css';
import './PatternBlock.css';

type PatternBlockProps = {
  block: Block;
};

function PatternBlock(props: PatternBlockProps) {
  const {block}: PatternBlockProps = props;
  const pattern: Pattern | undefined = useAppSelector((state: AppState) =>
    selectPatternById(state, block.patternId),
  );
  const isSelected: boolean = useAppSelector(
    (state: AppState) => selectSelectedBlock(state)?.id === block.id,
  );
  const pickedPattern: Pattern | undefined =
    useAppSelector(selectPickedPattern);
  const piece: BlockPiece | undefined = useAppSelector(
    (state: AppState) => selectBlockPiece(state, block),
    haveSameValues,
  );
  const columnsPerBeat: number = useAppSelector(selectColumnsPerBeat);
  const dispatch: AppDispatch = useAppDispatch();

  if (pattern === undefined || piece === undefined) {
    return null;
  }

  const isPlacing: boolean = pickedPattern !== undefined;
  const start: SongColumn = {bar: block.bar, position: block.position};
  const beat: number = Math.floor(block.position / columnsPerBeat);
  const className: string = [
    'pattern-block',
    patternTintClass(pattern),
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

  function openPattern(): void {
    if (pickedPattern === undefined) {
      dispatch(patternOpened(block.patternId));
    }
  }

  function pointAtStart(): void {
    dispatch(columnPointedAt(start));
  }

  return (
    <div className={className} style={blockPieceStyle(piece)}>
      <button
        type="button"
        className="block-name"
        aria-label={`${pattern.name}, bar ${block.bar + 1}, beat ${beat + 1}`}
        aria-pressed={isSelected}
        title={`${pattern.name}. Click to select it, then press Delete to remove it. Double-click to edit the pattern.`}
        onFocus={pointAtStart}
        onClick={placeOrSelect}
        onDoubleClick={openPattern}
      >
        {pattern.name}
      </button>
    </div>
  );
}

export default PatternBlock;
