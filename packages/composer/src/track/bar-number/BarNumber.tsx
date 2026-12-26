import {
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useRef,
} from 'react';
import {clamp} from 'korimsoft-korimath';
import type {Player} from '../../playback/player.ts';
import {barShiftClicked, barsDragged} from '../../playback/playbackSlice.ts';
import {usePlayer} from '../../playback/player-provider/PlayerContext.ts';
import {selectIsBarMarked} from '../../playback/selectors.ts';
import {selectBarCount} from '../../song/selectors.ts';
import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from '../../store/hooks.ts';
import type {AppDispatch, AppState, AppStore} from '../../store/store.ts';
import './BarNumber.css';

type BarNumberProps = {
  bar: number;
};

const DragPhase = {
  None: 'none',
  Pressed: 'pressed',
  Dragging: 'dragging',
} as const;

type DragPhase = (typeof DragPhase)[keyof typeof DragPhase];

function BarNumber(props: BarNumberProps) {
  const isMarked: boolean = useAppSelector((state: AppState) =>
    selectIsBarMarked(state, props.bar),
  );
  const dispatch: AppDispatch = useAppDispatch();
  const store: AppStore = useAppStore();
  const player: Player = usePlayer();
  const dragPhase: RefObject<DragPhase> = useRef<DragPhase>(DragPhase.None);
  // The browser sends a click at the end of a drag too, which must not mark the first bar alone.
  const isNextClickOfDrag: RefObject<boolean> = useRef<boolean>(false);

  function startDrag(event: PointerEvent<HTMLButtonElement>): void {
    isNextClickOfDrag.current = false;
    if (event.button === 0 && !event.shiftKey) {
      event.currentTarget.setPointerCapture(event.pointerId);
      dragPhase.current = DragPhase.Pressed;
    }
  }

  // All bars are equally wide, so the distance tells the bar, also when the pointer strays off the numbers.
  function barUnderPointer(event: PointerEvent<HTMLButtonElement>): number {
    const {left, width}: DOMRect = event.currentTarget.getBoundingClientRect();
    const barsAway: number = Math.floor((event.clientX - left) / width);
    return clamp(props.bar + barsAway, 0, selectBarCount(store.getState()) - 1);
  }

  function dragBars(event: PointerEvent<HTMLButtonElement>): void {
    if (dragPhase.current === DragPhase.None) {
      return;
    }
    const barReached: number = barUnderPointer(event);
    if (barReached !== props.bar) {
      dragPhase.current = DragPhase.Dragging;
    }
    if (dragPhase.current === DragPhase.Dragging) {
      dispatch(barsDragged({from: props.bar, to: barReached}));
    }
  }

  function endDrag(): void {
    dragPhase.current = DragPhase.None;
  }

  function dropBars(): void {
    isNextClickOfDrag.current = dragPhase.current === DragPhase.Dragging;
    endDrag();
  }

  function markBar(event: MouseEvent<HTMLButtonElement>): void {
    if (isNextClickOfDrag.current) {
      isNextClickOfDrag.current = false;
      return;
    }
    if (event.shiftKey) {
      dispatch(barShiftClicked(props.bar));
    } else {
      player.startFromBar(props.bar);
    }
  }

  return (
    <button
      type="button"
      className="bar-number"
      aria-label={`Play from bar ${props.bar + 1}`}
      aria-pressed={isMarked}
      title="Click: play from this bar. Drag, or Shift-click another: mark several bars, for Loop bars"
      onClick={markBar}
      onPointerDown={startDrag}
      onPointerMove={dragBars}
      onPointerUp={dropBars}
      onPointerCancel={endDrag}
    >
      {props.bar + 1}
    </button>
  );
}

export default BarNumber;
