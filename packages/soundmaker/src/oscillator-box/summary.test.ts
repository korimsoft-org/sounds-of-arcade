import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import type {OscillatorSettings} from './settings.ts';
import {oscillatorSummary} from './summary.ts';

const sineAt440: OscillatorSettings = {
  wave: Wave.Sine,
  frequency: 440,
  range: {lower: 20, upper: 4000},
  amplitude: 1,
  phase: 0,
  duty: 0.5,
  seed: 1,
  length: 0.5,
  slide: null,
};

describe('oscillatorSummary', () => {
  it.each([
    {
      settings: sineAt440,
      summary: [
        'Wave: Sine',
        'Freq: 440 Hz',
        'Amp: 1',
        'Phase: 0',
        'Length: 0.5 s',
      ],
    },
    {
      settings: {
        ...sineAt440,
        wave: Wave.Triangle,
        phase: 0.25,
      },
      summary: [
        'Wave: Triangle',
        'Freq: 440 Hz',
        'Amp: 1',
        'Phase: 0.25',
        'Length: 0.5 s',
      ],
    },
    {
      settings: {
        ...sineAt440,
        wave: Wave.Sawtooth,
        amplitude: 0.5,
      },
      summary: [
        'Wave: Sawtooth',
        'Freq: 440 Hz',
        'Amp: 0.5',
        'Phase: 0',
        'Length: 0.5 s',
      ],
    },
    {
      settings: {
        ...sineAt440,
        wave: Wave.Square,
        duty: 0.125,
      },
      summary: [
        'Wave: Square',
        'Freq: 440 Hz',
        'Amp: 1',
        'Phase: 0',
        'Duty: 0.125',
        'Length: 0.5 s',
      ],
    },
    {
      settings: {
        ...sineAt440,
        wave: Wave.Noise,
        frequency: 100,
      },
      summary: [
        'Wave: Noise',
        'Freq: 100 Hz',
        'Amp: 1',
        'Seed: 1',
        'Length: 0.5 s',
      ],
    },
    {
      settings: {
        ...sineAt440,
        frequency: 261.625565,
        amplitude: 0.123456,
      },
      summary: [
        'Wave: Sine',
        'Freq: 261.626 Hz',
        'Amp: 0.123',
        'Phase: 0',
        'Length: 0.5 s',
      ],
    },
  ])(
    'reads $summary',
    ({
      settings,
      summary,
    }: {
      settings: OscillatorSettings;
      summary: string[];
    }) => {
      expect(oscillatorSummary(settings)).toStrictEqual(summary);
    },
  );
});
