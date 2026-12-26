import {describe, expect, it} from '@jest/globals';
import type {SongColumn} from '../track/track.ts';
import {type SongRoute, columnAfter} from './song-column.ts';

type RouteCase = {
  title: string;
  column: SongColumn;
  route: SongRoute;
  next: SongColumn | null;
};

const playedOnce: SongRoute = {
  columnsPerBar: 16,
  barCount: 8,
  repeatedBars: null,
};
const songRepeated: SongRoute = {
  ...playedOnce,
  repeatedBars: {first: 0, last: 7},
};
const barsFiveAndSixRepeated: SongRoute = {
  ...playedOnce,
  repeatedBars: {first: 4, last: 5},
};

describe('columnAfter', () => {
  it.each<RouteCase>([
    {
      title: 'goes on within the bar',
      column: {bar: 4, position: 14},
      route: playedOnce,
      next: {bar: 4, position: 15},
    },
    {
      title: 'goes on with the next bar',
      column: {bar: 4, position: 15},
      route: playedOnce,
      next: {bar: 5, position: 0},
    },
    {
      title: 'ends after the last of 8 bars',
      column: {bar: 7, position: 15},
      route: playedOnce,
      next: null,
    },
    {
      title: 'returns to the first bar when the song repeats',
      column: {bar: 7, position: 15},
      route: songRepeated,
      next: {bar: 0, position: 0},
    },
    {
      title: 'goes on from the first to the second of the repeated bars',
      column: {bar: 4, position: 15},
      route: barsFiveAndSixRepeated,
      next: {bar: 5, position: 0},
    },
    {
      title: 'returns to the first of the repeated bars after their last',
      column: {bar: 5, position: 15},
      route: barsFiveAndSixRepeated,
      next: {bar: 4, position: 0},
    },
    {
      title: 'goes to the repeated bars from a bar before them',
      column: {bar: 1, position: 15},
      route: barsFiveAndSixRepeated,
      next: {bar: 4, position: 0},
    },
    {
      title: 'leaves a bar that became shorter than the position',
      column: {bar: 1, position: 13},
      route: {...playedOnce, columnsPerBar: 12},
      next: {bar: 2, position: 0},
    },
    {
      title: 'ends in the middle of a bar the song has lost',
      column: {bar: 5, position: 3},
      route: {...playedOnce, barCount: 4},
      next: null,
    },
  ])('$title', ({column, route, next}: RouteCase) => {
    expect(columnAfter(column, route)).toStrictEqual(next);
  });
});
