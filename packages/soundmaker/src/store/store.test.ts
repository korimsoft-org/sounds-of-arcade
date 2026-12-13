import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {wavePicked} from '../oscillator-box/oscillatorSlice.ts';
import {initialSettings} from '../oscillator-box/settings.ts';
import {type AppStore, createAppStore} from './store.ts';

describe('createAppStore', () => {
  it('opens with the oscillator box at its initial settings', () => {
    expect(createAppStore().getState()).toStrictEqual({
      oscillator: initialSettings,
    });
  });

  it('starts from a given state', () => {
    const store: AppStore = createAppStore({
      oscillator: {...initialSettings, wave: Wave.Square},
    });

    expect(store.getState().oscillator.wave).toBe(Wave.Square);
  });

  it('applies the oscillator box actions', () => {
    const store: AppStore = createAppStore();

    store.dispatch(wavePicked(Wave.Triangle));

    expect(store.getState().oscillator.wave).toBe(Wave.Triangle);
  });

  it('gives every store its own state', () => {
    const first: AppStore = createAppStore();
    const second: AppStore = createAppStore();

    first.dispatch(wavePicked(Wave.Triangle));

    expect(second.getState().oscillator.wave).toBe(Wave.Sine);
  });
});
