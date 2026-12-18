import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {fromPcm16} from 'sounds-of-arcade-synth';
import {selectEnvelopeSettings} from '../envelope-box/selectors.ts';
import type {EnvelopeSettings} from '../envelope-box/settings.ts';
import {selectSoundPcm16} from '../sound/selectors.ts';
import type {RootState} from '../store/store.ts';
import type {Playback} from './playbackSlice.ts';
import type {PreviewSound} from './preview-player.ts';

export const selectPlayback: SelectorFn<RootState, Playback> = (
  state: RootState,
): Playback => state.playback;

export const selectPreviewSound: SelectorFn<RootState, PreviewSound> =
  createSelector(
    [selectSoundPcm16, selectEnvelopeSettings],
    (pcm: Int16Array, envelope: EnvelopeSettings): PreviewSound => ({
      samples: fromPcm16(pcm),
      sampleRate: envelope.sampleRate,
    }),
  );
