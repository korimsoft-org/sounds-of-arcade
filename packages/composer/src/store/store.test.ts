import {describe, expect, it} from '@jest/globals';
import type {SongState} from '../song/songSlice.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {emptyTrack} from '../track/track.ts';
import {historyOf} from '../undo/undoable.ts';
import {type AppStore, createAppStore} from './store.ts';

describe('createAppStore', () => {
  it('opens with an empty song of 2 bars in 4/4 at 120 beats per minute, normal hits picked, the song looping from its first bar and nothing to undo', () => {
    const store: AppStore = createAppStore();

    expect(store.getState()).toStrictEqual({
      song: {
        past: [],
        present: {
          timeSignature: {numerator: 4, denominator: 4},
          beatsPerMinute: 120,
          bars: 2,
          drumTrack: {byId: {}, allIds: []},
        },
        openEdit: null,
      },
      dynamic: 'normal',
      playback: {
        isPlaying: false,
        loopMode: 'song',
        clickedBar: 0,
        shiftClickedBar: 0,
        jumpCount: 0,
        isSoundMissing: false,
      },
    });
  });

  it('starts from a given state', () => {
    const waltz: SongState = {
      timeSignature: {numerator: 3, denominator: BeatUnit.Quarter},
      beatsPerMinute: 90,
      bars: 8,
      drumTrack: emptyTrack,
    };
    const store: AppStore = createAppStore({song: historyOf(waltz)});

    expect(store.getState().song.present).toStrictEqual(waltz);
  });
});
