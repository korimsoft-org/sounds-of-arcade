import {describe, expect, it} from '@jest/globals';
import {
  type Oscillator,
  type Signal,
  Wave,
  bendLimits,
  frequencySlide,
  oscillator,
} from 'sounds-of-arcade-synth';
import {
  type OscillatorSettings,
  initialSettings,
  oscillatorWithinLimits,
  toOscillator,
  withAmplitude,
  withDuty,
  withFrequency,
  withLength,
  withLowerBound,
  withPhase,
  withSeed,
  withSlideAdded,
  withSlideBend,
  withSlideFrequency,
  withSlideRemoved,
  withSlideSeconds,
  withUpperBound,
} from './settings.ts';

const sineAt440: OscillatorSettings = {
  wave: Wave.Sine,
  frequency: 440,
  range: {lower: 100, upper: 4000},
  amplitude: 1,
  phase: 0,
  duty: 0.5,
  seed: 1,
  length: 0.5,
  slide: {frequency: 110, seconds: 0.1, bend: 1},
};

const steadyAt440: OscillatorSettings = {...sineAt440, slide: null};

describe('initialSettings', () => {
  it('is a sine at 440 Hz, amplitude 1, phase 0, duty 0.5, seed 1, length 0.5 s, bounded from 20 Hz to 4000 Hz, without a pitch slide', () => {
    expect(initialSettings).toStrictEqual({
      wave: Wave.Sine,
      frequency: 440,
      range: {lower: 20, upper: 4000},
      amplitude: 1,
      phase: 0,
      duty: 0.5,
      seed: 1,
      length: 0.5,
      slide: null,
    });
  });
});

describe('withFrequency', () => {
  it.each([
    {hertz: 1000, expected: 1000},
    {hertz: 5000, expected: 4000},
    {hertz: 5, expected: 100},
  ])(
    'sets $expected Hz when given $hertz Hz, within the bounds of 100 Hz to 4000 Hz',
    ({hertz, expected}: {hertz: number; expected: number}) => {
      expect(withFrequency(sineAt440, hertz).frequency).toBe(expected);
    },
  );
});

describe('withUpperBound', () => {
  it('pulls 440 Hz down to 300 Hz when the upper bound is set to 300 Hz', () => {
    const settings: OscillatorSettings = withUpperBound(sineAt440, 300);

    expect([settings.range.upper, settings.frequency]).toStrictEqual([
      300, 300,
    ]);
  });

  it('pulls a slide to 1000 Hz down to 300 Hz when the upper bound is set to 300 Hz', () => {
    const slidingTo1000: OscillatorSettings = withSlideFrequency(
      sineAt440,
      1000,
    );

    expect(withUpperBound(slidingTo1000, 300).slide?.frequency).toBe(300);
  });

  it('keeps 440 Hz when the upper bound is raised to 10 kHz', () => {
    expect(withUpperBound(sineAt440, 10000).frequency).toBe(440);
  });

  it.each([
    {hertz: 30000, expected: 20000},
    {hertz: 10, expected: 100},
  ])(
    'sets the upper bound to $expected Hz when given $hertz Hz, between the lower bound of 100 Hz and 20 kHz',
    ({hertz, expected}: {hertz: number; expected: number}) => {
      expect(withUpperBound(sineAt440, hertz).range.upper).toBe(expected);
    },
  );
});

describe('withLowerBound', () => {
  it('pulls 440 Hz up to 500 Hz when the lower bound is set to 500 Hz', () => {
    const settings: OscillatorSettings = withLowerBound(sineAt440, 500);

    expect([settings.range.lower, settings.frequency]).toStrictEqual([
      500, 500,
    ]);
  });

  it('pulls a slide to 110 Hz up to 200 Hz when the lower bound is set to 200 Hz', () => {
    expect(withLowerBound(sineAt440, 200).slide?.frequency).toBe(200);
  });

  it.each([
    {hertz: 5, expected: 20},
    {hertz: 9000, expected: 4000},
  ])(
    'sets the lower bound to $expected Hz when given $hertz Hz, between 20 Hz and the upper bound of 4000 Hz',
    ({hertz, expected}: {hertz: number; expected: number}) => {
      expect(withLowerBound(sineAt440, hertz).range.lower).toBe(expected);
    },
  );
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
    {unitValue: 0.25, expected: 0.25},
    {unitValue: 3, expected: 1},
    {unitValue: -0.5, expected: 0},
  ])(
    'sets $expected when given $unitValue',
    ({unitValue, expected}: {unitValue: number; expected: number}) => {
      expect(setter(sineAt440, unitValue)[field]).toBe(expected);
    },
  );
});

describe('withSeed', () => {
  it.each([
    {seed: 42, expected: 42},
    {seed: 2.5, expected: 3},
    {seed: 2.4, expected: 2},
    {seed: -3, expected: 0},
    {seed: 12000, expected: 9999},
  ])(
    'sets $expected when given $seed',
    ({seed, expected}: {seed: number; expected: number}) => {
      expect(withSeed(sineAt440, seed).seed).toBe(expected);
    },
  );
});

describe('withLength', () => {
  it.each([
    {seconds: 1.5, expected: 1.5},
    {seconds: 9, expected: 5},
    {seconds: -2, expected: 0},
  ])(
    'sets the length to $expected s when given $seconds s',
    ({seconds, expected}: {seconds: number; expected: number}) => {
      expect(withLength(sineAt440, seconds).length).toBe(expected);
    },
  );
});

describe('withSlideAdded', () => {
  it('adds a slide to 110 Hz over 0.1 s with bend 1', () => {
    expect(withSlideAdded(steadyAt440).slide).toStrictEqual({
      frequency: 110,
      seconds: 0.1,
      bend: 1,
    });
  });

  it('slides to the nearest bound when 110 Hz is outside the bounds: 200 Hz for 200 Hz to 4000 Hz', () => {
    expect(
      withSlideAdded({...steadyAt440, range: {lower: 200, upper: 4000}}).slide
        ?.frequency,
    ).toBe(200);
  });

  it('keeps the slide that is there', () => {
    const slidingTo55: OscillatorSettings = {
      ...sineAt440,
      slide: {frequency: 55, seconds: 0.08, bend: 0},
    };

    expect(withSlideAdded(slidingTo55)).toBe(slidingTo55);
  });
});

describe('withSlideRemoved', () => {
  it('takes the slide away and keeps the rest', () => {
    expect(withSlideRemoved(sineAt440)).toStrictEqual(steadyAt440);
  });
});

describe('withSlideFrequency', () => {
  it.each([
    {hertz: 600, expected: 600},
    {hertz: 9000, expected: 4000},
    {hertz: 5, expected: 100},
  ])(
    'slides to $expected Hz when given $hertz Hz, within the bounds of 100 Hz to 4000 Hz',
    ({hertz, expected}: {hertz: number; expected: number}) => {
      expect(withSlideFrequency(sineAt440, hertz).slide?.frequency).toBe(
        expected,
      );
    },
  );
});

describe('a change to a slide that is not there', () => {
  it.each([
    {name: 'target', change: withSlideFrequency},
    {name: 'time', change: withSlideSeconds},
    {name: 'bend', change: withSlideBend},
  ])('adds no slide when its $name is set', ({change}) => {
    expect(change(steadyAt440, 1)).toBe(steadyAt440);
  });
});

describe('withSlideSeconds', () => {
  it.each([
    {seconds: 0.3, expected: 0.3},
    {seconds: 8, expected: 5},
    {seconds: -1, expected: 0},
  ])(
    'slides over $expected s when given $seconds s',
    ({seconds, expected}: {seconds: number; expected: number}) => {
      expect(withSlideSeconds(sineAt440, seconds).slide?.seconds).toBe(
        expected,
      );
    },
  );
});

describe('withSlideBend', () => {
  it.each([
    {bend: -0.4, expected: -0.4},
    {bend: 2, expected: 1},
    {bend: -3, expected: -1},
  ])(
    'bends the slide by $expected when given $bend',
    ({bend, expected}: {bend: number; expected: number}) => {
      expect(withSlideBend(sineAt440, bend).slide?.bend).toBe(expected);
    },
  );
});

describe('toOscillator', () => {
  it('makes a synth oscillator that plays the settings: a 1 Hz sine with phase 0.25 and amplitude 0.5 gives 0.5 at t = 0', () => {
    const synthOscillator: Oscillator = toOscillator({
      ...sineAt440,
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
        ...withFrequency(steadyAt440, 100),
        wave: Wave.Sawtooth,
      }),
    );

    expect(signal(0.005)).toBeCloseTo(0);
  });

  it('passes the seed on: noise with seed 5 gives the same levels as a synth noise with seed 5', () => {
    const noiseSettings: OscillatorSettings = {
      ...withSeed(steadyAt440, 5),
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

  it('slides the pitch: from 440 Hz to 110 Hz over 0.1 s with bend 1, as the synth slides it', () => {
    const times: number[] = [0, 0.03, 0.07, 0.15];

    expect(times.map(oscillator(toOscillator(sineAt440)))).toStrictEqual(
      times.map(
        oscillator({
          ...toOscillator(sineAt440),
          cycles: frequencySlide({from: 440, to: 110, seconds: 0.1, bend: 1}),
        }),
      ),
    );
  });

  it('stays at 440 Hz without a slide: a 440 Hz sine is back at 0 after 1/440 s', () => {
    expect(oscillator(toOscillator(steadyAt440))(1 / 440)).toBeCloseTo(0, 9);
  });
});

describe('oscillatorWithinLimits', () => {
  it('pulls the bounds into 20 to 20 000 Hz, both frequencies into the bounds, and every other number into its range', () => {
    expect(
      oscillatorWithinLimits({
        wave: Wave.Noise,
        frequency: 5,
        range: {lower: 10, upper: 30000},
        amplitude: 2,
        phase: -1,
        duty: 2,
        seed: 10000.4,
        length: 6,
        slide: {frequency: 25000, seconds: 6, bend: 1000},
      }),
    ).toStrictEqual({
      wave: Wave.Noise,
      frequency: 20,
      range: {lower: 20, upper: 20000},
      amplitude: 1,
      phase: 0,
      duty: 1,
      seed: 9999,
      length: 5,
      slide: {
        frequency: 20000,
        seconds: 5,
        bend: bendLimits.upper,
      },
    });
  });
});
