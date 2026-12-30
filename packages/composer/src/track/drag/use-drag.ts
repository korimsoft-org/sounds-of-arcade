import {type MouseEvent, type PointerEvent, useEffect, useRef} from 'react';

type DragPointerEvent = PointerEvent<HTMLElement>;
type DragMouseEvent = MouseEvent<HTMLElement>;

// A hand is never quite still while it clicks.
export const dragThresholdInPixels: number = 3;

export type DragActions<Start> = {
  // What the drag starts from, or null when this press cannot become a drag.
  dragStart: (event: DragPointerEvent) => Start | null;
  isDragged: (event: DragPointerEvent, start: Start) => boolean;
  onDragStart?: () => void;
  onDrag: (event: DragPointerEvent, start: Start) => void;
  // Comes before onDragEnd, and only when the drag is not cancelled.
  onDrop?: (event: DragPointerEvent) => void;
  onDragEnd?: () => void;
  isCancelledByEscape?: boolean;
  onClick: (event: DragMouseEvent) => void;
};

export type DragHandlers = {
  onPointerDown: (event: DragPointerEvent) => void;
  onPointerMove: (event: DragPointerEvent) => void;
  onPointerUp: (event: DragPointerEvent) => void;
  onPointerCancel: () => void;
  onClick: (event: DragMouseEvent) => void;
};

type Drag<Start> = {
  start: Start;
  hasMoved: boolean;
};

export function useDrag<Start>(actions: DragActions<Start>): DragHandlers {
  const drag = useRef<Drag<Start> | null>(null);
  // The browser sends a click at the end of a drag too, which must not count as one.
  const isNextClickOfDrag = useRef<boolean>(false);
  const escapeListening = useRef<AbortController | null>(null);

  function startDrag(event: DragPointerEvent): void {
    isNextClickOfDrag.current = false;
    const start: Start | null =
      event.button === 0 ? actions.dragStart(event) : null;
    if (start === null) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {start, hasMoved: false};
  }

  function moveDrag(event: DragPointerEvent): void {
    if (drag.current === null) {
      return;
    }
    const {start}: Drag<Start> = drag.current;
    if (!drag.current.hasMoved && actions.isDragged(event, start)) {
      drag.current.hasMoved = true;
      listenForEscape();
      actions.onDragStart?.();
    }
    if (drag.current.hasMoved) {
      actions.onDrag(event, start);
    }
  }

  function listenForEscape(): void {
    if (!actions.isCancelledByEscape) {
      return;
    }
    escapeListening.current = new AbortController();
    window.addEventListener('keydown', cancelOnEscape, {
      signal: escapeListening.current.signal,
    });
  }

  function cancelOnEscape(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      isNextClickOfDrag.current = true;
      endDrag();
    }
  }

  function stopListening(): void {
    escapeListening.current?.abort();
  }

  useEffect(() => stopListening, []);

  function endDrag(): void {
    stopListening();
    if (drag.current?.hasMoved) {
      actions.onDragEnd?.();
    }
    drag.current = null;
  }

  function drop(event: DragPointerEvent): void {
    if (drag.current?.hasMoved) {
      isNextClickOfDrag.current = true;
      actions.onDrop?.(event);
    }
    endDrag();
  }

  function click(event: DragMouseEvent): void {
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
