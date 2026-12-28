import type {MouseEvent, PointerEvent} from 'react';
import {clamp, inverseLinearInterpolation} from 'korimsoft-korimath';
import {blockPlaced} from '../../song/songSlice.ts';
import {useAppDispatch, useAppStore} from '../../store/hooks.ts';
import type {AppDispatch, AppStore} from '../../store/store.ts';
import {type DragHandlers, useDrag} from '../../track/drag/use-drag.ts';
import type {SongColumn} from '../../track/track.ts';
import type {Pattern} from '../pattern.ts';
import {beatsMarked, columnPointedAt} from '../placementSlice.ts';
import {selectPickedPattern} from '../selectors.ts';
import './BlockLane.css';

type BlockLaneProps = {
  bar: number;
  columnsPerBar: number;
  columnsPerBeat: number;
};

function BlockLane(props: BlockLaneProps) {
  const {bar, columnsPerBar, columnsPerBeat}: BlockLaneProps = props;
  const store: AppStore = useAppStore();
  const dispatch: AppDispatch = useAppDispatch();

  function columnUnderPointer(event: MouseEvent<HTMLElement>): SongColumn {
    const {left, width}: DOMRect = event.currentTarget.getBoundingClientRect();
    const shareOfBar: number = inverseLinearInterpolation(
      {lower: left, upper: left + width},
      event.clientX,
    );
    const position: number = Math.floor(shareOfBar * columnsPerBar);
    return {bar, position: clamp(position, 0, columnsPerBar - 1)};
  }

  function beatUnderPointer(event: MouseEvent<HTMLElement>): number {
    return Math.floor(columnUnderPointer(event).position / columnsPerBeat);
  }

  function markBeats(from: number, to: number): void {
    dispatch(beatsMarked({bar, from, to}));
  }

  function placePatternOrMarkBeat(event: MouseEvent<HTMLElement>): void {
    const pattern: Pattern | undefined = selectPickedPattern(store.getState());
    if (pattern === undefined) {
      const beat: number = beatUnderPointer(event);
      markBeats(beat, beat);
    } else {
      dispatch(
        blockPlaced({
          patternId: pattern.id,
          column: columnUnderPointer(event),
        }),
      );
    }
  }

  const dragHandlers: DragHandlers = useDrag<number>({
    dragStart: event =>
      selectPickedPattern(store.getState()) === undefined
        ? beatUnderPointer(event)
        : null,
    isDragged: (event, startBeat) => beatUnderPointer(event) !== startBeat,
    onDrag: (event, startBeat) => markBeats(startBeat, beatUnderPointer(event)),
    onClick: placePatternOrMarkBeat,
  });

  function pointOrDrag(event: PointerEvent<HTMLElement>): void {
    dispatch(columnPointedAt(columnUnderPointer(event)));
    dragHandlers.onPointerMove(event);
  }

  // Not a button: the keyboard places patterns from the cells below and the block names.
  return (
    <div
      className="block-lane"
      title="Click or drag to mark beats, for Save as pattern"
      {...dragHandlers}
      onPointerMove={pointOrDrag}
    />
  );
}

export default BlockLane;
