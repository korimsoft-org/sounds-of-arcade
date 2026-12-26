import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {haveSameValues} from 'sounds-of-arcade-ui';
import {toWav} from 'sounds-of-arcade-synth';
import type {CompressorSettings} from '../compressor-box/settings.ts';
import {selectCompressor} from '../compressor-box/selectors.ts';
import {selectMasterLevel} from '../mixer/selectors.ts';
import {selectRows} from '../row/selectors.ts';
import {type Row, toRowSettings} from '../row/settings.ts';
import type {SampleRate} from '../sound/sampleRateSlice.ts';
import {selectSampleRate, selectSoundPcm16} from '../sound/selectors.ts';
import type {AppState} from '../store/store.ts';
import type {Export} from './exportSlice.ts';
import {isBlankName} from './file-name.ts';
import {
  type SoundConfig,
  type SoundDesign,
  soundConfigFormat,
  soundConfigVersion,
} from './sound-config.ts';

export const selectExport: SelectorFn<AppState, Export> = (
  state: AppState,
): Export => state.export;

export const selectName: SelectorFn<AppState, string> = (
  state: AppState,
): string => state.export.name;

export const selectCanDownload: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean =>
  !isBlankName(state.export.name) &&
  (state.export.isWavPicked || state.export.isJsonPicked);

export const selectDesign: SelectorFn<AppState, SoundDesign> = createSelector(
  [selectRows, selectMasterLevel, selectCompressor, selectSampleRate],
  (
    rows: Row[],
    masterLevel: number,
    compressor: CompressorSettings,
    sampleRate: SampleRate,
  ): SoundDesign => ({
    rows: rows.map(toRowSettings),
    masterLevel,
    compressor,
    sampleRate,
  }),
);

export const selectSoundConfig: SelectorFn<AppState, SoundConfig> =
  createSelector(
    [selectName, selectDesign],
    (name: string, design: SoundDesign): SoundConfig => ({
      format: soundConfigFormat,
      version: soundConfigVersion,
      name,
      ...design,
    }),
  );

export const selectHasUnsavedChanges: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => !haveSameValues(selectDesign(state), state.savedDesign);

export const selectWav: SelectorFn<
  AppState,
  Uint8Array<ArrayBuffer>
> = createSelector(
  [selectSoundPcm16, selectSampleRate],
  (pcm: Int16Array, sampleRate: SampleRate): Uint8Array<ArrayBuffer> =>
    toWav(pcm, sampleRate),
);
