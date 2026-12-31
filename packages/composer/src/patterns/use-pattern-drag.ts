import {type PointerEvent, useEffect, useState} from 'react';
import {type Point, aPoint, distanceBetween} from 'korimsoft-korimath';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch} from '../store/store.ts';
import {
  type DragHandlers,
  dragThresholdInPixels,
  useDrag,
} from '../track/drag/use-drag.ts';
import {
  type GridPointer,
  useGridPointer,
} from '../track/drag/use-grid-pointer.ts';
import type {SongColumn} from '../track/track.ts';
import {columnPointedAt, placementCancelled} from './placementSlice.ts';
import {selectIsDragging} from './selectors.ts';

export type PatternDragActions = {
  canDrag: boolean;
  onPress?: (column: SongColumn | null) => void;
  onDragStart: () => void;
  startFor?: (column: SongColumn) => SongColumn;
  onDrop: (start: SongColumn) => void;
  onClick: () => void;
};

export type PatternDrag = {
  pointer: Point | null;
  handlers: DragHandlers;
};

function pointerOf(event: PointerEvent): Point {
  return aPoint(event.clientX, event.clientY);
}

export function usePatternDrag(actions: PatternDragActions): PatternDrag {
  const dispatch: AppDispatch = useAppDispatch();
  const isDragging: boolean = useAppSelector(selectIsDragging);
  const [dragPointer, setDragPointer] = useState<Point | null>(null);
  const gridPointer: GridPointer = useGridPointer((column: SongColumn | null) =>
    dispatch(columnPointedAt(column && startFor(column))),
  );
  // An undo ends the drag in the store while the button is still held down.
  const isDragCancelled: boolean = dragPointer !== null && !isDragging;

  useEffect(() => {
    if (!isDragging) {
      gridPointer.letGo();
    }
  }, [isDragging]);

  function startFor(column: SongColumn): SongColumn {
    return actions.startFor?.(column) ?? column;
  }

  function press(event: PointerEvent): Point | null {
    if (!actions.canDrag) {
      return null;
    }
    actions.onPress?.(gridPointer.columnUnder(pointerOf(event)));
    return pointerOf(event);
  }

  function moveLabelAndPreview(event: PointerEvent): void {
    if (isDragCancelled) {
      return;
    }
    setDragPointer(pointerOf(event));
    gridPointer.follow(pointerOf(event));
  }

  function dropAtPointer(event: PointerEvent): void {
    if (isDragCancelled) {
      return;
    }
    const column: SongColumn | null = gridPointer.follow(pointerOf(event));
    if (column !== null) {
      actions.onDrop(startFor(column));
    }
  }

  function endDrag(): void {
    gridPointer.letGo();
    setDragPointer(null);
    dispatch(placementCancelled());
  }

  const handlers: DragHandlers = useDrag<Point>({
    isCancelledByEscape: true,
    dragStart: press,
    isDragged: (event, start) =>
      distanceBetween(start, pointerOf(event)) >= dragThresholdInPixels,
    onDragStart: actions.onDragStart,
    onDrag: moveLabelAndPreview,
    onDrop: dropAtPointer,
    onDragEnd: endDrag,
    onClick: actions.onClick,
  });

  return {pointer: isDragging ? dragPointer : null, handlers};
}
