import {describe, expect, it} from '@jest/globals';
import {type RootState, createAppStore} from '../store/store.ts';
import {initialSettings} from './settings.ts';
import {selectEnvelopeSettings, selectEnvelopeSummary} from './selectors.ts';

const state: RootState = createAppStore({
  envelope: {...initialSettings, sustain: 0.25},
}).getState();

describe('selectEnvelopeSettings', () => {
  it('gives the envelope box settings', () => {
    expect(selectEnvelopeSettings(state)).toBe(state.envelope);
  });
});

describe('selectEnvelopeSummary', () => {
  it('gives the summary of the envelope box', () => {
    expect(selectEnvelopeSummary(state)).toStrictEqual([
      'A: 0.01 s',
      'D: 0.1 s (bend 1)',
      'S: 0.25',
      'R: 0.3 s (bend 1)',
      'Gate: 0.5 s',
    ]);
  });
});
