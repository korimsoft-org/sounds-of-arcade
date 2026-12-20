import type {Interval} from 'korimsoft-korimath';
import {useMemo} from 'react';
import {
  slideBendSet,
  slideFrequencySet,
  slideSecondsSet,
  slideSwitched,
} from '../oscillator-box/oscillatorSlice.ts';
import type {PitchSlide} from '../oscillator-box/settings.ts';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch} from '../store/store.ts';
import {selectPitchSlide, selectSlideLimits} from './selectors.ts';

export type PitchBoxActions = {
  switchSlide: (active: boolean) => void;
  setSlideFrequency: (hertz: number) => void;
  setSlideSeconds: (seconds: number) => void;
  setSlideBend: (bend: number) => void;
};

export type PitchBoxState = {
  slide: PitchSlide;
  slideLimits: Interval;
  actions: PitchBoxActions;
};

export function usePitchBox(): PitchBoxState {
  const slide: PitchSlide = useAppSelector(selectPitchSlide);
  const slideLimits: Interval = useAppSelector(selectSlideLimits);
  const dispatch: AppDispatch = useAppDispatch();

  const actions: PitchBoxActions = useMemo(
    (): PitchBoxActions => ({
      switchSlide: (active: boolean): void => {
        dispatch(slideSwitched(active));
      },
      setSlideFrequency: (hertz: number): void => {
        dispatch(slideFrequencySet(hertz));
      },
      setSlideSeconds: (seconds: number): void => {
        dispatch(slideSecondsSet(seconds));
      },
      setSlideBend: (bend: number): void => {
        dispatch(slideBendSet(bend));
      },
    }),
    [dispatch],
  );

  return {slide, slideLimits, actions};
}
