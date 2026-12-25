import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {SampleRate} from '../sound/sampleRateSlice.ts';
import {
  type SoundConfig,
  soundConfigFormat,
  soundConfigVersion,
  toConfigJson,
} from './sound-config.ts';

const jump: SoundConfig = {
  format: soundConfigFormat,
  version: soundConfigVersion,
  name: 'jump',
  rows: [
    {
      oscillator: {
        wave: Wave.Square,
        frequency: 660,
        range: {lower: 20, upper: 4000},
        amplitude: 0.8,
        phase: 0,
        duty: 0.25,
        seed: 1,
        slide: {active: true, frequency: 880, seconds: 0.05, bend: 0},
      },
      envelope: {
        attack: {seconds: 0, bend: 0},
        decay: {seconds: 0.1, bend: 1},
        sustain: 0.5,
        release: {seconds: 0.2, bend: 1},
        gate: 0.3,
      },
      level: 1,
      delay: 0,
      muted: false,
    },
  ],
  masterLevel: 1,
  compressor: {
    active: false,
    threshold: 0.5,
    ratio: 4,
    attack: 0.005,
    release: 0.1,
    makeupGain: 1,
  },
  sampleRate: SampleRate.Hz22050,
};

describe('toConfigJson', () => {
  it('writes the config indented by two spaces, ending in a new line', () => {
    const json: string = toConfigJson(jump);

    expect([json.split('\n').slice(0, 5), json.endsWith('}\n')]).toStrictEqual([
      [
        '{',
        '  "format": "sounds-of-arcade-sound",',
        '  "version": 6,',
        '  "name": "jump",',
        '  "rows": [',
      ],
      true,
    ]);
  });

  it('writes a config that reads back as the same config', () => {
    expect(JSON.parse(toConfigJson(jump))).toStrictEqual(jump);
  });
});
