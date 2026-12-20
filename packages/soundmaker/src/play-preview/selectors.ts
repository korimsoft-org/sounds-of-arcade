import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {fromPcm16} from 'sounds-of-arcade-synth';
import type {SampleRate} from '../sound/sampleRateSlice.ts';
import {selectSampleRate, selectSoundPcm16} from '../sound/selectors.ts';
import type {RootState} from '../store/store.ts';
import type {Playback} from './playbackSlice.ts';
import type {PreviewSound} from './preview-player.ts';

export const selectPlayback: SelectorFn<RootState, Playback> = (
  state: RootState,
): Playback => state.playback;

export const selectPreviewSound: SelectorFn<RootState, PreviewSound> =
  createSelector(
    [selectSoundPcm16, selectSampleRate],
    (pcm: Int16Array, sampleRate: SampleRate): PreviewSound => ({
      samples: fromPcm16(pcm),
      sampleRate,
    }),
  );
