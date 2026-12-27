import type {MouseEvent, PointerEvent} from 'react';
import {clamp, inverseLinearInterpolation} from 'korimsoft-korimath';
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
import {type DragHandlers, useDrag} from '../drag/use-drag.ts';
import './BarNumber.css';

type BarNumberProps = {
  bar: number;
};

function BarNumber(props: BarNumberProps) {
  const isMarked: boolean = useAppSelector((state: AppState) =>
    selectIsBarMarked(state, props.bar),
  );
  const dispatch: AppDispatch = useAppDispatch();
  const store: AppStore = useAppStore();
  const player: Player = usePlayer();

  // All bars are equally wide, so the distance tells the bar, also when the pointer strays off the numbers.
  function barUnderPointer(event: PointerEvent<HTMLButtonElement>): number {
    const {left, width}: DOMRect = event.currentTarget.getBoundingClientRect();
    const barsAway: number = Math.floor(
      inverseLinearInterpolation(
        {lower: left, upper: left + width},
        event.clientX,
      ),
    );
    return clamp(props.bar + barsAway, 0, selectBarCount(store.getState()) - 1);
  }

  function markBar(event: MouseEvent<HTMLButtonElement>): void {
    if (event.shiftKey) {
      dispatch(barShiftClicked(props.bar));
    } else {
      player.startFromBar(props.bar);
    }
  }

  const dragHandlers: DragHandlers = useDrag<number>({
    dragStart: event => (event.shiftKey ? null : props.bar),
    isDragged: (event, startBar) => barUnderPointer(event) !== startBar,
    onDrag: (event, startBar) =>
      dispatch(barsDragged({from: startBar, to: barUnderPointer(event)})),
    onClick: markBar,
  });

  return (
    <button
      type="button"
      className="bar-number"
      aria-label={`Play from bar ${props.bar + 1}`}
      aria-pressed={isMarked}
      title="Click: play from this bar. Drag, or Shift-click another: mark several bars, for Loop bars"
      {...dragHandlers}
    >
      {props.bar + 1}
    </button>
  );
}

export default BarNumber;
