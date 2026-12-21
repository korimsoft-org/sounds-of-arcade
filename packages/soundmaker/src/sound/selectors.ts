import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {type Sound, renderSound, toPcm16} from 'sounds-of-arcade-synth';
import {selectMasterLevel} from '../mixer/selectors.ts';
import {selectRows} from '../row/selectors.ts';
import {type Row, toVoice} from '../row/settings.ts';
import type {RootState} from '../store/store.ts';
import type {SampleRate} from './sampleRateSlice.ts';

export const selectSampleRate: SelectorFn<RootState, SampleRate> = (
  state: RootState,
): SampleRate => state.sampleRate;

// The rows are the voices of the sound, mixed at the master level.
export const selectSound: SelectorFn<RootState, Sound> = createSelector(
  [selectRows, selectMasterLevel],
  (rows: Row[], masterLevel: number): Sound => ({
    voices: rows.map(toVoice),
    masterLevel,
  }),
);

export const selectRenderedSound: SelectorFn<RootState, Float32Array> =
  createSelector(
    [selectSound, selectSampleRate],
    (sound: Sound, sampleRate: SampleRate): Float32Array =>
      renderSound(sound, sampleRate),
  );

// The 16-bit samples of the WAV: the play preview plays them, so what is heard is what is exported.
export const selectSoundPcm16: SelectorFn<RootState, Int16Array> =
  createSelector([selectRenderedSound], (samples: Float32Array): Int16Array =>
    toPcm16(samples, Math.round),
  );
