import {type MouseEvent, type PointerEvent, useRef} from 'react';

type ButtonPointerEvent = PointerEvent<HTMLButtonElement>;
type ButtonMouseEvent = MouseEvent<HTMLButtonElement>;

export type DragActions<Start> = {
  // What the drag starts from, or null when this press cannot become a drag.
  dragStart: (event: ButtonPointerEvent) => Start | null;
  isDragged: (event: ButtonPointerEvent, start: Start) => boolean;
  onDrag: (event: ButtonPointerEvent, start: Start) => void;
  onDragEnd?: () => void;
  onClick: (event: ButtonMouseEvent) => void;
};

export type DragHandlers = {
  onPointerDown: (event: ButtonPointerEvent) => void;
  onPointerMove: (event: ButtonPointerEvent) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
  onClick: (event: ButtonMouseEvent) => void;
};

type Drag<Start> = {
  start: Start;
  hasMoved: boolean;
};

export function useDrag<Start>(actions: DragActions<Start>): DragHandlers {
  const drag = useRef<Drag<Start> | null>(null);
  // The browser sends a click at the end of a drag too, which must not count as one.
  const isNextClickOfDrag = useRef<boolean>(false);

  function startDrag(event: ButtonPointerEvent): void {
    isNextClickOfDrag.current = false;
    const start: Start | null =
      event.button === 0 ? actions.dragStart(event) : null;
    if (start === null) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {start, hasMoved: false};
  }

  function moveDrag(event: ButtonPointerEvent): void {
    if (drag.current === null) {
      return;
    }
    const {start}: Drag<Start> = drag.current;
    if (actions.isDragged(event, start)) {
      drag.current.hasMoved = true;
    }
    if (drag.current.hasMoved) {
      actions.onDrag(event, start);
    }
  }

  function endDrag(): void {
    if (drag.current?.hasMoved) {
      actions.onDragEnd?.();
    }
    drag.current = null;
  }

  function drop(): void {
    isNextClickOfDrag.current = drag.current?.hasMoved ?? false;
    endDrag();
  }

  function click(event: ButtonMouseEvent): void {
    if (isNextClickOfDrag.current) {
      isNextClickOfDrag.current = false;
      return;
    }
    actions.onClick(event);
  }

  return {
    onPointerDown: startDrag,
    onPointerMove: moveDrag,
    onPointerUp: drop,
    onPointerCancel: endDrag,
    onClick: click,
  };
}
