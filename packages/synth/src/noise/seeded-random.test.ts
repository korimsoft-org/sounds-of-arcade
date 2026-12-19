import {describe, expect, it} from '@jest/globals';
import {type Random, seededRandom, signedNoise} from './seeded-random.ts';

function draw(random: Random, count: number): number[] {
  return Array.from({length: count}, () => random());
}

describe('seededRandom', () => {
  it('gives the same numbers for the same seed', () => {
    expect(draw(seededRandom(7), 5)).toStrictEqual(draw(seededRandom(7), 5));
  });

  it('gives other numbers for another seed', () => {
    expect(draw(seededRandom(7), 5)).not.toStrictEqual(
      draw(seededRandom(8), 5),
    );
  });

  it('gives numbers from 0 to 1', () => {
    for (const randomNumber of draw(seededRandom(12345), 1000)) {
      expect(randomNumber).toBeGreaterThanOrEqual(0);
      expect(randomNumber).toBeLessThanOrEqual(1);
    }
  });
});

describe('signedNoise', () => {
  it('maps 0 to -1, a half to 0 and 1 to 1', () => {
    const values: number[] = [0, 0.5, 1];
    const random: Random = () => values.shift() ?? 0;
    expect([
      signedNoise(random),
      signedNoise(random),
      signedNoise(random),
    ]).toStrictEqual([-1, 0, 1]);
  });
});
