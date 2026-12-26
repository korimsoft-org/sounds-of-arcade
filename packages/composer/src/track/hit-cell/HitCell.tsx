import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useRef,
} from 'react';
import {
  type Dynamic,
  dynamicNames,
  velocityLimits,
} from '../../dynamics/dynamic.ts';
import {selectPickedDynamic} from '../../dynamics/selectors.ts';
import type {Player} from '../../playback/player.ts';
import {usePlayer} from '../../playback/player-provider/PlayerContext.ts';
import {selectIsPlaying} from '../../playback/selectors.ts';
import {selectHitAt} from '../../song/selectors.ts';
import {hitToggled, velocitySet} from '../../song/songSlice.ts';
import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from '../../store/hooks.ts';
import type {AppDispatch, AppStore, AppState} from '../../store/store.ts';
import {editEnded} from '../../undo/undoable.ts';
import type {Hit, Place, TrackLine} from '../track.ts';
import './HitCell.css';

type HitCellProps = {
  line: TrackLine;
  bar: number;
  position: number;
  columnsPerBeat: number;
};

type Drag = {
  startY: number;
  startVelocity: number;
  hasMoved: boolean;
};

// A hand is never quite still while it clicks.
const dragThresholdInPixels: number = 3;

const arrowSteps: Partial<Record<string, number>> = {
  ArrowUp: 1,
  ArrowDown: -1,
};

function cellClassName(position: number, columnsPerBeat: number): string {
  if (position === 0) {
    return 'hit-cell is-bar-start';
  }
  return position % columnsPerBeat === 0
    ? 'hit-cell is-beat-start'
    : 'hit-cell';
}

function HitCell(props: HitCellProps) {
  const place: Place = {
    key: props.line.key,
    bar: props.bar,
    position: props.position,
  };
  const hit: Hit | undefined = useAppSelector((state: AppState) =>
    selectHitAt(state, place),
  );
  const store: AppStore = useAppStore();
  const dispatch: AppDispatch = useAppDispatch();
  const player: Player = usePlayer();
  const drag: RefObject<Drag | null> = useRef<Drag | null>(null);
  // The browser sends a click at the end of a drag too, which must not remove the hit.
  const isNextClickOfDrag: RefObject<boolean> = useRef<boolean>(false);

  function toggleHit(): void {
    if (isNextClickOfDrag.current) {
      isNextClickOfDrag.current = false;
      return;
    }
    // Read on the click: a subscription would redraw every cell when another dynamic is picked.
    const pickedDynamic: Dynamic = selectPickedDynamic(store.getState());
    dispatch(hitToggled({place, dynamic: pickedDynamic}));

    const stateAfterClick: AppState = store.getState();
    const placedHit: Hit | undefined = selectHitAt(stateAfterClick, place);
    // While the song plays, the loop brings the hit in time.
    if (placedHit !== undefined && !selectIsPlaying(stateAfterClick)) {
      player.playDrum(placedHit.key, placedHit.velocity);
    }
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>): void {
    isNextClickOfDrag.current = false;
    if (hit === undefined || event.button !== 0) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      startY: event.clientY,
      startVelocity: hit.velocity,
      hasMoved: false,
    };
  }

  function dragVelocity(event: PointerEvent<HTMLButtonElement>): void {
    if (drag.current === null) {
      return;
    }
    const pixelsUp: number = drag.current.startY - event.clientY;
    if (Math.abs(pixelsUp) >= dragThresholdInPixels) {
      drag.current.hasMoved = true;
    }
    if (drag.current.hasMoved) {
      dispatch(
        velocitySet({
          place,
          velocity: drag.current.startVelocity + Math.round(pixelsUp),
        }),
      );
    }
  }

  function endDrag(): void {
    if (drag.current?.hasMoved) {
      dispatch(editEnded());
    }
    drag.current = null;
  }

  function dropHit(): void {
    isNextClickOfDrag.current = drag.current?.hasMoved ?? false;
    endDrag();
  }

  function stepVelocity(event: KeyboardEvent<HTMLButtonElement>): void {
    const step: number | undefined = arrowSteps[event.key];
    if (hit !== undefined && step !== undefined) {
      event.preventDefault();
      dispatch(velocitySet({place, velocity: hit.velocity + step}));
    }
  }

  function endStepping(event: KeyboardEvent<HTMLButtonElement>): void {
    if (arrowSteps[event.key] !== undefined) {
      dispatch(editEnded());
    }
  }

  return (
    <button
      type="button"
      className={cellClassName(props.position, props.columnsPerBeat)}
      aria-label={`${props.line.name}, bar ${props.bar + 1}, sixteenth ${props.position + 1}`}
      aria-pressed={hit !== undefined}
      title={hit && `${dynamicNames[hit.dynamic]}, velocity ${hit.velocity}`}
      onClick={toggleHit}
      onPointerDown={startDrag}
      onPointerMove={dragVelocity}
      onPointerUp={dropHit}
      onPointerCancel={endDrag}
      onKeyDown={stepVelocity}
      onKeyUp={endStepping}
    >
      {hit && (
        <span
          className="hit-level"
          style={{height: `${(hit.velocity / velocityLimits.upper) * 100}%`}}
        />
      )}
    </button>
  );
}

export default HitCell;
