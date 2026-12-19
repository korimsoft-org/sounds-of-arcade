import {
  type Cycles,
  type Oscillator,
  type Signal,
  Wave,
  oscillator,
} from 'sounds-of-arcade-synth';

export type WaveShape = Omit<Oscillator, 'cycles'>;

const plottedCycles = 2;
// Two cycles of the noise are only two flat steps: 32 show that it is noise.
const plottedNoiseSteps = 32;
const sampleCount = 401;

// The plot counts in cycles rather than seconds, so the frequency cannot change it.
const cyclesAsTime: Cycles = (cycles: number): number => cycles;

function cyclesOnPlot(wave: Wave): number {
  return wave === Wave.Noise ? plottedNoiseSteps : plottedCycles;
}

export function waveformLabel(wave: Wave): string {
  return wave === Wave.Noise
    ? `${plottedNoiseSteps} steps of the oscillator noise`
    : 'Two cycles of the oscillator wave';
}

export function plottedWave(shape: WaveShape): number[] {
  const signal: Signal = oscillator({...shape, cycles: cyclesAsTime});
  const cycles: number = cyclesOnPlot(shape.wave);

  return Array.from(
    {length: sampleCount},
    (_: unknown, index: number): number =>
      signal((index / (sampleCount - 1)) * cycles),
  );
}
