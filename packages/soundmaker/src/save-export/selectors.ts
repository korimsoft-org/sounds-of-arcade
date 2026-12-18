import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {toWav} from 'sounds-of-arcade-synth';
import {selectEnvelopeSettings} from '../envelope-box/selectors.ts';
import type {EnvelopeSettings} from '../envelope-box/settings.ts';
import {selectOscillatorSettings} from '../oscillator-box/selectors.ts';
import type {OscillatorSettings} from '../oscillator-box/settings.ts';
import {selectSoundPcm16} from '../sound/selectors.ts';
import type {RootState} from '../store/store.ts';
import {
  type SoundConfig,
  soundConfigFormat,
  soundConfigVersion,
} from './sound-config.ts';

export const selectName: SelectorFn<RootState, string> = (
  state: RootState,
): string => state.file.name;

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
