import {noiseLevel} from '../noise/noise-level.ts';
import type {Signal} from '../signals/signal.ts';
import {sawtoothWave} from '../waveforms/sawtooth-wave.ts';
import {sineWave} from '../waveforms/sine-wave.ts';
import {squareWave} from '../waveforms/square-wave.ts';
import {triangleWave} from '../waveforms/triangle-wave.ts';
import type {Cycles} from './cycles.ts';

export const Wave = {
  Sine: 'sine',
  Triangle: 'triangle',
  Sawtooth: 'sawtooth',
  Square: 'square',
  Noise: 'noise',
} as const;

export type Wave = (typeof Wave)[keyof typeof Wave];

export type Oscillator = {
  wave: Wave;
  cycles: Cycles;
  phase: number;
  duty: number;
  seed: number;
  amplitude: number;
};

type WaveShape = (phase: number, duty: number) => number;

type PeriodicWave = Exclude<Wave, typeof Wave.Noise>;

const waveShapes: Record<PeriodicWave, WaveShape> = {
  [Wave.Sine]: sineWave,
  [Wave.Triangle]: triangleWave,
  [Wave.Sawtooth]: sawtoothWave,
  [Wave.Square]: squareWave,
};

function wrapToCycle(cycles: number): number {
  return cycles - Math.floor(cycles);
}

// A new random level each cycle, held until the next: the frequency sets the pitch of the noise, as on old arcade sound chips.
function noise(config: Oscillator): Signal {
  return (seconds: number): number =>
    config.amplitude *
    noiseLevel(config.seed, Math.floor(config.cycles(seconds)));
}

export function oscillator(config: Oscillator): Signal {
  if (config.wave === Wave.Noise) {
    return noise(config);
  }

  const shape: WaveShape = waveShapes[config.wave];

  return (seconds: number): number =>
    config.amplitude *
    shape(wrapToCycle(config.cycles(seconds) + config.phase), config.duty);
}
