import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {sustainSet} from '../envelope-box/envelopeSlice.ts';
import {initialSettings as initialEnvelope} from '../envelope-box/settings.ts';
import {wavePicked} from '../oscillator-box/oscillatorSlice.ts';
import {initialSettings} from '../oscillator-box/settings.ts';
import {type Row, openingRow, rowsOf} from '../row/settings.ts';
import {selectDesign} from '../save-export/selectors.ts';
import {type AppStore, createAppStore} from './store.ts';

const square: Row = {
  ...openingRow('first'),
  oscillator: {...initialSettings, wave: Wave.Square},
};

describe('createAppStore', () => {
  it('opens with one row at the opening values, master level 1, the compressor off, at 22 050 Hz, stopped, with the loop off and a loop pause of 0.25 s no box open, no tool held, no file waiting or refused, and the opening design as the saved one', () => {
    const store: AppStore = createAppStore();
    const [rowId]: string[] = store.getState().rows.allIds;

    expect(store.getState()).toStrictEqual({
      rows: rowsOf([openingRow(rowId)]),
      masterLevel: 1,
      compressor: {
        active: false,
        threshold: 0.5,
        ratio: 4,
        attack: 0.005,
        release: 0.1,
        makeupGain: 1,
      },
      sampleRate: 22050,
      playback: {isPlaying: false, isLooping: false, loopPause: 0.25},
      export: {
        isDialogOpen: false,
        name: 'sound',
        isWavPicked: true,
        isJsonPicked: true,
      },
      openBox: {openBox: null},
      toolbox: {heldTool: null},
      openSound: {waitingConfig: null, refusal: null},
      savedDesign: selectDesign(store.getState()),
    });
  });

  it('starts from a given state', () => {
    const store: AppStore = createAppStore({rows: rowsOf([square])});

    expect(store.getState().rows.byId.first.oscillator.wave).toBe(Wave.Square);
  });

  it('starts the parts left out of a given state at their opening values', () => {
    const store: AppStore = createAppStore({rows: rowsOf([square])});

    expect(store.getState().masterLevel).toBe(1);
  });

  it('applies the oscillator box actions to the named row', () => {
    const store: AppStore = createAppStore({rows: rowsOf([square])});

    store.dispatch(wavePicked({rowId: 'first', value: Wave.Triangle}));

    expect(store.getState().rows.byId.first.oscillator.wave).toBe(
      Wave.Triangle,
    );
  });

  it('applies the envelope box actions to the named row', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([{...square, envelope: initialEnvelope}]),
    });

    store.dispatch(sustainSet({rowId: 'first', value: 0.2}));

    expect(store.getState().rows.byId.first.envelope?.sustain).toBe(0.2);
  });

  it('gives every store its own state: a triangle picked in one leaves the square of the other', () => {
    const changedStore: AppStore = createAppStore({rows: rowsOf([square])});
    const untouchedStore: AppStore = createAppStore({rows: rowsOf([square])});

    changedStore.dispatch(wavePicked({rowId: 'first', value: Wave.Triangle}));

    expect(untouchedStore.getState().rows.byId.first.oscillator.wave).toBe(
      Wave.Square,
    );
  });
});
