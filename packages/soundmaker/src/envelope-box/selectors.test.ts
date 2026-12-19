import {describe, expect, it} from '@jest/globals';
import {type RootState, createAppStore} from '../store/store.ts';
import {initialSettings} from './settings.ts';
import {selectEnvelopeSettings} from './selectors.ts';

const state: RootState = createAppStore({
  envelope: {...initialSettings, sustain: 0.25},
}).getState();

describe('selectEnvelopeSettings', () => {
  it('gives the envelope box settings', () => {
    expect(selectEnvelopeSettings(state)).toBe(state.envelope);
  });
});
