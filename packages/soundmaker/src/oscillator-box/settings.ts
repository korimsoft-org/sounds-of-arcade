import {type Interval, clamp} from 'korimsoft-korimath';
import {
  type Cycles,
  type Oscillator,
  Wave,
  bendLimits,
  constantFrequency,
  frequencySlide,
} from 'sounds-of-arcade-synth';

export type PitchSlide = {
  frequency: number;
  seconds: number;
  bend: number;
};

export type OscillatorSettings = {
  wave: Wave;
  frequency: number;
  range: Interval;
  amplitude: number;
  phase: number;
  duty: number;
  seed: number;
  // Seconds the tone is held; an envelope's release rings on after it.
  length: number;
  // Null while the row has no pitch box.
  slide: PitchSlide | null;
};

export const audibleLimits: Interval = {lower: 20, upper: 20000};

export const unitLimits: Interval = {lower: 0, upper: 1};

export const seedLimits: Interval = {lower: 0, upper: 9999};

export const lengthLimits: Interval = {lower: 0, upper: 5};

export const slideSecondsLimits: Interval = {lower: 0, upper: 5};

const initialSlide: PitchSlide = {frequency: 110, seconds: 0.1, bend: 1};

export const initialSettings: OscillatorSettings = {
  wave: Wave.Sine,
  frequency: 440,
  range: {lower: audibleLimits.lower, upper: 4000},
  amplitude: 1,
  phase: 0,
  duty: 0.5,
  seed: 1,
  length: 0.5,
  slide: null,
};

export function withFrequency(
  settings: OscillatorSettings,
  hertz: number,
): OscillatorSettings {
  return {
    ...settings,
    frequency: clamp(hertz, settings.range.lower, settings.range.upper),
  };
}

function withSlide(
  settings: OscillatorSettings,
  changes: Partial<PitchSlide>,
): OscillatorSettings {
  return settings.slide === null
    ? settings
    : {...settings, slide: {...settings.slide, ...changes}};
}

export function withSlideFrequency(
  settings: OscillatorSettings,
  hertz: number,
): OscillatorSettings {
  return withSlide(settings, {
    frequency: clamp(hertz, settings.range.lower, settings.range.upper),
  });
}

function withRange(
  settings: OscillatorSettings,
  range: Interval,
): OscillatorSettings {
  const ranged: OscillatorSettings = {...settings, range};

  return withSlideWithinLimits(withFrequency(ranged, settings.frequency));
}

export function withLowerBound(
  settings: OscillatorSettings,
  hertz: number,
): OscillatorSettings {
  const lower: number = clamp(hertz, audibleLimits.lower, settings.range.upper);

  return withRange(settings, {...settings.range, lower});
}

export function withUpperBound(
  settings: OscillatorSettings,
  hertz: number,
): OscillatorSettings {
  const upper: number = clamp(hertz, settings.range.lower, audibleLimits.upper);

  return withRange(settings, {...settings.range, upper});
}

export function withAmplitude(
  settings: OscillatorSettings,
  amplitude: number,
): OscillatorSettings {
  return {
    ...settings,
    amplitude: clamp(amplitude, unitLimits.lower, unitLimits.upper),
  };
}

export function withPhase(
  settings: OscillatorSettings,
  cycles: number,
): OscillatorSettings {
  return {
    ...settings,
    phase: clamp(cycles, unitLimits.lower, unitLimits.upper),
  };
}

export function withDuty(
  settings: OscillatorSettings,
  duty: number,
): OscillatorSettings {
  return {...settings, duty: clamp(duty, unitLimits.lower, unitLimits.upper)};
}

export function withSeed(
  settings: OscillatorSettings,
  seed: number,
): OscillatorSettings {
  return {
    ...settings,
    seed: clamp(Math.round(seed), seedLimits.lower, seedLimits.upper),
  };
}

export function withLength(
  settings: OscillatorSettings,
  seconds: number,
): OscillatorSettings {
  return {
    ...settings,
    length: clamp(seconds, lengthLimits.lower, lengthLimits.upper),
  };
}

export function withSlideSeconds(
  settings: OscillatorSettings,
  seconds: number,
): OscillatorSettings {
  return withSlide(settings, {
    seconds: clamp(seconds, slideSecondsLimits.lower, slideSecondsLimits.upper),
  });
}

export function withSlideBend(
  settings: OscillatorSettings,
  bend: number,
): OscillatorSettings {
  return withSlide(settings, {
    bend: clamp(bend, bendLimits.lower, bendLimits.upper),
  });
}

function withSlideWithinLimits(
  settings: OscillatorSettings,
): OscillatorSettings {
  if (settings.slide === null) {
    return settings;
  }
  const {frequency, seconds, bend}: PitchSlide = settings.slide;

  return withSlideBend(
    withSlideSeconds(withSlideFrequency(settings, frequency), seconds),
    bend,
  );
}

export function withSlideAdded(
  settings: OscillatorSettings,
): OscillatorSettings {
  return settings.slide === null
    ? withSlideWithinLimits({...settings, slide: initialSlide})
    : settings;
}

export function withSlideRemoved(
  settings: OscillatorSettings,
): OscillatorSettings {
  return {...settings, slide: null};
}

function withinAudibleLimits(hertz: number): number {
  return clamp(hertz, audibleLimits.lower, audibleLimits.upper);
}

export function oscillatorWithinLimits(
  settings: OscillatorSettings,
): OscillatorSettings {
  const {amplitude, phase, duty, seed, length}: OscillatorSettings = settings;
  const ranged: OscillatorSettings = withRange(settings, {
    lower: withinAudibleLimits(settings.range.lower),
    upper: withinAudibleLimits(settings.range.upper),
  });
  const shaped: OscillatorSettings = withDuty(
    withPhase(withAmplitude(ranged, amplitude), phase),
    duty,
  );

  return withLength(withSeed(shaped, seed), length);
}

function toCycles(settings: OscillatorSettings): Cycles {
  if (settings.slide === null) {
    return constantFrequency(settings.frequency);
  }
  return frequencySlide({
    from: settings.frequency,
    to: settings.slide.frequency,
    seconds: settings.slide.seconds,
    bend: settings.slide.bend,
  });
}

export function toOscillator(settings: OscillatorSettings): Oscillator {
  return {
    wave: settings.wave,
    cycles: toCycles(settings),
    phase: settings.phase,
    duty: settings.duty,
    seed: settings.seed,
    amplitude: settings.amplitude,
  };
}
