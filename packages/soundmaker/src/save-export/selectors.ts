import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {toWav} from 'sounds-of-arcade-synth';
import {selectEnvelopeSettings} from '../envelope-box/selectors.ts';
import type {EnvelopeSettings} from '../envelope-box/settings.ts';
import {selectOscillatorSettings} from '../oscillator-box/selectors.ts';
import type {OscillatorSettings} from '../oscillator-box/settings.ts';
import {selectSoundPcm16} from '../sound/selectors.ts';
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

export const selectSoundConfig: SelectorFn<RootState, SoundConfig> =
  createSelector(
    [selectName, selectOscillatorSettings, selectEnvelopeSettings],
    (
      name: string,
      oscillator: OscillatorSettings,
      envelope: EnvelopeSettings,
    ): SoundConfig => ({
      format: soundConfigFormat,
      version: soundConfigVersion,
      name,
      oscillator,
      envelope,
    }),
  );

export const selectWav: SelectorFn<
  RootState,
  Uint8Array<ArrayBuffer>
> = createSelector(
  [selectSoundPcm16, selectEnvelopeSettings],
  (pcm: Int16Array, envelope: EnvelopeSettings): Uint8Array<ArrayBuffer> =>
    toWav(pcm, envelope.sampleRate),
);
