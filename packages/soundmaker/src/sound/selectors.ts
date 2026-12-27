import {createSelector} from '@reduxjs/toolkit';
import {isInInterval} from 'korimsoft-korimath';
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
import type {AppState} from '../store/store.ts';
import {fullScale} from './full-scale.ts';
import type {SampleRate} from './sampleRateSlice.ts';

export const selectSampleRate: SelectorFn<AppState, SampleRate> = (
  state: AppState,
): SampleRate => state.sampleRate;

export const selectSound: SelectorFn<AppState, Sound> = createSelector(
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

export const selectRenderedSound: SelectorFn<AppState, Float32Array> =
  createSelector(
    [selectSound, selectSampleRate],
    (sound: Sound, sampleRate: SampleRate): Float32Array =>
      renderSound(sound, sampleRate),
  );

// The 16-bit samples of the WAV: the play preview plays them, so what is heard is what is exported.
export const selectSoundPcm16: SelectorFn<AppState, Int16Array> =
  createSelector([selectRenderedSound], (samples: Float32Array): Int16Array =>
    toPcm16(samples, Math.round),
  );

export const selectHasSamples: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => selectRenderedSound(state).length > 0;

export const selectIsClipping: SelectorFn<AppState, boolean> = createSelector(
  [selectRenderedSound],
  (samples: Float32Array): boolean =>
    samples.some((sample: number): boolean => !isInInterval(sample, fullScale)),
);
