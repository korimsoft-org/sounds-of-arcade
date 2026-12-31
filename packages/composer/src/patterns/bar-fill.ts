import type {BarRange} from '../playback/song-column.ts';
import type {SongColumn} from '../track/track.ts';
import {type Block, type SongSize, placementOf} from './block.ts';
import {type Pattern, columnCountOf} from './pattern.ts';

export function fillStarts(
  pattern: Pattern,
  {first, last}: BarRange,
  columnsPerBar: number,
): SongColumn[] {
  const barsPerBlock: number = columnCountOf(pattern) / columnsPerBar;
  const blockCount: number = Number.isInteger(barsPerBlock)
    ? Math.max(1, Math.floor((last - first + 1) / barsPerBlock))
    : 1;
  return Array.from({length: blockCount}, (_empty: unknown, index: number) => ({
    bar: first + index * barsPerBlock,
    position: 0,
  }));
}

export function canFillBars(
  pattern: Pattern,
  bars: BarRange,
  size: SongSize,
  blocks: Block[],
): boolean {
  return fillStarts(pattern, bars, size.columnsPerBar).some(
    (start: SongColumn) => placementOf(pattern, start, size, blocks).isFitting,
  );
}
