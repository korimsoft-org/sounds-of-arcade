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
} as const;

export type Wave = (typeof Wave)[keyof typeof Wave];

export type Oscillator = {
  wave: Wave;
  cycles: Cycles;
  phase: number;
  duty: number;
  amplitude: number;
};

type WaveShape = (phase: number, duty: number) => number;

const waveShapes: Record<Wave, WaveShape> = {
  [Wave.Sine]: sineWave,
  [Wave.Triangle]: triangleWave,
  [Wave.Sawtooth]: sawtoothWave,
  [Wave.Square]: squareWave,
};

function wrapToCycle(cycles: number): number {
  return cycles - Math.floor(cycles);
}

export function oscillator(config: Oscillator): Signal {
  const shape: WaveShape = waveShapes[config.wave];

  return (seconds: number): number =>
    config.amplitude *
    shape(wrapToCycle(config.cycles(seconds) + config.phase), config.duty);
}
