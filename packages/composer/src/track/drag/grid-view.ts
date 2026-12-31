import {
  BoundType,
  type Interval,
  type Point,
  anInterval,
  inverseLinearInterpolation,
  isInInterval,
} from 'korimsoft-korimath';
import type {SongSize} from '../../patterns/block.ts';
import {type SongColumn, songColumnAt} from '../track.ts';

type Box = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;

export type GridView = {
  scroller: Box;
  row: Box;
};

export const ScrollDirection = {
  Left: -1,
  None: 0,
  Right: 1,
} as const;

export type ScrollDirection =
  (typeof ScrollDirection)[keyof typeof ScrollDirection];

export const edgeWidthInPixels: number = 48;

function fromUpTo(lower: number, upper: number): Interval {
  return anInterval(lower, upper, BoundType.Inclusive, BoundType.Exclusive);
}

function isLevelWithRow({y}: Point, {row}: GridView): boolean {
  return isInInterval(y, fromUpTo(row.top, row.bottom));
}

export function columnAt(
  pointer: Point,
  view: GridView,
  {columnsPerBar, barCount}: SongSize,
): SongColumn | null {
  const {scroller, row}: GridView = view;
  const visibleRow: Interval = fromUpTo(
    Math.max(scroller.left, row.left),
    Math.min(scroller.right, row.right),
  );
  if (!isLevelWithRow(pointer, view) || !isInInterval(pointer.x, visibleRow)) {
    return null;
  }

  const shareOfRow: number = inverseLinearInterpolation(
    {lower: row.left, upper: row.right},
    pointer.x,
  );
  return songColumnAt(
    Math.floor(shareOfRow * barCount * columnsPerBar),
    columnsPerBar,
  );
}

export function edgeScrollDirection(
  pointer: Point,
  view: GridView,
): ScrollDirection {
  if (!isLevelWithRow(pointer, view)) {
    return ScrollDirection.None;
  }
  if (Math.abs(pointer.x - view.scroller.left) < edgeWidthInPixels) {
    return ScrollDirection.Left;
  }
  return Math.abs(pointer.x - view.scroller.right) < edgeWidthInPixels
    ? ScrollDirection.Right
    : ScrollDirection.None;
}
