import {describe, expect, it} from '@jest/globals';
import {bendLimits} from 'sounds-of-arcade-synth';

import {
  EnvelopeStage,
  envelopeWithinLimits,
  initialSettings,
  withGate,
  withStageBend,
  withStageSeconds,
  withSustain,
} from './settings.ts';

describe('initialSettings', () => {
  it('is a plucked tone: attack 0.01 s with bend 0, decay 0.1 s with bend 1, sustain 0.6, release 0.3 s with bend 1, gate 0.5 s', () => {
    expect(initialSettings).toStrictEqual({
      attack: {seconds: 0.01, bend: 0},
      decay: {seconds: 0.1, bend: 1},
      sustain: 0.6,
      release: {seconds: 0.3, bend: 1},
      gate: 0.5,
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
        bend: initialSettings[stage].bend,
      });
    },
  );
});

describe('withStageBend', () => {
  it.each([
    {stage: EnvelopeStage.Attack, bend: -0.4, expectedBend: -0.4},
    {stage: EnvelopeStage.Decay, bend: 2, expectedBend: 1},
    {stage: EnvelopeStage.Release, bend: -3, expectedBend: -1},
  ])(
    'sets the bend of the $stage to $expectedBend when given $bend',
    ({
      stage,
      bend,
      expectedBend,
    }: {
      stage: EnvelopeStage;
      bend: number;
      expectedBend: number;
    }) => {
      expect(withStageBend(initialSettings, stage, bend)[stage]).toStrictEqual({
        seconds: initialSettings[stage].seconds,
        bend: expectedBend,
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

describe('envelopeWithinLimits', () => {
  it('pulls every time into 0 to 5 s, every bend into its limits and the sustain into 0 to 1', () => {
    expect(
      envelopeWithinLimits({
        attack: {seconds: -1, bend: -1000},
        decay: {seconds: 6, bend: 1000},
        sustain: 2,
        release: {seconds: 7, bend: 0},
        gate: 8,
      }),
    ).toStrictEqual({
      attack: {seconds: 0, bend: bendLimits.lower},
      decay: {seconds: 5, bend: bendLimits.upper},
      sustain: 1,
      release: {seconds: 5, bend: 0},
      gate: 5,
    });
  });
});
