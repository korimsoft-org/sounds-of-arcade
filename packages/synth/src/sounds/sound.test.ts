import {describe, expect, it} from '@jest/globals';
import type {Adsr} from '../envelopes/adsr-envelope.ts';
import {constantFrequency} from '../oscillators/cycles.ts';
import {type Oscillator, Wave} from '../oscillators/oscillator.ts';
import {type Sound, type Voice, renderSound} from './sound.ts';

const oneHertzSquare: Oscillator = {
  wave: Wave.Square,
  cycles: constantFrequency(1),
  phase: 0,
  duty: 0.5,
  seed: 1,
  amplitude: 1,
};

// Duty 1 keeps the square high the whole cycle.
const steadyHigh: Oscillator = {...oneHertzSquare, duty: 1};

const linearRiseAndFall: Adsr = {
  attack: {seconds: 1, bend: 0},
  decay: {seconds: 0, bend: 0},
  sustain: 1,
  release: {seconds: 1, bend: 0},
  gate: 1,
};

const fullForOneSecond: Adsr = {
  attack: {seconds: 0, bend: 0},
  decay: {seconds: 0, bend: 0},
  sustain: 1,
  release: {seconds: 0, bend: 0},
  gate: 1,
};

const steadyVoice: Voice = {
  oscillator: steadyHigh,
  envelope: fullForOneSecond,
  level: 1,
  delay: 0,
};

function voiceOfSeconds(seconds: number, delay: number): Voice {
  return {
    ...steadyVoice,
    envelope: {...fullForOneSecond, gate: seconds},
    delay,
  };
}

describe('renderSound', () => {
  it('multiplies the oscillator by the envelope at every sample: a 1 Hz square under a 1 s linear attack and a 1 s linear release, at 4 Hz', () => {
    const sound: Sound = {
      voices: [
        {
          oscillator: oneHertzSquare,
          envelope: linearRiseAndFall,
          level: 1,
          delay: 0,
        },
      ],
      masterLevel: 1,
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
        voices: [
          {
            ...steadyVoice,
            envelope: {
              ...linearRiseAndFall,
              gate,
              release: {seconds: release, bend: 0},
            },
          },
        ],
        masterLevel: 1,
      };

      expect(renderSound(sound, sampleRate).length).toBe(count);
    },
  );

  it('keeps a delayed voice silent until its delay has passed, then plays it from its start: a 1 Hz square under a 1 s linear attack, delayed by 0.5 s, at 4 Hz', () => {
    const sound: Sound = {
      voices: [
        {
          oscillator: oneHertzSquare,
          envelope: {...linearRiseAndFall, release: {seconds: 0, bend: 0}},
          level: 1,
          delay: 0.5,
        },
      ],
      masterLevel: 1,
    };

    expect(Array.from(renderSound(sound, 4))).toStrictEqual([
      0, 0, 0, 0.25, -0.5, -0.75,
    ]);
  });

  it.each([
    {
      case: 'a voice of 0.8 s delayed by 0.5 s beside one of 0.3 s',
      voices: [voiceOfSeconds(0.8, 0.5), voiceOfSeconds(0.3, 0)],
      count: 13,
    },
    {
      case: 'a voice of 0.3 s delayed by 0.2 s beside one of 0.8 s',
      voices: [voiceOfSeconds(0.3, 0.2), voiceOfSeconds(0.8, 0)],
      count: 8,
    },
    {case: 'no voices', voices: [], count: 0},
  ])(
    'lasts until the last voice ends, at 10 Hz: $case gives $count samples',
    ({voices, count}) => {
      expect(renderSound({voices, masterLevel: 1}, 10).length).toBe(count);
    },
  );

  it('adds the voices up: a voice of 0.3 s beside one of 0.1 s delayed by 0.1 s gives 1, 2, 1 at 10 Hz', () => {
    const sound: Sound = {
      voices: [voiceOfSeconds(0.3, 0), voiceOfSeconds(0.1, 0.1)],
      masterLevel: 1,
    };

    expect(Array.from(renderSound(sound, 10))).toStrictEqual([1, 2, 1]);
  });

  it.each([
    {level: 0.5, sample: 0.5},
    {level: 1.5, sample: 1.5},
    {level: -1, sample: -1},
  ])(
    'multiplies a voice by its level as given: level $level gives $sample',
    ({level, sample}) => {
      const sound: Sound = {
        voices: [{...steadyVoice, level}],
        masterLevel: 1,
      };

      expect(renderSound(sound, 10)[0]).toBe(sample);
    },
  );

  it.each([
    {masterLevel: 1, peak: 1.6},
    {masterLevel: 0.6, peak: 0.96},
  ])(
    'multiplies the sum by the master level without scaling it down by itself: two voices at level 0.8 at master level $masterLevel peak at $peak',
    ({masterLevel, peak}) => {
      const sound: Sound = {
        voices: [
          {...steadyVoice, level: 0.8},
          {...steadyVoice, level: 0.8},
        ],
        masterLevel,
      };

      expect(renderSound(sound, 10)[0]).toBeCloseTo(peak);
    },
  );

  it('compresses the sum of the voices after the master level: two voices at level 0.9 and master level 0.5, at threshold 0.5 and ratio 4, give 0.6', () => {
    const sound: Sound = {
      voices: [
        {...steadyVoice, level: 0.9},
        {...steadyVoice, level: 0.9},
      ],
      masterLevel: 0.5,
      compressor: {
        threshold: 0.5,
        ratio: 4,
        attack: 0,
        release: 0,
        makeupGain: 1,
      },
    };

    expect(renderSound(sound, 10)[0]).toBeCloseTo(0.6);
  });

  it('pulls a negative delay to 0: a voice of 0.3 s delayed by -0.5 s gives 3 samples of 1 at 10 Hz', () => {
    const sound: Sound = {
      voices: [voiceOfSeconds(0.3, -0.5)],
      masterLevel: 1,
    };

    expect(Array.from(renderSound(sound, 10))).toStrictEqual([1, 1, 1]);
  });
});
