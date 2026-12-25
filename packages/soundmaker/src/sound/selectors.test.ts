import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import type {EnvelopeSettings} from '../envelope-box/settings.ts';
import {
  type OscillatorSettings,
  initialSettings as initialOscillatorSettings,
} from '../oscillator-box/settings.ts';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type RootState, createAppStore} from '../store/store.ts';
import {SampleRate} from './sampleRateSlice.ts';
import {
  selectHasSamples,
  selectIsClipping,
  selectRenderedSound,
  selectSoundPcm16,
} from './selectors.ts';

// Duty 1 keeps the square high the whole cycle, so the sound is the envelope times the amplitude.
const steadyHigh: OscillatorSettings = {
  ...initialOscillatorSettings,
  wave: Wave.Square,
  duty: 1,
  amplitude: 0.5,
  length: 0.4,
};

const linearRiseAndFall: EnvelopeSettings = {
  attack: {seconds: 0.4, bend: 0},
  decay: {seconds: 0, bend: 0},
  sustain: 1,
  release: {seconds: 0.6, bend: 0},
};

// One row at level 1 and delay 0, mixed at master level 1: the sound is that row alone.
const state: RootState = createAppStore({
  rows: rowsOf([
    {
      ...openingRow('first'),
      oscillator: steadyHigh,
      envelope: linearRiseAndFall,
      level: 1,
      delay: 0,
    },
  ]),
  masterLevel: 1,
  sampleRate: SampleRate.Hz11025,
}).getState();

describe('selectRenderedSound', () => {
  it('renders the oscillator box of the row times its envelope box at the sample rate: 1 s at 11 025 Hz is 11 025 samples', () => {
    expect(selectRenderedSound(state).length).toBe(11025);
  });

  it('shapes the oscillator by the envelope: amplitude 0.5 under a linear attack of 0.4 s is 0 at the start, 0.25 at 0.2 s (sample 2205) and 0.5 at 0.4 s (sample 4410)', () => {
    const samples: Float32Array = selectRenderedSound(state);

    expect(samples[0]).toBe(0);
    expect(samples[2205]).toBeCloseTo(0.25);
    expect(samples[4410]).toBeCloseTo(0.5);
  });

  it('mixes the rows, each at its level and delay, at the master level: a second row at level 0.5 delayed by 0.5 s, at master level 0.5, gives 0.125 at 0.2 s (sample 2205) and 0.1875 at 0.7 s (sample 7717), and lasts 1.5 s', () => {
    const mixed: RootState = createAppStore({
      rows: rowsOf([
        {
          ...openingRow('first'),
          oscillator: steadyHigh,
          envelope: linearRiseAndFall,
          level: 1,
          delay: 0,
        },
        {
          ...openingRow('second'),
          oscillator: steadyHigh,
          envelope: linearRiseAndFall,
          level: 0.5,
          delay: 0.5,
        },
      ]),
      masterLevel: 0.5,
      sampleRate: SampleRate.Hz11025,
    }).getState();

    const samples: Float32Array = selectRenderedSound(mixed);

    expect(samples.length).toBe(16538);
    expect(samples[2205]).toBeCloseTo(0.125);
    expect(samples[7717]).toBeCloseTo(0.1875);
  });

  it('leaves a muted row out of the mix and out of the length: a muted row of 1.5 s beside one of 1 s gives 1 s, the first row alone', () => {
    const withMuted: RootState = createAppStore({
      rows: rowsOf([
        {
          ...openingRow('first'),
          oscillator: steadyHigh,
          envelope: linearRiseAndFall,
        },
        {
          ...openingRow('second'),
          oscillator: steadyHigh,
          envelope: linearRiseAndFall,
          delay: 0.5,
          muted: true,
        },
      ]),
      masterLevel: 1,
      sampleRate: SampleRate.Hz11025,
    }).getState();

    expect(selectRenderedSound(withMuted)).toStrictEqual(
      selectRenderedSound(state),
    );
  });

  it.each([
    {active: true, sample: 0.3},
    {active: false, sample: 0.5},
  ])(
    'compresses the mix only while the compressor is on: 0.5 at threshold 0.2 and ratio 3, active $active, gives $sample',
    ({active, sample}) => {
      const samples: Float32Array = selectRenderedSound({
        ...state,
        compressor: {
          active,
          threshold: 0.2,
          ratio: 3,
          attack: 0,
          release: 0,
          makeupGain: 1,
        },
      });

      expect(samples[4410]).toBeCloseTo(sample);
    },
  );

  it('renders again for another sample rate: 1 s at 22 050 Hz is 22 050 samples', () => {
    const at22050: Float32Array = selectRenderedSound({
      ...state,
      sampleRate: SampleRate.Hz22050,
    });

    expect(at22050.length).toBe(22050);
  });

  it('keeps the same samples while neither box nor the sample rate changes', () => {
    expect(selectRenderedSound(state)).toBe(selectRenderedSound(state));
  });
});

describe('selectSoundPcm16', () => {
  it('turns the rendered sound into 16-bit samples, rounded: 0.25 at sample 2205 is 8192 (0.25 of 32 767, rounded)', () => {
    const pcm: Int16Array = selectSoundPcm16(state);

    expect([pcm.length, pcm[0], pcm[2205]]).toStrictEqual([11025, 0, 8192]);
  });
});

describe('selectHasSamples', () => {
  it.each([
    {muted: false, hasSamples: true},
    {muted: true, hasSamples: false},
  ])(
    'tells whether the sound has samples: the only row muted is $muted gives $hasSamples',
    ({muted, hasSamples}) => {
      const oneRow: RootState = createAppStore({
        rows: rowsOf([{...openingRow('first'), muted}]),
      }).getState();

      expect(selectHasSamples(oneRow)).toBe(hasSamples);
    },
  );
});

describe('selectIsClipping', () => {
  // Two rows of amplitude 0.5 that stay high peak together at 1 times the sum of their levels.
  function twoRows(level: number, masterLevel: number): RootState {
    return createAppStore({
      rows: rowsOf([
        {
          ...openingRow('first'),
          oscillator: {...steadyHigh, amplitude: 1},
          envelope: linearRiseAndFall,
          level,
        },
        {
          ...openingRow('second'),
          oscillator: {...steadyHigh, amplitude: 1},
          envelope: linearRiseAndFall,
          level,
        },
      ]),
      masterLevel,
      sampleRate: SampleRate.Hz11025,
    }).getState();
  }

  it.each([
    {level: 0.8, masterLevel: 1, isClipping: true},
    {level: 0.8, masterLevel: 0.6, isClipping: false},
    {level: 0.5, masterLevel: 1, isClipping: false},
  ])(
    'two rows at level $level peaking together, at master level $masterLevel: clipping is $isClipping',
    ({level, masterLevel, isClipping}) => {
      expect(selectIsClipping(twoRows(level, masterLevel))).toBe(isClipping);
    },
  );
});
