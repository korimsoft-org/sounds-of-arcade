import {describe, expect, it} from '@jest/globals';
import type {SongState} from '../song/songSlice.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {type AppStore, createAppStore} from './store.ts';

describe('createAppStore', () => {
  it('opens with a song of 2 bars in 4/4 at 120 beats per minute', () => {
    const store: AppStore = createAppStore();

    expect(store.getState()).toStrictEqual({
      song: {
        timeSignature: {numerator: 4, denominator: 4},
        beatsPerMinute: 120,
        bars: 2,
      },
    });
  });

  it('starts from a given state', () => {
    const waltz: SongState = {
      timeSignature: {numerator: 3, denominator: BeatUnit.Quarter},
      beatsPerMinute: 90,
      bars: 8,
    };
    const store: AppStore = createAppStore({song: waltz});

    expect(store.getState().song).toStrictEqual(waltz);
  });
});
