import {
  type Adsr,
  adsrEnvelope,
  adsrSeconds,
} from '../envelopes/adsr-envelope.ts';
import {type Oscillator, oscillator} from '../oscillators/oscillator.ts';
import type {Signal} from '../signals/signal.ts';

export type Sound = {
  oscillator: Oscillator;
  envelope: Adsr;
};

export function renderSound(sound: Sound, sampleRate: number): Float32Array {
  const tone: Signal = oscillator(sound.oscillator);
  const level: Signal = adsrEnvelope(sound.envelope);
  // Rounded, as 0.1 s + 0.2 s at 44 100 Hz comes out a hair above 13 230.
  const sampleCount: number = Math.round(
    adsrSeconds(sound.envelope) * sampleRate,
  );

  return Float32Array.from(
    {length: sampleCount},
    (_: unknown, index: number) => {
      const seconds: number = index / sampleRate;
      return tone(seconds) * level(seconds);
    },
  );
}
