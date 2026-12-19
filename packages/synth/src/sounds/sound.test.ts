import {describe, expect, it} from '@jest/globals';
import {type Adsr, Curve} from '../envelopes/adsr-envelope.ts';
import {constantFrequency} from '../oscillators/cycles.ts';
import {type Oscillator, Wave} from '../oscillators/oscillator.ts';
import {type Sound, renderSound} from './sound.ts';

const oneHertzSquare: Oscillator = {
  wave: Wave.Square,
  cycles: constantFrequency(1),
  phase: 0,
  duty: 0.5,
  seed: 1,
  amplitude: 1,
};

const linearRiseAndFall: Adsr = {
  attack: {seconds: 1, curve: Curve.Linear},
  decay: {seconds: 0, curve: Curve.Linear},
  sustain: 1,
  release: {seconds: 1, curve: Curve.Linear},
  gate: 1,
};

describe('renderSound', () => {
  it('multiplies the oscillator by the envelope at every sample: a 1 Hz square under a 1 s linear attack and a 1 s linear release, at 4 Hz', () => {
    const sound: Sound = {
      oscillator: oneHertzSquare,
      envelope: linearRiseAndFall,
    };

    expect(Array.from(renderSound(sound, 4))).toStrictEqual([
      0, 0.25, -0.5, -0.75, 1, 0.75, -0.5, -0.25,
    ]);
  });

  it.each([
    {gate: 0.5, release: 0.3, sampleRate: 22050, count: 17640},
    {gate: 0.1, release: 0.2, sampleRate: 44100, count: 13230},
    {gate: 0, release: 0, sampleRate: 22050, count: 0},
  ])(
    'renders $count samples for a gate of $gate s and a release of $release s at $sampleRate Hz',
    ({gate, release, sampleRate, count}) => {
      const sound: Sound = {
        oscillator: oneHertzSquare,
        envelope: {
          ...linearRiseAndFall,
          gate,
          release: {seconds: release, curve: Curve.Linear},
        },
      };

      expect(renderSound(sound, sampleRate).length).toBe(count);
    },
  );
});
