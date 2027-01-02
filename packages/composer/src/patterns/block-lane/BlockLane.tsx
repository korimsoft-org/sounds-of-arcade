import type {FocusEvent, KeyboardEvent, MouseEvent, PointerEvent} from 'react';
import {clamp, inverseLinearInterpolation} from 'korimsoft-korimath';
import {selectBarCount, selectBeatsPerBar} from '../../song/selectors.ts';
import {blockPlaced} from '../../song/songSlice.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import {type DragHandlers, useDrag} from '../../track/drag/use-drag.ts';
import type {SongColumn} from '../../track/track.ts';
import {
  BeatStep,
  MarkChange,
  stepMarkedBeats,
} from '../marked-beats/step-marked-beats.ts';
import {
  type MarkedBeats,
  beatsMarked,
  columnPointedAt,
} from '../placementSlice.ts';
import {selectMarkedColumns, selectPickedPattern} from '../selectors.ts';
import {scrollBeatIntoView} from './scroll-beat-into-view.ts';
import './BlockLane.css';

type BlockLaneProps = {
  bar: number;
  columnsPerBar: number;
  columnsPerBeat: number;
};

const arrowSteps: Partial<Record<string, BeatStep>> = {
  ArrowLeft: BeatStep.Back,
  ArrowRight: BeatStep.Forward,
};

// The browser leaves a bar that is partly in view where it is, and the marked beat may be in the other part.
function scrollWholeBarIntoView(lane: HTMLElement): void {
  lane.scrollIntoView({block: 'nearest', inline: 'nearest'});
}

function laneOfBar(bar: number): HTMLElement | null {
  return document.querySelector<HTMLElement>(`.block-lane[data-bar="${bar}"]`);
}

function BlockLane(props: BlockLaneProps) {
  const {bar, columnsPerBar, columnsPerBeat}: BlockLaneProps = props;
  const dispatch: AppDispatch = useAppDispatch();
  const beatsPerBar: number = useAppSelector(selectBeatsPerBar);
  const songBeatCount: number = useAppSelector(selectBarCount) * beatsPerBar;
  const firstBeat: number = bar * beatsPerBar;
  const pickedPatternId: string | undefined = useAppSelector(
    (state: AppState) => selectPickedPattern(state)?.id,
  );
  const markInThisBar: MarkedBeats | null = useAppSelector(selectMarkInThisBar);

  function selectMarkInThisBar(state: AppState): MarkedBeats | null {
    const {markedBeats}: AppState['placement'] = state.placement;
    return markedBeats !== null &&
      isMarkInThisBar(markedBeats) &&
      selectMarkedColumns(state) !== undefined
      ? markedBeats
      : null;
  }

  function positionUnderPointer(event: MouseEvent<HTMLElement>): number {
    const {left, width}: DOMRect = event.currentTarget.getBoundingClientRect();
    const shareOfBar: number = inverseLinearInterpolation(
      {lower: left, upper: left + width},
      event.clientX,
    );
    return Math.floor(shareOfBar * columnsPerBar);
  }

  function columnUnderPointer(event: MouseEvent<HTMLElement>): SongColumn {
    return {
      bar,
      position: clamp(positionUnderPointer(event), 0, columnsPerBar - 1),
    };
  }

  function clickedColumn(event: MouseEvent<HTMLElement>): SongColumn {
    const isClickByKeyboard: boolean = event.detail === 0;
    return isClickByKeyboard ? {bar, position: 0} : columnUnderPointer(event);
  }

  function beatUnderPointer(event: MouseEvent<HTMLElement>): number {
    const beatsAway: number = Math.floor(
      positionUnderPointer(event) / columnsPerBeat,
    );
    return clamp(firstBeat + beatsAway, 0, songBeatCount - 1);
  }

  function markBeats(from: number, to: number): void {
    dispatch(beatsMarked({from, to}));
  }

  function markBeatsByPointer(
    event: MouseEvent<HTMLElement>,
    from: number,
    to: number,
  ): void {
    // Safari does not focus a clicked button, and the arrow keys carry on from the mark.
    event.currentTarget.focus({preventScroll: true});
    markBeats(from, to);
  }

  function isMarkInThisBar({from, to}: MarkedBeats): boolean {
    return (
      Math.max(from, to) >= firstBeat &&
      Math.min(from, to) < firstBeat + beatsPerBar
    );
  }

  function placePatternOrMarkBeat(event: MouseEvent<HTMLElement>): void {
    if (pickedPatternId === undefined) {
      const beat: number =
        firstBeat + Math.floor(clickedColumn(event).position / columnsPerBeat);
      markBeatsByPointer(event, beat, beat);
    } else {
      dispatch(
        blockPlaced({
          patternId: pickedPatternId,
          column: clickedColumn(event),
        }),
      );
    }
  }

  const dragHandlers: DragHandlers = useDrag<number>({
    dragStart: event =>
      pickedPatternId === undefined ? beatUnderPointer(event) : null,
    isDragged: (event, startBeat) => beatUnderPointer(event) !== startBeat,
    onDrag: (event, startBeat) =>
      markBeatsByPointer(event, startBeat, beatUnderPointer(event)),
    onClick: placePatternOrMarkBeat,
  });

  function pointOrDrag(event: PointerEvent<HTMLElement>): void {
    dispatch(columnPointedAt(columnUnderPointer(event)));
    dragHandlers.onPointerMove(event);
  }

  function pointAtStart(event: FocusEvent<HTMLElement>): void {
    // A click gives the focus too, but there the pointer tells the column.
    if (event.currentTarget.matches(':focus-visible')) {
      dispatch(columnPointedAt({bar, position: 0}));
      scrollWholeBarIntoView(event.currentTarget);
      scrollBeatIntoView(event.currentTarget, {beatInBar: 0, beatsPerBar});
    }
  }

  function markBeatsByArrow(event: KeyboardEvent<HTMLElement>): void {
    const step: BeatStep | undefined = arrowSteps[event.key];
    const isShortcut: boolean = event.altKey || event.ctrlKey || event.metaKey;
    if (step === undefined || isShortcut || pickedPatternId !== undefined) {
      return;
    }
    event.preventDefault();
    scrollWholeBarIntoView(event.currentTarget);

    if (markInThisBar === null) {
      markBeats(firstBeat, firstBeat);
      scrollBeatIntoView(event.currentTarget, {beatInBar: 0, beatsPerBar});
      return;
    }

    const nextMark: MarkedBeats = stepMarkedBeats(
      markInThisBar,
      {step, change: event.shiftKey ? MarkChange.Resize : MarkChange.Move},
      songBeatCount,
    );
    const nextBar: number = Math.floor(nextMark.to / beatsPerBar);
    const nextLane: HTMLElement | null = laneOfBar(nextBar);
    if (nextLane !== null) {
      dispatch(beatsMarked(nextMark));
      nextLane.focus();
      scrollBeatIntoView(nextLane, {
        beatInBar: nextMark.to % beatsPerBar,
        beatsPerBar,
      });
      return;
    }

    // Only the bars around the view are drawn: with this one back in view, the next key press finds its neighbour, but never a bar farther away.
    const isNeighbour: boolean = Math.abs(nextBar - bar) <= 1;
    if (isNeighbour) {
      return;
    }
    if (event.shiftKey) {
      dispatch(beatsMarked(nextMark));
    } else {
      markBeats(firstBeat, firstBeat);
    }
  }

  return (
    <button
      type="button"
      className="block-lane"
      aria-label={`Mark beats in bar ${bar + 1}`}
      data-bar={bar}
      title="Click or drag to mark beats, for Save as pattern. By keyboard: Enter, then the left and right arrow keys, with Shift for more beats"
      {...dragHandlers}
      onPointerMove={pointOrDrag}
      onFocus={pointAtStart}
      onKeyDown={markBeatsByArrow}
    />
  );
}

export default BlockLane;
