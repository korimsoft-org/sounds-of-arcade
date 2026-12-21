import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {sustainSet} from '../envelope-box/envelopeSlice.ts';
import {initialSettings as initialEnvelopeSettings} from '../envelope-box/settings.ts';
import {wavePicked} from '../oscillator-box/oscillatorSlice.ts';
import {
  type OscillatorSettings,
  initialSettings,
} from '../oscillator-box/settings.ts';
import {type AppStore, createAppStore} from './store.ts';

describe('createAppStore', () => {
  it('opens with the oscillator box and the envelope box at their initial settings, at 22 050 Hz, stopped, with the loop off and a loop pause of 0.25 s and no box open', () => {
    expect(createAppStore().getState()).toStrictEqual({
      oscillator: initialSettings,
      envelope: initialEnvelopeSettings,
      sampleRate: 22050,
      playback: {isPlaying: false, isLooping: false, loopPause: 0.25},
      export: {
        isDialogOpen: false,
        name: 'sound',
        isWavPicked: true,
        isJsonPicked: true,
      },
      openBox: {openBox: null},
    });
  });

  it('starts from a given state', () => {
    const store: AppStore = createAppStore({
      oscillator: {...initialSettings, wave: Wave.Square},
    });

    expect(store.getState().oscillator.wave).toBe(Wave.Square);
  });

  it('starts the boxes left out of a given state at their initial settings', () => {
    const store: AppStore = createAppStore({
      oscillator: {...initialSettings, wave: Wave.Square},
    });

    expect(store.getState().envelope).toStrictEqual(initialEnvelopeSettings);
  });

  it('applies the oscillator box actions', () => {
    const store: AppStore = createAppStore();

    store.dispatch(wavePicked(Wave.Triangle));

    expect(store.getState().oscillator.wave).toBe(Wave.Triangle);
  });

  it('applies the envelope box actions', () => {
    const store: AppStore = createAppStore();

    store.dispatch(sustainSet(0.2));

    expect(store.getState().envelope.sustain).toBe(0.2);
  });

  it('gives every store its own state: a triangle picked in one leaves the sine of the other', () => {
    const sine: OscillatorSettings = {...initialSettings, wave: Wave.Sine};
    const changedStore: AppStore = createAppStore({oscillator: sine});
    const untouchedStore: AppStore = createAppStore({oscillator: sine});

    changedStore.dispatch(wavePicked(Wave.Triangle));

    expect(untouchedStore.getState().oscillator.wave).toBe(Wave.Sine);
  });
});
