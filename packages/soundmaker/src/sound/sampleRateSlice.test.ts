import {describe, expect, it} from '@jest/globals';
import {
  SampleRate,
  sampleRatePicked,
  sampleRateSlice,
} from './sampleRateSlice.ts';

const reduce: typeof sampleRateSlice.reducer = sampleRateSlice.reducer;

describe('sampleRateSlice', () => {
  it('starts at 22 050 Hz', () => {
    expect(reduce(undefined, {type: 'unknown'})).toBe(SampleRate.Hz22050);
  });

  it('picks the sample rate', () => {
    expect(
      reduce(SampleRate.Hz22050, sampleRatePicked(SampleRate.Hz44100)),
    ).toBe(SampleRate.Hz44100);
  });
});
