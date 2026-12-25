import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {type Sound, renderSound, toPcm16} from 'sounds-of-arcade-synth';
import {
  type CompressorSettings,
  toCompressor,
} from '../compressor-box/settings.ts';
import {selectCompressor} from '../compressor-box/selectors.ts';
import {selectMasterLevel} from '../mixer/selectors.ts';
import {selectRows} from '../row/selectors.ts';
import {type Row, audibleRows, toVoice} from '../row/settings.ts';
import type {RootState} from '../store/store.ts';
import type {SampleRate} from './sampleRateSlice.ts';

export const selectSampleRate: SelectorFn<RootState, SampleRate> = (
  state: RootState,
): SampleRate => state.sampleRate;

// The rows that are not muted are the voices of the sound, mixed at the master level, then compressed while the compressor is on.
export const selectSound: SelectorFn<RootState, Sound> = createSelector(
  [selectRows, selectMasterLevel, selectCompressor],
  (
    rows: Row[],
    masterLevel: number,
    compressor: CompressorSettings,
  ): Sound => ({
    voices: audibleRows(rows).map(toVoice),
    masterLevel,
    compressor: toCompressor(compressor),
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

export const selectHasSamples: SelectorFn<RootState, boolean> = (
  state: RootState,
): boolean => selectRenderedSound(state).length > 0;

// The 16-bit conversion cuts a sample beyond -1 to 1 to full scale.
export const selectIsClipping: SelectorFn<RootState, boolean> = createSelector(
  [selectRenderedSound],
  (samples: Float32Array): boolean =>
    samples.some((sample: number): boolean => Math.abs(sample) > 1),
);
