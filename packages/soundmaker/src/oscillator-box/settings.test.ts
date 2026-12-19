import {describe, expect, it} from '@jest/globals';
import {
  type Oscillator,
  type Signal,
  Wave,
  oscillator,
} from 'sounds-of-arcade-synth';
import {
  type OscillatorSettings,
  initialSettings,
  toOscillator,
  withAmplitude,
  withDuty,
  withFrequency,
  withLowerBound,
  withPhase,
  withSeed,
  withUpperBound,
} from './settings.ts';

describe('initialSettings', () => {
  it('is a sine at 440 Hz, amplitude 1, phase 0, duty 0.5, seed 1, bounded from 20 Hz to 4000 Hz', () => {
    expect(initialSettings).toStrictEqual({
      wave: Wave.Sine,
      frequency: 440,
      range: {lower: 20, upper: 4000},
      amplitude: 1,
      phase: 0,
      duty: 0.5,
      seed: 1,
    });
  });
});

describe('withFrequency', () => {
  it('sets a frequency within the bounds', () => {
    expect(withFrequency(initialSettings, 1000).frequency).toBe(1000);
  });

  it('pulls a frequency above the upper bound down to it', () => {
    expect(withFrequency(initialSettings, 5000).frequency).toBe(4000);
  });

  it('pulls a frequency below the lower bound up to it', () => {
    expect(withFrequency(initialSettings, 5).frequency).toBe(20);
  });
});

describe('withUpperBound', () => {
  it('pulls 440 Hz down to 300 Hz when the upper bound is set to 300 Hz', () => {
    const settings: OscillatorSettings = withUpperBound(initialSettings, 300);

    expect([settings.range.upper, settings.frequency]).toStrictEqual([
      300, 300,
    ]);
  });

  it('keeps the frequency when it stays within the new bounds', () => {
    expect(withUpperBound(initialSettings, 10000).frequency).toBe(440);
  });

  it('goes no higher than 20 kHz', () => {
    expect(withUpperBound(initialSettings, 30000).range.upper).toBe(20000);
  });

  it('goes no lower than the lower bound', () => {
    expect(withUpperBound(initialSettings, 10).range.upper).toBe(20);
  });
});

describe('withLowerBound', () => {
  it('pulls 440 Hz up to 500 Hz when the lower bound is set to 500 Hz', () => {
    const settings: OscillatorSettings = withLowerBound(initialSettings, 500);

    expect([settings.range.lower, settings.frequency]).toStrictEqual([
      500, 500,
    ]);
  });

  it('goes no lower than 20 Hz', () => {
    expect(withLowerBound(initialSettings, 5).range.lower).toBe(20);
  });

  it('goes no higher than the upper bound', () => {
    expect(withLowerBound(initialSettings, 9000).range.lower).toBe(4000);
  });
});

type UnitSetter = {
  name: string;
  setter: (settings: OscillatorSettings, value: number) => OscillatorSettings;
  field: 'amplitude' | 'phase' | 'duty';
};

describe.each<UnitSetter>([
  {name: 'withAmplitude', setter: withAmplitude, field: 'amplitude'},
  {name: 'withPhase', setter: withPhase, field: 'phase'},
  {name: 'withDuty', setter: withDuty, field: 'duty'},
])('$name', ({setter, field}: UnitSetter) => {
  it.each([
    {given: 0.25, expected: 0.25},
    {given: 3, expected: 1},
    {given: -0.5, expected: 0},
  ])(
    'sets $expected when given $given',
    ({given, expected}: {given: number; expected: number}) => {
      expect(setter(initialSettings, given)[field]).toBe(expected);
    },
  );
});

describe('withSeed', () => {
  it.each([
    {given: 42, expected: 42},
    {given: 2.5, expected: 3},
    {given: 2.4, expected: 2},
    {given: -3, expected: 0},
    {given: 12000, expected: 9999},
  ])(
    'sets $expected when given $given',
    ({given, expected}: {given: number; expected: number}) => {
      expect(withSeed(initialSettings, given).seed).toBe(expected);
    },
  );
});

describe('toOscillator', () => {
  it('makes a synth oscillator that plays the settings: a 1 Hz sine with phase 0.25 and amplitude 0.5 gives 0.5 at t = 0', () => {
    const synthOscillator: Oscillator = toOscillator({
      ...initialSettings,
      frequency: 1,
      phase: 0.25,
      amplitude: 0.5,
    });
    const signal: Signal = oscillator(synthOscillator);

    expect(signal(0)).toBe(0.5);
  });

  it('runs at the set frequency: a 100 Hz sawtooth is halfway through its cycle at 5 ms', () => {
    const signal: Signal = oscillator(
      toOscillator({
        ...withFrequency(initialSettings, 100),
        wave: Wave.Sawtooth,
      }),
    );

    expect(signal(0.005)).toBeCloseTo(0);
  });

  it('passes the seed on: noise with seed 5 gives the same levels as a synth noise with seed 5', () => {
    const noiseSettings: OscillatorSettings = {
      ...withSeed(initialSettings, 5),
      wave: Wave.Noise,
    };
    const times: number[] = [0, 0.01, 0.02];

    expect(times.map(oscillator(toOscillator(noiseSettings)))).toStrictEqual(
      times.map(
        oscillator({
          wave: Wave.Noise,
          cycles: (seconds: number): number => 440 * seconds,
          phase: 0,
          duty: 0.5,
          seed: 5,
          amplitude: 1,
        }),
      ),
    );
  });
});
