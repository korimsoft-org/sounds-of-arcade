import {describe, expect, it} from '@jest/globals';
import type {Compressor} from 'sounds-of-arcade-synth';
import {
  CompressorField,
  type CompressorSettings,
  compressorWithinLimits,
  toCompressor,
  withCompressorValue,
} from './settings.ts';

const settings: CompressorSettings = {
  active: true,
  threshold: 0.3,
  ratio: 8,
  attack: 0.02,
  release: 0.2,
  makeupGain: 2,
};

describe('withCompressorValue', () => {
  it.each([
    {field: CompressorField.Threshold, value: 0.7, storedValue: 0.7},
    {field: CompressorField.Threshold, value: -1, storedValue: 0},
    {field: CompressorField.Threshold, value: 2, storedValue: 1},
    {field: CompressorField.Ratio, value: 3, storedValue: 3},
    {field: CompressorField.Ratio, value: 0, storedValue: 1},
    {field: CompressorField.Ratio, value: 30, storedValue: 20},
    {field: CompressorField.Attack, value: 0.003, storedValue: 0.003},
    {field: CompressorField.Attack, value: -1, storedValue: 0},
    {field: CompressorField.Attack, value: 3, storedValue: 1},
    {field: CompressorField.Release, value: 0.5, storedValue: 0.5},
    {field: CompressorField.Release, value: -1, storedValue: 0},
    {field: CompressorField.Release, value: 3, storedValue: 1},
    {field: CompressorField.MakeupGain, value: 1.6, storedValue: 1.6},
    {field: CompressorField.MakeupGain, value: -1, storedValue: 0},
    {field: CompressorField.MakeupGain, value: 12, storedValue: 10},
  ])(
    'sets the $field $value as $storedValue and leaves the rest',
    ({field, value, storedValue}) => {
      expect(withCompressorValue(settings, field, value)).toStrictEqual({
        ...settings,
        [field]: storedValue,
      });
    },
  );
});

describe('toCompressor', () => {
  it('gives the synth compressor of the settings while it is on', () => {
    const compressor: Compressor | undefined = toCompressor(settings);

    expect(compressor).toStrictEqual({
      threshold: 0.3,
      ratio: 8,
      attack: 0.02,
      release: 0.2,
      makeupGain: 2,
    });
  });

  it('gives none while it is off', () => {
    expect(toCompressor({...settings, active: false})).toBeUndefined();
  });
});

describe('compressorWithinLimits', () => {
  it('pulls every number into its range and keeps the switch', () => {
    expect(
      compressorWithinLimits({
        active: true,
        threshold: 2,
        ratio: 0,
        attack: 3,
        release: -1,
        makeupGain: 11,
      }),
    ).toStrictEqual({
      active: true,
      threshold: 1,
      ratio: 1,
      attack: 1,
      release: 0,
      makeupGain: 10,
    });
  });
});
