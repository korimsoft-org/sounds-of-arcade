import {displayedNumber} from '../number-field/displayed-number.ts';
import type {OscillatorSettings} from '../oscillator-box/settings.ts';

export function pitchSummary(settings: OscillatorSettings): string[] {
  if (!settings.slide.active) {
    return ['Slide: off'];
  }

  return [
    `Slide: ${displayedNumber(settings.frequency)} → ${displayedNumber(settings.slide.frequency)} Hz`,
    `Time: ${displayedNumber(settings.slide.seconds)} s`,
    `Bend: ${displayedNumber(settings.slide.bend)}`,
  ];
}
