import {describe, expect, it} from '@jest/globals';
import {Wave, noiseLevel} from 'sounds-of-arcade-synth';
import {type WaveShape, plottedWave, waveformLabel} from './waveform.ts';

const sawtooth: WaveShape = {
  wave: Wave.Sawtooth,
  amplitude: 1,
  phase: 0,
  duty: 0.5,
  seed: 1,
};

describe('plottedWave', () => {
  it('samples two cycles in 401 points: a sawtooth starts at -1, crosses 0 at index 100 and starts again at index 200', () => {
    const samples: number[] = plottedWave(sawtooth);

    expect({
      count: samples.length,
      start: samples[0],
      middle: samples[100],
      secondStart: samples[200],
    }).toStrictEqual({count: 401, start: -1, middle: 0, secondStart: -1});
  });

  it('plays the shape it is given: a square with duty 0.25 and amplitude 0.5 is 0.5 at 0.2 cycles (index 40) and -0.5 at 0.3 cycles (index 60)', () => {
    const samples: number[] = plottedWave({
      wave: Wave.Square,
      amplitude: 0.5,
      phase: 0,
      duty: 0.25,
      seed: 1,
    });

    expect([samples[40], samples[60]]).toStrictEqual([0.5, -0.5]);
  });

  it('shifts the wave by the phase: a sawtooth with phase 0.5 starts at 0', () => {
    expect(plottedWave({...sawtooth, phase: 0.5})[0]).toBe(0);
  });

  it('samples 32 steps of the noise in 401 points: noise with seed 4 and amplitude 0.5 holds the level of step 0 up to index 12 and of step 1 from index 13', () => {
    const samples: number[] = plottedWave({
      ...sawtooth,
      wave: Wave.Noise,
      seed: 4,
      amplitude: 0.5,
    });

    expect([samples[0], samples[12], samples[13], samples[400]]).toStrictEqual([
      0.5 * noiseLevel(4, 0),
      0.5 * noiseLevel(4, 0),
      0.5 * noiseLevel(4, 1),
      0.5 * noiseLevel(4, 32),
    ]);
  });
});

describe('waveformLabel', () => {
  it.each([
    {wave: Wave.Sine, label: 'Two cycles of the oscillator wave'},
    {wave: Wave.Noise, label: '32 steps of the oscillator noise'},
  ])(
    'names the plot of the $wave "$label"',
    ({wave, label}: {wave: Wave; label: string}) => {
      expect(waveformLabel(wave)).toBe(label);
    },
  );
});
