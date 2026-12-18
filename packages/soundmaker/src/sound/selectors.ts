import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {type Oscillator, renderSound, toPcm16} from 'sounds-of-arcade-synth';
import {selectEnvelopeSettings} from '../envelope-box/selectors.ts';
import type {EnvelopeSettings} from '../envelope-box/settings.ts';
import {selectOscillator} from '../oscillator-box/selectors.ts';
import type {RootState} from '../store/store.ts';

export const selectRenderedSound: SelectorFn<RootState, Float32Array> =
  createSelector(
    [selectOscillator, selectEnvelopeSettings],
    (oscillator: Oscillator, envelope: EnvelopeSettings): Float32Array =>
      renderSound({oscillator, envelope}, envelope.sampleRate),
  );

// The 16-bit samples of the WAV: the play preview plays them, so what is heard is what is exported.
export const selectSoundPcm16: SelectorFn<RootState, Int16Array> =
  createSelector([selectRenderedSound], (samples: Float32Array): Int16Array =>
    toPcm16(samples, Math.round),
  );
