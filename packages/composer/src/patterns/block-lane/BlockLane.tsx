import type {MouseEvent} from 'react';
import {clamp} from 'korimsoft-korimath';
import {blockPlaced} from '../../song/songSlice.ts';
import {useAppDispatch, useAppStore} from '../../store/hooks.ts';
import type {AppDispatch, AppState, AppStore} from '../../store/store.ts';
import type {SongColumn} from '../../track/track.ts';
import type {Pattern} from '../pattern.ts';
import {columnPointedAt} from '../placementSlice.ts';
import {selectPickedPattern, selectPointedColumn} from '../selectors.ts';
import './BlockLane.css';

type BlockLaneProps = {
  bar: number;
  columnsPerBar: number;
};

function BlockLane(props: BlockLaneProps) {
  const {bar, columnsPerBar}: BlockLaneProps = props;
  const store: AppStore = useAppStore();
  const dispatch: AppDispatch = useAppDispatch();

  function columnUnderPointer(event: MouseEvent<HTMLDivElement>): SongColumn {
    const {left, width}: DOMRect = event.currentTarget.getBoundingClientRect();
    const position: number = Math.floor(
      ((event.clientX - left) / width) * columnsPerBar,
    );
    return {bar, position: clamp(position, 0, columnsPerBar - 1)};
  }

  function pointAtColumn(event: MouseEvent<HTMLDivElement>): void {
    const state: AppState = store.getState();
    const column: SongColumn = columnUnderPointer(event);
    const pointedColumn: SongColumn | null = selectPointedColumn(state);
    const isNewColumn: boolean =
      pointedColumn?.bar !== column.bar ||
      pointedColumn.position !== column.position;

    if (selectPickedPattern(state) !== undefined && isNewColumn) {
      dispatch(columnPointedAt(column));
    }
  }

  function placePattern(event: MouseEvent<HTMLDivElement>): void {
    const pattern: Pattern | undefined = selectPickedPattern(store.getState());
    if (pattern !== undefined) {
      dispatch(
        blockPlaced({
          patternId: pattern.id,
          column: columnUnderPointer(event),
        }),
      );
    }
  }

  // Not a button: the keyboard places patterns from the cells below and the block names.
  return (
    <div
      className="block-lane"
      onPointerMove={pointAtColumn}
      onClick={placePattern}
    />
  );
}

export default BlockLane;
