import {describe, expect, it} from '@jest/globals';
import {starterPatterns} from '../patterns/starter-patterns.ts';
import type {Block} from '../patterns/block.ts';
import type {Pattern} from '../patterns/pattern.ts';
import type {SongState} from '../song/songSlice.ts';
import {BeatUnit} from '../song/time-signature.ts';
import type {Split} from '../splits/split.ts';
import {emptyTrack} from '../track/track.ts';
import {historyOf} from '../undo/undoable.ts';
import {sliceStateOf} from './slice-state.ts';
import {type AppStore, createAppStore} from './store.ts';

describe('createAppStore', () => {
  it('opens with an empty song of 2 bars in 4/4 at 120 beats per minute, the starter patterns, normal hits picked, no zoom, the song looping from its first bar and nothing to undo', () => {
    const store: AppStore = createAppStore();

    expect(store.getState()).toStrictEqual({
      song: {
        past: [],
        present: {
          timeSignature: {numerator: 4, denominator: 4},
          beatsPerMinute: 120,
          bars: 2,
          drumTrack: {byId: {}, allIds: []},
          drumSplits: {byId: {}, allIds: []},
          drumPatterns: sliceStateOf(starterPatterns),
          nextPatternNumber: 1,
          drumBlocks: {byId: {}, allIds: []},
        },
        openEdit: null,
      },
      dynamic: 'normal',
      splitChoice: {noteKind: 'single', length: '1-beat'},
      zoom: 1,
      placement: {
        pickedPatternId: null,
        isDragging: false,
        draggedBlockId: null,
        pointedColumn: null,
        selectedBlockId: null,
        areBarsMarkedByHand: false,
        markedBeats: null,
        refusedPatternId: null,
      },
      editor: {openPatternId: null},
      playback: {
        playingPart: null,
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
      drumSplits: sliceStateOf<Split>([]),
      drumPatterns: sliceStateOf<Pattern>([]),
      nextPatternNumber: 1,
      drumBlocks: sliceStateOf<Block>([]),
    };
    const store: AppStore = createAppStore({song: historyOf(waltz)});

    expect(store.getState().song.present).toStrictEqual(waltz);
  });
});
