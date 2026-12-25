import {describe, expect, it} from '@jest/globals';
import {type Compressor, compress} from './compressor.ts';

// No attack or release time: the gain of every sample is the one its own level asks for.
const instant: Compressor = {
  threshold: 0.5,
  ratio: 4,
  attack: 0,
  release: 0,
  makeupGain: 1,
};

function compressed(
  samples: number[],
  compressor: Compressor,
  sampleRate: number,
): number[] {
  return Array.from(
    compress(Float32Array.from(samples), compressor, sampleRate),
  );
}

function expectCloseTo(samples: number[], expectedSamples: number[]): void {
  expect(samples.length).toBe(expectedSamples.length);
  samples.forEach((sample: number, index: number) => {
    expect(sample).toBeCloseTo(expectedSamples[index], 4);
  });
}

describe('compress', () => {
  it.each([
    {level: 0.9, threshold: 0.5, ratio: 4, output: 0.6},
    {level: -0.9, threshold: 0.5, ratio: 4, output: -0.6},
    {level: 0.4, threshold: 0.5, ratio: 4, output: 0.4},
    {level: 0.9, threshold: 0.5, ratio: 1, output: 0.9},
    {level: 0.8, threshold: 0, ratio: 4, output: 0.2},
    {level: 0, threshold: 0, ratio: 4, output: 0},
  ])(
    'divides what is above the threshold by the ratio: $level at threshold $threshold and ratio $ratio gives $output',
    ({level, threshold, ratio, output}) => {
      expectCloseTo(compressed([level], {...instant, threshold, ratio}, 10), [
        output,
      ]);
    },
  );

  // The gain heads for 2/3, as 0.9 comes out at 0.6; 1/e of the way is left after one attack time, 1/e² after two.
  it('turns the sound down over the attack: 0.9 with an attack of 0.1 s at 10 Hz gives 0.7104, then 0.6406', () => {
    expectCloseTo(
      compressed([0.9, 0.9], {...instant, attack: 0.1}, 10),
      [0.7104, 0.6406],
    );
  });

  // The gain goes back from 2/3 to 1, with 1/e of the way left after one release time.
  it('lets the sound back up over the release: 0.4 after 0.9 with a release of 0.1 s at 10 Hz gives 0.3509, then 0.3820', () => {
    expectCloseTo(
      compressed([0.9, 0.4, 0.4], {...instant, release: 0.1}, 10),
      [0.6, 0.3509, 0.382],
    );
  });

  it('multiplies loud and quiet samples by the makeup gain after compressing them: 0.9 and 0.4 at makeup gain 1.5 give 0.9 and 0.6', () => {
    expectCloseTo(
      compressed([0.9, 0.4], {...instant, makeupGain: 1.5}, 10),
      [0.9, 0.6],
    );
  });

  it('pulls a negative attack and release to 0: 0.9, then 0.4 give 0.6 and 0.4', () => {
    expectCloseTo(
      compressed([0.9, 0.4], {...instant, attack: -0.1, release: -0.1}, 10),
      [0.6, 0.4],
    );
  });

  it('pulls a ratio below 1 to 1: 0.9 at ratio 0 stays 0.9', () => {
    expectCloseTo(compressed([0.9], {...instant, ratio: 0}, 10), [0.9]);
  });
});
