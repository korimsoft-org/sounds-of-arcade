import type {BarRange} from '../playback/song-column.ts';
import type {SongColumn} from '../track/track.ts';
import {type Block, type SongSize, placementOf} from './block.ts';
import {type Pattern, PatternUnit} from './pattern.ts';

export function fillStarts(
  pattern: Pattern,
  {first, last}: BarRange,
): SongColumn[] {
  const blockCount: number =
    pattern.unit === PatternUnit.Bar
      ? Math.max(1, Math.floor((last - first + 1) / pattern.unitCount))
      : 1;
  return Array.from({length: blockCount}, (_empty: unknown, index: number) => ({
    bar: first + index * pattern.unitCount,
    position: 0,
  }));
}

export function canFillBars(
  pattern: Pattern,
  bars: BarRange,
  size: SongSize,
  blocks: Block[],
): boolean {
  return fillStarts(pattern, bars).some(
    (start: SongColumn) => placementOf(pattern, start, size, blocks).isFitting,
  );
}
