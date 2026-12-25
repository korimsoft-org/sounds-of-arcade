import {Wave} from 'sounds-of-arcade-synth';
import {displayedNumber} from '../number-field/displayed-number.ts';
import type {OscillatorSettings} from './settings.ts';
import {waveNames} from './wave-names.ts';

// Only the values the picked wave uses: the phase shifts every wave but the noise, the duty shapes only the square, the seed only the noise.
function additionalWaveParameters(settings: OscillatorSettings): string[] {
  const phase: string = `Phase: ${displayedNumber(settings.phase)}`;

  switch (settings.wave) {
    case Wave.Square:
      return [phase, `Duty: ${displayedNumber(settings.duty)}`];
    case Wave.Noise:
      return [`Seed: ${displayedNumber(settings.seed)}`];
    default:
      return [phase];
  }
}

export function oscillatorSummary(settings: OscillatorSettings): string[] {
  return [
    `Wave: ${waveNames[settings.wave]}`,
    `Freq: ${displayedNumber(settings.frequency)} Hz`,
    `Amp: ${displayedNumber(settings.amplitude)}`,
    ...additionalWaveParameters(settings),
    `Length: ${displayedNumber(settings.length)} s`,
  ];
}
