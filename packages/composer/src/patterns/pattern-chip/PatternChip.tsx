import {type PointerEvent, useEffect, useState} from 'react';
import {type Point, aPoint, distanceBetween} from 'korimsoft-korimath';
import {haveSameValues} from 'sounds-of-arcade-ui';
import {selectMarkedBars} from '../../playback/selectors.ts';
import type {BarRange} from '../../playback/song-column.ts';
import {selectTimeSignature} from '../../song/selectors.ts';
import {barsFilled, blockPlaced} from '../../song/songSlice.ts';
import type {TimeSignature} from '../../song/time-signature.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import {
  type DragHandlers,
  dragThresholdInPixels,
  useDrag,
} from '../../track/drag/use-drag.ts';
import {
  type GridPointer,
  useGridPointer,
} from '../../track/drag/use-grid-pointer.ts';
import type {SongColumn} from '../../track/track.ts';
import {patternOpened} from '../editorSlice.ts';
import PatternDragLabel from '../pattern-drag-label/PatternDragLabel.tsx';
import {type Pattern, fitsTimeSignature, lengthText} from '../pattern.ts';
import {patternTintClass} from '../pattern-tint.ts';
import {
  columnPointedAt,
  fillRefused,
  patternDragged,
  patternPicked,
  placementCancelled,
} from '../placementSlice.ts';
import {
  selectAreBarsChosen,
  selectCanFillMarkedBars,
  selectIsDragging,
  selectPickedPattern,
} from '../selectors.ts';
import '../pattern-tint.css';
import './PatternChip.css';

type PatternChipProps = {
  pattern: Pattern;
};

function fittingTitle(pattern: Pattern): string {
  return `${lengthText(pattern)}. Drag it onto the grid, or click it, then the grid, to place it; click it again or press Escape to stop. Or mark bars by their numbers first, then click it.`;
}

function misfitTitle(pattern: Pattern): string {
  const {numerator, denominator}: TimeSignature = pattern.timeSignature;
  return `${lengthText(pattern)}. Made in ${numerator}/${denominator}, it does not fit this time signature.`;
}

function pointerOf(event: PointerEvent): Point {
  return aPoint(event.clientX, event.clientY);
}

function PatternChip(props: PatternChipProps) {
  const {pattern}: PatternChipProps = props;
  const isFitting: boolean = fitsTimeSignature(
    pattern,
    useAppSelector(selectTimeSignature),
  );
  const isPicked: boolean = useAppSelector(
    (state: AppState) => selectPickedPattern(state)?.id === pattern.id,
  );
  const isDragging: boolean = useAppSelector(selectIsDragging);
  const [dragPointer, setDragPointer] = useState<Point | null>(null);
  const dispatch: AppDispatch = useAppDispatch();
  const gridPointer: GridPointer = useGridPointer((column: SongColumn | null) =>
    dispatch(columnPointedAt(column)),
  );
  const areBarsChosen: boolean = useAppSelector(selectAreBarsChosen);
  const markedBars: BarRange = useAppSelector(selectMarkedBars, haveSameValues);
  const canFillMarkedBars: boolean = useAppSelector((state: AppState) =>
    selectCanFillMarkedBars(state, pattern),
  );
  // An undo ends the drag in the store while the button is still held down.
  const isDragCancelled: boolean = dragPointer !== null && !isDragging;

  useEffect(() => {
    if (!isDragging) {
      gridPointer.letGo();
    }
  }, [isDragging]);

  function placeOrPick(): void {
    if (!areBarsChosen) {
      dispatch(patternPicked(pattern.id));
      return;
    }
    dispatch(
      canFillMarkedBars
        ? barsFilled({patternId: pattern.id, ...markedBars})
        : fillRefused(pattern.id),
    );
  }

  function moveLabelAndPreview(event: PointerEvent): void {
    if (isDragCancelled) {
      return;
    }
    setDragPointer(pointerOf(event));
    gridPointer.follow(pointerOf(event));
  }

  function placeAtPointer(event: PointerEvent): void {
    if (isDragCancelled) {
      return;
    }
    const column: SongColumn | null = gridPointer.follow(pointerOf(event));
    if (column !== null) {
      dispatch(blockPlaced({patternId: pattern.id, column}));
    }
  }

  function endDrag(): void {
    gridPointer.letGo();
    setDragPointer(null);
    dispatch(placementCancelled());
  }

  const dragHandlers: DragHandlers = useDrag<Point>({
    isCancelledByEscape: true,
    dragStart: event => (isFitting ? pointerOf(event) : null),
    isDragged: (event, start) =>
      distanceBetween(start, pointerOf(event)) >= dragThresholdInPixels,
    onDragStart: () => dispatch(patternDragged(pattern.id)),
    onDrag: moveLabelAndPreview,
    onDrop: placeAtPointer,
    onDragEnd: endDrag,
    onClick: placeOrPick,
  });

  return (
    <span className={`pattern-chip ${patternTintClass(pattern)}`}>
      <button
        type="button"
        className="pattern-button"
        title={isFitting ? fittingTitle(pattern) : misfitTitle(pattern)}
        aria-pressed={isPicked}
        disabled={!isFitting}
        {...dragHandlers}
      >
        {pattern.name}
      </button>
      <button
        type="button"
        className="edit-button"
        aria-label={`Edit ${pattern.name}`}
        title={`Edit ${pattern.name}`}
        onClick={() => dispatch(patternOpened(pattern.id))}
      >
        ✎
      </button>
      {isPicked && isDragging && dragPointer !== null && (
        <PatternDragLabel pattern={pattern} pointer={dragPointer} />
      )}
    </span>
  );
}

export default PatternChip;
