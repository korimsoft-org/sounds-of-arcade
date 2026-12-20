import type {Interval} from 'korimsoft-korimath';
import type {SelectorFn} from 'korimsoft-slizz';
import type {PitchSlide} from '../oscillator-box/settings.ts';
import type {RootState} from '../store/store.ts';

export const selectPitchSlide: SelectorFn<RootState, PitchSlide> = (
  state: RootState,
): PitchSlide => state.oscillator.slide;

// The slide target stays within the oscillator's frequency bounds.
export const selectSlideLimits: SelectorFn<RootState, Interval> = (
  state: RootState,
): Interval => state.oscillator.range;
