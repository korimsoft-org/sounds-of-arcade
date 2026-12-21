import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {type Oscillator, renderSound, toPcm16} from 'sounds-of-arcade-synth';
import {selectEnvelopeSettings} from '../envelope-box/selectors.ts';
import type {EnvelopeSettings} from '../envelope-box/settings.ts';
import {selectOscillator} from '../oscillator-box/selectors.ts';
import type {RootState} from '../store/store.ts';
import type {SampleRate} from './sampleRateSlice.ts';

export const selectSampleRate: SelectorFn<RootState, SampleRate> = (
  state: RootState,
): SampleRate => state.sampleRate;

export const selectRenderedSound: SelectorFn<RootState, Float32Array> =
  createSelector(
    [selectOscillator, selectEnvelopeSettings, selectSampleRate],
    (
      oscillator: Oscillator,
      envelope: EnvelopeSettings,
      sampleRate: SampleRate,
    ): Float32Array =>
      renderSound(
        {
          voices: [{oscillator, envelope, level: 1, delay: 0}],
          masterLevel: 1,
        },
        sampleRate,
      ),
  );

// The 16-bit samples of the WAV: the play preview plays them, so what is heard is what is exported.
export const selectSoundPcm16: SelectorFn<RootState, Int16Array> =
  createSelector([selectRenderedSound], (samples: Float32Array): Int16Array =>
    toPcm16(samples, Math.round),
  );
