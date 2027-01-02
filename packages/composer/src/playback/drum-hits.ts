import {compareProperty} from 'korimsoft-tyfun';
import type {ColumnHit} from '../track/track.ts';
import type {DrumHit} from './drum-machine.ts';

export type ColumnTiming = {
  startTime: number;
  secondsPerColumn: number;
};

export function drumHitsInTimeOrder(
  hits: ColumnHit[],
  {startTime, secondsPerColumn}: ColumnTiming,
): DrumHit[] {
  return hits
    .map(({key, velocity, startInColumn = 0}: ColumnHit) => ({
      key,
      velocity,
      time: startTime + startInColumn * secondsPerColumn,
    }))
    .sort(compareProperty('time'));
}
