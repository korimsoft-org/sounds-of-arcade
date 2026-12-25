import {describe, expect, it} from '@jest/globals';
import {
  compressorSlice,
  compressorSwitched,
  compressorValueSet,
} from './compressorSlice.ts';
import {CompressorField, type CompressorSettings} from './settings.ts';

const switchedOff: CompressorSettings = {
  active: false,
  threshold: 0.3,
  ratio: 8,
  attack: 0.02,
  release: 0.2,
  makeupGain: 2,
};

describe('compressorSlice', () => {
  it('opens switched off, at threshold 0.5, ratio 4, attack 0.005 s, release 0.1 s and makeup gain 1', () => {
    expect(compressorSlice.reducer(undefined, {type: 'init'})).toStrictEqual({
      active: false,
      threshold: 0.5,
      ratio: 4,
      attack: 0.005,
      release: 0.1,
      makeupGain: 1,
    });
  });

  it('switches on and keeps its values', () => {
    expect(
      compressorSlice.reducer(switchedOff, compressorSwitched(true)),
    ).toStrictEqual({...switchedOff, active: true});
  });

  it('sets the value of the named field within its range: ratio 30 gives 20', () => {
    expect(
      compressorSlice.reducer(
        switchedOff,
        compressorValueSet({field: CompressorField.Ratio, value: 30}),
      ),
    ).toStrictEqual({...switchedOff, ratio: 20});
  });
});
