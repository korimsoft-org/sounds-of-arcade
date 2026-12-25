import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {toWav} from 'sounds-of-arcade-synth';
import type {CompressorSettings} from '../compressor-box/settings.ts';
import {selectCompressor} from '../compressor-box/selectors.ts';
import {selectMasterLevel} from '../mixer/selectors.ts';
import {selectRows} from '../row/selectors.ts';
import type {Row, RowSettings} from '../row/settings.ts';
import type {SampleRate} from '../sound/sampleRateSlice.ts';
import {selectSampleRate, selectSoundPcm16} from '../sound/selectors.ts';
import type {RootState} from '../store/store.ts';
import type {Export} from './exportSlice.ts';
import {isBlankName} from './file-name.ts';
import {
  type SoundConfig,
  soundConfigFormat,
  soundConfigVersion,
} from './sound-config.ts';

export const selectExport: SelectorFn<RootState, Export> = (
  state: RootState,
): Export => state.export;

export const selectName: SelectorFn<RootState, string> = (
  state: RootState,
): string => state.export.name;

export const selectCanDownload: SelectorFn<RootState, boolean> = (
  state: RootState,
): boolean =>
  !isBlankName(state.export.name) &&
  (state.export.isWavPicked || state.export.isJsonPicked);

function toRowSettings(row: Row): RowSettings {
  return {
    oscillator: row.oscillator,
    envelope: row.envelope,
    level: row.level,
    delay: row.delay,
    muted: row.muted,
  };
}

export const selectSoundConfig: SelectorFn<RootState, SoundConfig> =
  createSelector(
    [
      selectName,
      selectRows,
      selectMasterLevel,
      selectCompressor,
      selectSampleRate,
    ],
    (
      name: string,
      rows: Row[],
      masterLevel: number,
      compressor: CompressorSettings,
      sampleRate: SampleRate,
    ): SoundConfig => ({
      format: soundConfigFormat,
      version: soundConfigVersion,
      name,
      rows: rows.map(toRowSettings),
      masterLevel,
      compressor,
      sampleRate,
    }),
  );

export const selectWav: SelectorFn<
  RootState,
  Uint8Array<ArrayBuffer>
> = createSelector(
  [selectSoundPcm16, selectSampleRate],
  (pcm: Int16Array, sampleRate: SampleRate): Uint8Array<ArrayBuffer> =>
    toWav(pcm, sampleRate),
);
