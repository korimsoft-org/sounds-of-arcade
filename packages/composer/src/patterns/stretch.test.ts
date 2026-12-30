import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {BeatUnit} from '../song/time-signature.ts';
import type {SongColumn} from '../track/track.ts';
import {type PatternHit, PatternUnit, aPatternLength} from './pattern.ts';
import {hitsOfStretch} from './stretch.ts';

describe('hitsOfStretch', () => {
  it.each([
    {
      stretch: '2 bars from bar 3',
      unit: PatternUnit.Bar,
      start: {bar: 2, position: 0},
      columns: Array.from({length: 24}, (_empty: unknown, column: number) => ({
        bar: 2 + Math.floor(column / 12),
        position: column % 12,
      })),
    },
    {
      stretch: '2 beats from beat 2 of bar 3',
      unit: PatternUnit.Beat,
      start: {bar: 2, position: 4},
      columns: Array.from({length: 8}, (_empty: unknown, column: number) => ({
        bar: 2,
        position: 4 + column,
      })),
    },
    {
      stretch: '2 beats from the last beat of bar 3',
      unit: PatternUnit.Beat,
      start: {bar: 2, position: 8},
      columns: Array.from({length: 8}, (_empty: unknown, column: number) => ({
        bar: column < 4 ? 2 : 3,
        position: (8 + column) % 12,
      })),
    },
  ])('reads $stretch in 3/4, column by column', ({unit, start, columns}) => {
    const readColumns: SongColumn[] = [];
    const hits: PatternHit[] = hitsOfStretch(
      {length: aPatternLength(2, unit), start},
      {numerator: 3, denominator: BeatUnit.Quarter},
      (column: SongColumn) => {
        readColumns.push(column);
        return [{key: 36, dynamic: Dynamic.Normal, velocity: 90}];
      },
    );

    expect([
      readColumns,
      hits.map((hit: PatternHit) => hit.column),
    ]).toStrictEqual([columns, [...columns.keys()]]);
  });
});
