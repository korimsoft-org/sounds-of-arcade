import {describe, expect, it} from '@jest/globals';
import {initialSettings as initialOscillatorSettings} from '../oscillator-box/settings.ts';
import {initialPlayback} from '../play-preview/playbackSlice.ts';
import {initialExport} from '../save-export/exportSlice.ts';
import type {RootState} from '../store/store.ts';
import {initialSettings} from './settings.ts';
import {selectEnvelopeSettings} from './selectors.ts';

const state: RootState = {
  oscillator: initialOscillatorSettings,
  envelope: {...initialSettings, sustain: 0.25},
  playback: initialPlayback,
  export: initialExport,
};

describe('selectEnvelopeSettings', () => {
  it('gives the envelope box settings', () => {
    expect(selectEnvelopeSettings(state)).toBe(state.envelope);
  });
});
