import {
  type Cycles,
  type Oscillator,
  type Signal,
  oscillator,
} from 'sounds-of-arcade-synth';

export type WaveShape = Omit<Oscillator, 'cycles'>;

const plottedCycles = 2;
const sampleCount = 401;

// The plot counts in cycles rather than seconds, so the frequency cannot change it.
const cyclesAsTime: Cycles = (cycles: number): number => cycles;

export function twoCycles(shape: WaveShape): number[] {
  const signal: Signal = oscillator({...shape, cycles: cyclesAsTime});

  return Array.from(
    {length: sampleCount},
    (_: unknown, index: number): number =>
      signal((index / (sampleCount - 1)) * plottedCycles),
  );
}
