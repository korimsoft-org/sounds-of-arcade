import {describe, expect, it} from '@jest/globals';
import {bentProgress, bentProgressArea} from './bend.ts';

describe('bentProgress', () => {
  it.each([
    {bend: 1, progress: 0.924},
    {bend: 0.5, progress: 0.777},
    {bend: 0, progress: 0.5},
    {bend: -0.5, progress: 0.223},
    {bend: -1, progress: 0.076},
    {bend: 3, progress: 0.924},
    {bend: -3, progress: 0.076},
  ])(
    'with a bend of $bend, is at $progress halfway through',
    ({bend, progress}: {bend: number; progress: number}) => {
      expect(bentProgress(bend, 0.5)).toBeCloseTo(progress, 3);
    },
  );

  it.each([{bend: 1}, {bend: 0}, {bend: -1}])(
    'with a bend of $bend, starts at 0 and ends at 1',
    ({bend}: {bend: number}) => {
      expect([bentProgress(bend, 0), bentProgress(bend, 1)]).toStrictEqual([
        0, 1,
      ]);
    },
  );
});

describe('bentProgressArea', () => {
  it.each([
    {bend: 0, progress: 0.5, area: 0.125},
    {bend: 0, progress: 1, area: 0.5},
    {bend: 1, progress: 1, area: 0.807},
    {bend: -1, progress: 1, area: 0.193},
    {bend: 3, progress: 1, area: 0.807},
  ])(
    'with a bend of $bend, has an area of $area under the progress up to $progress',
    ({
      bend,
      progress,
      area,
    }: {
      bend: number;
      progress: number;
      area: number;
    }) => {
      expect(bentProgressArea(bend, progress)).toBeCloseTo(area, 3);
    },
  );
});
