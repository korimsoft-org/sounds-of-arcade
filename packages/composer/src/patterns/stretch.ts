import {
  type HitSound,
  type SongColumn,
  columnNumber,
  songColumnAt,
} from '../track/track.ts';
import {type SongSize, patternSize} from './block.ts';
import type {PatternHit, PatternLength} from './pattern.ts';
import {type TimeSignature, sixteenthsPerBar} from '../song/time-signature.ts';

export type Stretch = {
  length: PatternLength;
  start: SongColumn;
};

export function hitsOfStretch(
  {length, start}: Stretch,
  timeSignature: TimeSignature,
  hitsInColumn: (column: SongColumn) => HitSound[],
): PatternHit[] {
  const {columnsPerBar: columnsPerUnit, barCount: unitCount}: SongSize =
    patternSize({...length, timeSignature});
  const columnsPerBar: number = sixteenthsPerBar(timeSignature);
  const firstColumn: number = columnNumber(start, columnsPerBar);
  return Array.from(
    {length: columnsPerUnit * unitCount},
    (_empty: unknown, column: number) =>
      hitsInColumn(songColumnAt(firstColumn + column, columnsPerBar)).map(
        ({key, dynamic, velocity}: HitSound) => ({
          key,
          dynamic,
          velocity,
          column,
        }),
      ),
  ).flat();
}
