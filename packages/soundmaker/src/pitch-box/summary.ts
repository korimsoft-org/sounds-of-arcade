import {displayedNumber} from '../number-field/displayed-number.ts';
import type {PitchSlide} from '../oscillator-box/settings.ts';

export function pitchSummary(frequency: number, slide: PitchSlide): string[] {
  return [
    `Slide: ${displayedNumber(frequency)} → ${displayedNumber(slide.frequency)} Hz`,
    `Time: ${displayedNumber(slide.seconds)} s`,
    `Bend: ${displayedNumber(slide.bend)}`,
  ];
}
