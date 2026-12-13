import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {FrequencyScale} from './frequency-scale.ts';
import {
  amplitudeSet,
  dutySet,
  frequencySet,
  lowerBoundSet,
  oscillatorSlice,
  phaseSet,
  scaleSet,
  upperBoundSet,
  wavePicked,
} from './oscillatorSlice.ts';
import {type OscillatorSettings, initialSettings} from './settings.ts';

const reduce: typeof oscillatorSlice.reducer = oscillatorSlice.reducer;

describe('oscillatorSlice', () => {
  it('starts with the initial settings', () => {
    expect(reduce(undefined, {type: 'unknown'})).toStrictEqual(initialSettings);
  });

  it('picks the wave', () => {
    expect(reduce(initialSettings, wavePicked(Wave.Square)).wave).toBe(
      Wave.Square,
    );
  });

  it('pulls a frequency outside the bounds to the nearest bound', () => {
    expect(reduce(initialSettings, frequencySet(9000)).frequency).toBe(4000);
  });

  it('switches the scale without changing the frequency', () => {
    const settings: OscillatorSettings = reduce(
      initialSettings,
      scaleSet(FrequencyScale.Linear),
    );

    expect([settings.range.scale, settings.frequency]).toStrictEqual([
      FrequencyScale.Linear,
      440,
    ]);
  });

  it('pulls 440 Hz to 300 Hz when the upper bound is set to 300 Hz', () => {
    const settings: OscillatorSettings = reduce(
      initialSettings,
      upperBoundSet(300),
    );

    expect([settings.range.upper, settings.frequency]).toStrictEqual([
      300, 300,
    ]);
  });

  it('pulls the frequency up to a raised lower bound', () => {
    const settings: OscillatorSettings = reduce(
      initialSettings,
      lowerBoundSet(1000),
    );

    expect([settings.range.lower, settings.frequency]).toStrictEqual([
      1000, 1000,
    ]);
  });

  it('sets amplitude, phase and duty', () => {
    const settings: OscillatorSettings = [
      amplitudeSet(0.5),
      phaseSet(0.25),
      dutySet(0.125),
    ].reduce(reduce, initialSettings);

    expect([settings.amplitude, settings.phase, settings.duty]).toStrictEqual([
      0.5, 0.25, 0.125,
    ]);
  });
});
