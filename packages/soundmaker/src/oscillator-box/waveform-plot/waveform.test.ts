import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {type WaveShape, toPolylinePoints, twoCycles} from './waveform.ts';

const sawtooth: WaveShape = {
  wave: Wave.Sawtooth,
  amplitude: 1,
  phase: 0,
  duty: 0.5,
};

describe('twoCycles', () => {
  it('samples two cycles in 401 points: a sawtooth starts at -1, crosses 0 at index 100 and starts again at index 200', () => {
    const samples: number[] = twoCycles(sawtooth);

    expect({
      count: samples.length,
      start: samples[0],
      middle: samples[100],
      secondStart: samples[200],
    }).toStrictEqual({count: 401, start: -1, middle: 0, secondStart: -1});
  });

  it('plays the shape it is given: a square with duty 0.25 and amplitude 0.5 is 0.5 at 0.2 cycles (index 40) and -0.5 at 0.3 cycles (index 60)', () => {
    const samples: number[] = twoCycles({
      wave: Wave.Square,
      amplitude: 0.5,
      phase: 0,
      duty: 0.25,
    });

    expect([samples[40], samples[60]]).toStrictEqual([0.5, -0.5]);
  });

  it('shifts the wave by the phase: a sawtooth with phase 0.5 starts at 0', () => {
    expect(twoCycles({...sawtooth, phase: 0.5})[0]).toBe(0);
  });
});

describe('toPolylinePoints', () => {
  it('spreads the samples from x 0 to 100 and puts 1 at y 10, 0 at y 40 and -1 at y 70', () => {
    expect(toPolylinePoints([1, 0, -1])).toBe('0,10 50,40 100,70');
  });

  it('rounds the coordinates to two decimals', () => {
    expect(toPolylinePoints([0, 0, 0, 1 / 3])).toBe(
      '0,40 33.33,40 66.67,40 100,30',
    );
  });
});
