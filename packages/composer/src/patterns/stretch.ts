import {type HitSound, type SongColumn, songColumnAt} from '../track/track.ts';
import {type SongSize, patternSize} from './block.ts';
import type {PatternHit, PatternLength} from './pattern.ts';
import type {TimeSignature} from '../song/time-signature.ts';

export type Stretch = {
  length: PatternLength;
  start: SongColumn;
};

export function hitsOfStretch(
  {length, start}: Stretch,
  timeSignature: TimeSignature,
  hitsInColumn: (column: SongColumn) => HitSound[],
): PatternHit[] {
  const {columnsPerBar, barCount}: SongSize = patternSize({
    ...length,
    timeSignature,
  });
  return Array.from(
    {length: columnsPerBar * barCount},
    (_empty: unknown, column: number) => {
      const {bar, position}: SongColumn = songColumnAt(column, columnsPerBar);
      return hitsInColumn({
        bar: start.bar + bar,
        position: start.position + position,
      }).map(({key, dynamic, velocity}: HitSound) => ({
        key,
        dynamic,
        velocity,
        column,
      }));
    },
  ).flat();
}
