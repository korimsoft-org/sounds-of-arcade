import {describe, expect, it} from '@jest/globals';
import {Curve} from 'sounds-of-arcade-synth';
import {
  curveSet,
  envelopeSlice,
  gateSet,
  sampleRatePicked,
  stageSecondsSet,
  sustainSet,
} from './envelopeSlice.ts';
import {
  type EnvelopeSettings,
  EnvelopeStage,
  SampleRate,
  initialSettings,
} from './settings.ts';

const reduce: typeof envelopeSlice.reducer = envelopeSlice.reducer;

describe('envelopeSlice', () => {
  it('starts with the initial settings', () => {
    expect(reduce(undefined, {type: 'unknown'})).toStrictEqual(initialSettings);
  });

  it('pulls a stage longer than 5 s down to 5 s', () => {
    expect(
      reduce(
        initialSettings,
        stageSecondsSet({stage: EnvelopeStage.Attack, seconds: 8}),
      ).attack.seconds,
    ).toBe(5);
  });

  it('switches the curve of one stage only', () => {
    const settings: EnvelopeSettings = reduce(
      {
        ...initialSettings,
        decay: {seconds: 0.1, curve: Curve.Exponential},
        release: {seconds: 0.3, curve: Curve.Exponential},
      },
      curveSet({stage: EnvelopeStage.Decay, curve: Curve.Linear}),
    );

    expect([settings.decay.curve, settings.release.curve]).toStrictEqual([
      Curve.Linear,
      Curve.Exponential,
    ]);
  });

  it('pulls a gate length below 0 s up to 0 s', () => {
    expect(reduce(initialSettings, gateSet(-1)).gate).toBe(0);
  });

  it('pulls a sustain above 1 down to 1', () => {
    expect(reduce(initialSettings, sustainSet(3)).sustain).toBe(1);
  });

  it('picks the sample rate', () => {
    expect(
      reduce(initialSettings, sampleRatePicked(SampleRate.Hz44100)).sampleRate,
    ).toBe(SampleRate.Hz44100);
  });
});
