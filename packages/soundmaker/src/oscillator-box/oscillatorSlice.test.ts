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
  slideBendSet,
  slideFrequencySet,
  slideSecondsSet,
  slideSwitched,
  upperBoundSet,
  wavePicked,
} from './oscillatorSlice.ts';
import {type OscillatorSettings, initialSettings} from './settings.ts';

const reduce: typeof oscillatorSlice.reducer = oscillatorSlice.reducer;

const sineAt440: OscillatorSettings = {
  wave: Wave.Sine,
  frequency: 440,
  range: {lower: 20, upper: 4000},
  amplitude: 1,
  phase: 0,
  duty: 0.5,
  seed: 1,
  slide: {active: false, frequency: 110, seconds: 0.1, bend: 1},
};

describe('oscillatorSlice', () => {
  it('starts with the initial settings', () => {
    expect(reduce(undefined, {type: 'unknown'})).toStrictEqual(initialSettings);
  });

  it('picks the wave', () => {
    expect(reduce(sineAt440, wavePicked(Wave.Square)).wave).toBe(Wave.Square);
  });

  it('pulls 9000 Hz down to the upper bound of 4000 Hz', () => {
    expect(reduce(sineAt440, frequencySet(9000)).frequency).toBe(4000);
  });

  it('pulls 440 Hz to 300 Hz when the upper bound is set to 300 Hz', () => {
    const settings: OscillatorSettings = reduce(sineAt440, upperBoundSet(300));

    expect([settings.range.upper, settings.frequency]).toStrictEqual([
      300, 300,
    ]);
  });

  it('pulls 440 Hz up to a lower bound raised to 1000 Hz', () => {
    const settings: OscillatorSettings = reduce(sineAt440, lowerBoundSet(1000));

    expect([settings.range.lower, settings.frequency]).toStrictEqual([
      1000, 1000,
    ]);
  });

  it('pulls amplitude, phase and duty into 0 to 1', () => {
    const settings: OscillatorSettings = [
      amplitudeSet(2),
      phaseSet(-1),
      dutySet(1.5),
    ].reduce(reduce, sineAt440);

    expect([settings.amplitude, settings.phase, settings.duty]).toStrictEqual([
      1, 0, 1,
    ]);
  });

  it('sets amplitude, phase and duty', () => {
    const settings: OscillatorSettings = [
      amplitudeSet(0.5),
      phaseSet(0.25),
      dutySet(0.125),
    ].reduce(reduce, sineAt440);

    expect([settings.amplitude, settings.phase, settings.duty]).toStrictEqual([
      0.5, 0.25, 0.125,
    ]);
  });

  it('sets the seed, rounded to a whole number: 7.6 gives 8', () => {
    expect(reduce(sineAt440, seedSet(7.6)).seed).toBe(8);
  });

  it('switches the slide on and sets where to, how long and how bent it slides', () => {
    const settings: OscillatorSettings = [
      slideSwitched(true),
      slideFrequencySet(55),
      slideSecondsSet(0.08),
      slideBendSet(0.6),
    ].reduce(reduce, sineAt440);

    expect(settings.slide).toStrictEqual({
      active: true,
      frequency: 55,
      seconds: 0.08,
      bend: 0.6,
    });
  });

  it('pulls a slide to 9000 Hz down to the upper bound of 4000 Hz', () => {
    expect(reduce(sineAt440, slideFrequencySet(9000)).slide.frequency).toBe(
      4000,
    );
  });
});
