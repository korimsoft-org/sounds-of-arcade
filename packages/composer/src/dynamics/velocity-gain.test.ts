import {describe, expect, it} from '@jest/globals';
import {velocityGain} from './velocity-gain.ts';

describe('velocityGain', () => {
  it.each([
    {velocity: 127, gain: 1},
    {velocity: 63.5, gain: 0.25},
    {velocity: 12.7, gain: 0.01},
  ])(
    'plays velocity $velocity of 127 at $gain of full volume',
    ({velocity, gain}: {velocity: number; gain: number}) => {
      expect(velocityGain(velocity)).toBeCloseTo(gain, 10);
    },
  );
});
