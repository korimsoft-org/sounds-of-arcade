import type {Stage} from 'sounds-of-arcade-synth';
import {displayedNumber} from '../number-field/displayed-number.ts';
import type {EnvelopeSettings} from './settings.ts';

function stageLine(letter: string, stage: Stage): string {
  const duration: string = `${letter}: ${displayedNumber(stage.seconds)} s`;
  const bend: string =
    stage.bend === 0 ? '' : ` (bend ${displayedNumber(stage.bend)})`;

  return duration + bend;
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
