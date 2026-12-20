import type {Stage} from 'sounds-of-arcade-synth';
import {displayedNumber} from '../number-field/displayed-number.ts';
import type {EnvelopeSettings} from './settings.ts';

// A stage's bend shows only when it is not 0, so an even envelope stays short.
function stageLine(letter: string, stage: Stage): string {
  const seconds: string = `${letter}: ${displayedNumber(stage.seconds)} s`;

  return stage.bend === 0
    ? seconds
    : `${seconds} (bend ${displayedNumber(stage.bend)})`;
}

export function envelopeSummary(settings: EnvelopeSettings): string[] {
  return [
    stageLine('A', settings.attack),
    stageLine('D', settings.decay),
    `S: ${displayedNumber(settings.sustain)}`,
    stageLine('R', settings.release),
    `Gate: ${displayedNumber(settings.gate)} s`,
  ];
}
