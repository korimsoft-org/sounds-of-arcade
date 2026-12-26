import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {fromPcm16} from 'sounds-of-arcade-synth';
import type {SampleRate} from '../sound/sampleRateSlice.ts';
import {selectSampleRate, selectSoundPcm16} from '../sound/selectors.ts';
import type {AppState} from '../store/store.ts';
import type {Playback} from './playbackSlice.ts';
import type {PreviewSound} from './preview-player.ts';

export const selectPlayback: SelectorFn<AppState, Playback> = (
  state: AppState,
): Playback => state.playback;

export const selectPreviewSound: SelectorFn<AppState, PreviewSound> =
  createSelector(
    [selectSoundPcm16, selectSampleRate],
    (pcm: Int16Array, sampleRate: SampleRate): PreviewSound => ({
      samples: fromPcm16(pcm),
      sampleRate,
    }),
  );
