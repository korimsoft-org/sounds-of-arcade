import {useRef} from 'react';
import {haveSameValues} from 'sounds-of-arcade-ui';
import {
  selectBlockPiece,
  selectColumnsPerBar,
  selectColumnsPerBeat,
  selectFittingPattern,
  selectPatternById,
} from '../../song/selectors.ts';
import {blockMoved, blockPlaced} from '../../song/songSlice.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import type {SongColumn} from '../../track/track.ts';
import {
  type Block,
  type BlockPiece,
  columnBefore,
  heldColumnCount,
} from '../block.ts';
import PatternDragLabel from '../pattern-drag-label/PatternDragLabel.tsx';
import type {Pattern} from '../pattern.ts';
import {patternTintClass} from '../pattern-tint.ts';
import {blockPieceStyle} from '../block-piece-style.ts';
import {patternOpened} from '../editorSlice.ts';
import {
  blockDragged,
  blockSelected,
  columnPointedAt,
} from '../placementSlice.ts';
import {selectPickedPattern, selectSelectedBlock} from '../selectors.ts';
import {type PatternDrag, usePatternDrag} from '../use-pattern-drag.ts';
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
  const isFitting: boolean = useAppSelector(
    (state: AppState) =>
      selectFittingPattern(state, block.patternId) !== undefined,
  );
  const columnsPerBar: number = useAppSelector(selectColumnsPerBar);
  const columnsPerBeat: number = useAppSelector(selectColumnsPerBeat);
  const heldColumns = useRef<number>(0);
  const dispatch: AppDispatch = useAppDispatch();
  const start: SongColumn = {bar: block.bar, position: block.position};
  const drag: PatternDrag = usePatternDrag({
    canDrag: isFitting && pickedPattern === undefined,
    onPress: holdAt,
    onDragStart: () =>
      dispatch(blockDragged({blockId: block.id, patternId: block.patternId})),
    startFor: (column: SongColumn) =>
      columnBefore(column, heldColumns.current, columnsPerBar),
    onDrop: (column: SongColumn) =>
      dispatch(blockMoved({blockId: block.id, column})),
    onClick: placeOrSelect,
  });

  if (pattern === undefined || piece === undefined) {
    return null;
  }

  const isPlacing: boolean = pickedPattern !== undefined;
  const beat: number = Math.floor(block.position / columnsPerBeat);
  const moveHint: string = isFitting
    ? 'Drag it to move it.'
    : 'It does not fit this time signature, so it cannot be moved.';
  const className: string = [
    'pattern-block',
    patternTintClass(pattern),
    ...(isSelected ? ['is-selected'] : []),
    ...(isPlacing ? ['is-placing'] : []),
  ].join(' ');

  function holdAt(column: SongColumn | null): void {
    heldColumns.current =
      column === null
        ? 0
        : heldColumnCount(block, column, {columnsPerBar, columnsPerBeat});
  }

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
        title={`${pattern.name}. ${moveHint} Click to select it, then press Delete to remove it. Double-click to edit the pattern.`}
        onFocus={pointAtStart}
        {...drag.handlers}
        onDoubleClick={openPattern}
      >
        {pattern.name}
      </button>
      {drag.pointer !== null && (
        <PatternDragLabel pattern={pattern} pointer={drag.pointer} />
      )}
    </div>
  );
}

export default PatternBlock;
