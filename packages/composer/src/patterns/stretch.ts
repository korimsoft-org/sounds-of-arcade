import {
  type HitSound,
  type SongColumn,
  columnNumber,
  songColumnAt,
} from '../track/track.ts';
import {
  type TimeSignature,
  sixteenthsPerBar,
  sixteenthsPerBeat,
} from '../song/time-signature.ts';
import type {PatternHit} from './pattern.ts';

export type Stretch = {
  beatCount: number;
  start: SongColumn;
};

export function hitsOfStretch(
  {beatCount, start}: Stretch,
  timeSignature: TimeSignature,
  hitsInColumn: (column: SongColumn) => HitSound[],
): PatternHit[] {
  const columnsPerBar: number = sixteenthsPerBar(timeSignature);
  const firstColumn: number = columnNumber(start, columnsPerBar);
  return Array.from(
    {length: beatCount * sixteenthsPerBeat(timeSignature)},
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
