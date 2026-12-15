import {roundTo} from 'korimsoft-korimath';
import {
  type Cycles,
  type Oscillator,
  type Signal,
  oscillator,
} from 'sounds-of-arcade-synth';

export type WaveShape = Omit<Oscillator, 'cycles'>;

const plottedCycles = 2;
const sampleCount = 401;

export const plotSize = {width: 100, height: 80} as const;

// ±1 reaches 3 of the screen's 8 grid rows above and below the centre line.
const unitHeight = (plotSize.height * 3) / 8;

// 0.01 of the plot's 100 units is well under a pixel, and the points stay short.
const coordinateDecimals = 2;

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

export function toPolylinePoints(samples: number[]): string {
  const step: number = plotSize.width / (samples.length - 1);

  return samples
    .map((sample: number, index: number): string => {
      const x: number = roundTo(index * step, coordinateDecimals);
      const y: number = roundTo(
        plotSize.height / 2 - sample * unitHeight,
        coordinateDecimals,
      );

      return `${x},${y}`;
    })
    .join(' ');
}
