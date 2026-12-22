import {type Compressor, compress} from '../compressors/compressor.ts';
import {
  type Adsr,
  adsrEnvelope,
  adsrSeconds,
} from '../envelopes/adsr-envelope.ts';
import {type Oscillator, oscillator} from '../oscillators/oscillator.ts';
import type {Signal} from '../signals/signal.ts';

export type Voice = {
  oscillator: Oscillator;
  envelope: Adsr;
  level: number;
  delay: number;
};

export type Sound = {
  voices: Voice[];
  masterLevel: number;
  compressor?: Compressor;
};

function voiceSignal(voice: Voice): Signal {
  const tone: Signal = oscillator(voice.oscillator);
  const envelope: Signal = adsrEnvelope(voice.envelope);
  const delay: number = Math.max(voice.delay, 0);

  return (seconds: number): number => {
    if (seconds < delay) {
      return 0;
    }
    const voiceSeconds: number = seconds - delay;
    return tone(voiceSeconds) * envelope(voiceSeconds) * voice.level;
  };
}

function voiceEnd(voice: Voice): number {
  return Math.max(voice.delay, 0) + adsrSeconds(voice.envelope);
}

function mixVoices(sound: Sound, sampleRate: number): Float32Array {
  const voices: Signal[] = sound.voices.map(voiceSignal);
  const seconds: number = Math.max(0, ...sound.voices.map(voiceEnd));
  // Rounded, as 0.1 s + 0.2 s at 44 100 Hz comes out a hair above 13 230.
  const sampleCount: number = Math.round(seconds * sampleRate);

  return Float32Array.from(
    {length: sampleCount},
    (_: unknown, index: number) => {
      const time: number = index / sampleRate;
      const sum: number = voices.reduce(
        (total: number, voice: Signal) => total + voice(time),
        0,
      );
      return sum * sound.masterLevel;
    },
  );
}

export function renderSound(sound: Sound, sampleRate: number): Float32Array {
  const mix: Float32Array = mixVoices(sound, sampleRate);

  return sound.compressor === undefined
    ? mix
    : compress(mix, sound.compressor, sampleRate);
}
