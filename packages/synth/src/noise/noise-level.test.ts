import {describe, expect, it} from '@jest/globals';
import {noiseLevel} from './noise-level.ts';

function levels(seed: number, steps: number[]): number[] {
  return steps.map((step: number): number => noiseLevel(seed, step));
}

const firstSteps: number[] = Array.from(
  {length: 1000},
  (_: unknown, step: number): number => step,
);

describe('noiseLevel', () => {
  it('gives the same level for the same seed and step, whenever it is asked: step 3, then 1, then 3 again', () => {
    const [firstLevel, , repeatedLevel]: number[] = levels(7, [3, 1, 3]);

    expect(repeatedLevel).toBe(firstLevel);
  });

  it('gives other levels for another seed', () => {
    expect(levels(1, [0, 1, 2, 3])).not.toStrictEqual(levels(2, [0, 1, 2, 3]));
  });

  it('gives levels from -1 to 1, for negative steps too', () => {
    const allLevels: number[] = levels(1, [
      ...firstSteps,
      ...firstSteps.map((step: number) => -step),
    ]);

    for (const level of allLevels) {
      expect(level).toBeGreaterThanOrEqual(-1);
      expect(level).toBeLessThanOrEqual(1);
    }
  });

  it('spreads the levels evenly: a thousand steps average near 0 and fill both halves', () => {
    const allLevels: number[] = levels(1, firstSteps);
    const mean: number =
      allLevels.reduce((sum: number, level: number) => sum + level, 0) /
      allLevels.length;
    const negativeCount: number = allLevels.filter(
      (level: number) => level < 0,
    ).length;

    expect(Math.abs(mean)).toBeLessThan(0.1);
    expect(negativeCount).toBeGreaterThan(400);
    expect(negativeCount).toBeLessThan(600);
  });
});
