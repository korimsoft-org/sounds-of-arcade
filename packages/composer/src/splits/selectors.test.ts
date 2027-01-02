import {describe, expect, it} from '@jest/globals';
import {aPattern} from '../fixtures/a-pattern.ts';
import {aSongStore} from '../fixtures/a-song-store.ts';
import {blockPlaced, denominatorPicked} from '../song/songSlice.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import {type AppState, type AppStore, createAppStore} from '../store/store.ts';
import {NoteKind} from './note-kind.ts';
import {
  type SplitPieceFinder,
  selectPickedNoteKind,
  selectPickedSplitLength,
  selectSplitPieceFinder,
} from './selectors.ts';
import {SplitLength} from './split-length.ts';
import {splitLengthPicked} from './splitChoiceSlice.ts';

const state: AppState = createAppStore({
  splitChoice: {noteKind: NoteKind.Triplet, length: SplitLength.TwoCells},
}).getState();

describe('selectPickedNoteKind', () => {
  it('gives the picked notes', () => {
    expect(selectPickedNoteKind(state)).toBe(NoteKind.Triplet);
  });
});

describe('selectPickedSplitLength', () => {
  it('gives the picked length where the beat has room for it', () => {
    expect(selectPickedSplitLength(state, 4)).toBe(SplitLength.TwoCells);
  });

  it('gives the whole beat where the picked length is longer than the beat', () => {
    expect(selectPickedSplitLength(state, 1)).toBe(SplitLength.OneBeat);
  });
});

describe('selectSplitPieceFinder', () => {
  it('finds the piece of the picked length, but none where a block covers a part of it', () => {
    const store: AppStore = aSongStore({
      timeSignature: {numerator: 8, denominator: BeatUnit.Eighth},
      drumPatterns: sliceStateOf([
        aPattern({
          id: 'fill',
          beatCount: 1,
          timeSignature: {numerator: 8, denominator: BeatUnit.Eighth},
        }),
      ]),
    });
    store.dispatch(
      blockPlaced({patternId: 'fill', column: {bar: 0, position: 2}}),
    );
    store.dispatch(denominatorPicked(BeatUnit.Quarter));
    store.dispatch(splitLengthPicked(SplitLength.OneBeat));

    const findSplitPiece: SplitPieceFinder = selectSplitPieceFinder(
      store.getState(),
    );

    expect([
      findSplitPiece({key: 38, bar: 0, position: 0}),
      findSplitPiece({key: 38, bar: 0, position: 5}),
    ]).toStrictEqual([
      undefined,
      {key: 38, bar: 0, position: 5, columnCount: 4},
    ]);
  });
});
