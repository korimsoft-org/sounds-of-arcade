import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {
  amplitudeSet,
  dutySet,
  frequencySet,
  lowerBoundSet,
  oscillatorSlice,
  phaseSet,
  seedSet,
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

  it('pulls amplitude, phase and duty into 0 to 1', () => {
    const settings: OscillatorSettings = [
      amplitudeSet(2),
      phaseSet(-1),
      dutySet(1.5),
    ].reduce(reduce, initialSettings);

    expect([settings.amplitude, settings.phase, settings.duty]).toStrictEqual([
      1, 0, 1,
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

  it('sets the seed, rounded to a whole number: 7.6 gives 8', () => {
    expect(reduce(initialSettings, seedSet(7.6)).seed).toBe(8);
  });
});
