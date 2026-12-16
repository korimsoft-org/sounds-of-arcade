import {describe, expect, it} from '@jest/globals';
import {Curve} from 'sounds-of-arcade-synth';
import {
  EnvelopeStage,
  SampleRate,
  initialSettings,
  withGate,
  withStageSeconds,
  withSustain,
} from './settings.ts';

describe('initialSettings', () => {
  it('is a plucked tone: attack 0.01 s linear, decay 0.1 s exponential, sustain 0.6, release 0.3 s exponential, gate 0.5 s, at 22 050 Hz', () => {
    expect(initialSettings).toStrictEqual({
      attack: {seconds: 0.01, curve: Curve.Linear},
      decay: {seconds: 0.1, curve: Curve.Exponential},
      sustain: 0.6,
      release: {seconds: 0.3, curve: Curve.Exponential},
      gate: 0.5,
      sampleRate: SampleRate.Hz22050,
    });
  });
});

describe('withStageSeconds', () => {
  it.each([
    {stage: EnvelopeStage.Attack, seconds: 2, expectedSeconds: 2},
    {stage: EnvelopeStage.Decay, seconds: 7, expectedSeconds: 5},
    {stage: EnvelopeStage.Release, seconds: -1, expectedSeconds: 0},
  ])(
    'sets the $stage to $expectedSeconds s when given $seconds s',
    ({
      stage,
      seconds,
      expectedSeconds,
    }: {
      stage: EnvelopeStage;
      seconds: number;
      expectedSeconds: number;
    }) => {
      expect(
        withStageSeconds(initialSettings, stage, seconds)[stage],
      ).toStrictEqual({
        seconds: expectedSeconds,
        curve: initialSettings[stage].curve,
      });
    },
  );
});

describe('withGate', () => {
  it.each([
    {seconds: 1.5, expectedSeconds: 1.5},
    {seconds: 9, expectedSeconds: 5},
    {seconds: -2, expectedSeconds: 0},
  ])(
    'sets the gate length to $expectedSeconds s when given $seconds s',
    ({
      seconds,
      expectedSeconds,
    }: {
      seconds: number;
      expectedSeconds: number;
    }) => {
      expect(withGate(initialSettings, seconds).gate).toBe(expectedSeconds);
    },
  );
});

describe('withSustain', () => {
  it.each([
    {level: 0.25, expectedLevel: 0.25},
    {level: 1.5, expectedLevel: 1},
    {level: -0.5, expectedLevel: 0},
  ])(
    'sets the sustain to $expectedLevel when given $level',
    ({level, expectedLevel}: {level: number; expectedLevel: number}) => {
      expect(withSustain(initialSettings, level).sustain).toBe(expectedLevel);
    },
  );
});
