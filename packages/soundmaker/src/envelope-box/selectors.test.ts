import {describe, expect, it} from '@jest/globals';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type AppState, createAppStore} from '../store/store.ts';
import type {EnvelopeSettings} from './settings.ts';
import {selectEnvelopeSettings, selectEnvelopeSummary} from './selectors.ts';

const changedEnvelope: EnvelopeSettings = {
  attack: {seconds: 0.01, bend: 0},
  decay: {seconds: 0.1, bend: 1},
  sustain: 0.25,
  release: {seconds: 0.3, bend: 1},
};

// The first row has no envelope, so each selector reads the row it names.
const state: AppState = createAppStore({
  rows: rowsOf([
    {...openingRow('first'), envelope: null},
    {...openingRow('second'), envelope: changedEnvelope},
  ]),
}).getState();

describe('selectEnvelopeSettings', () => {
  it('gives the envelope box settings of the named row', () => {
    expect(selectEnvelopeSettings(state, 'second')).toStrictEqual(
      changedEnvelope,
    );
  });

  it('gives no settings for a row without an envelope', () => {
    expect(selectEnvelopeSettings(state, 'first')).toBeNull();
  });

  it('gives no settings for a removed row', () => {
    expect(selectEnvelopeSettings(state, 'removed')).toBeUndefined();
  });
});

describe('selectEnvelopeSummary', () => {
  it('gives the summary of the named row envelope box', () => {
    expect(selectEnvelopeSummary(state, 'second')).toStrictEqual([
      'A: 0.01 s',
      'D: 0.1 s (bend 1)',
      'S: 0.25',
      'R: 0.3 s (bend 1)',
    ]);
  });

  it('gives an empty summary for a row without an envelope', () => {
    expect(selectEnvelopeSummary(state, 'first')).toStrictEqual([]);
  });

  it('gives an empty summary for a removed row', () => {
    expect(selectEnvelopeSummary(state, 'removed')).toStrictEqual([]);
  });
});
