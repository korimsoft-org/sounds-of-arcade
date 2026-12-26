import {describe, expect, it} from '@jest/globals';
import {barCountSet, blockPlaced, numeratorSet} from '../song/songSlice.ts';
import {BeatUnit} from '../song/time-signature.ts';
import type {AppStore} from '../store/store.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {aSongStore} from '../fixtures/a-song-store.ts';
import {type Pattern, PatternUnit} from './pattern.ts';
import {blockSelected, patternPicked} from './placementSlice.ts';
import {selectPickedPattern, selectSelectedBlock} from './selectors.ts';

const verse: Pattern = aPattern({
  id: 'verse',
  unit: PatternUnit.Bar,
  unitCount: 1,
  timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
});

function aFourFourStore(): AppStore {
  return aSongStore({
    timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
    bars: 2,
    drumPatterns: [verse],
    drumBlocks: [],
  });
}

describe('selectPickedPattern', () => {
  it('gives the picked pattern, but not in a time signature it does not fit', () => {
    const store: AppStore = aFourFourStore();
    store.dispatch(patternPicked('verse'));
    const pickedInFourFour: Pattern | undefined = selectPickedPattern(
      store.getState(),
    );
    store.dispatch(numeratorSet(3));

    expect([
      pickedInFourFour,
      selectPickedPattern(store.getState()),
    ]).toStrictEqual([verse, undefined]);
  });
});

describe('selectSelectedBlock', () => {
  it('gives the selected block, but not while a shorter song hides it', () => {
    const store: AppStore = aFourFourStore();
    store.dispatch(
      blockPlaced({patternId: 'verse', column: {bar: 1, position: 0}}),
    );
    const blockId: string = store.getState().song.present.drumBlocks[0].id;
    store.dispatch(blockSelected(blockId));
    const selectedId: string | undefined = selectSelectedBlock(
      store.getState(),
    )?.id;
    store.dispatch(barCountSet(1));

    expect([selectedId, selectSelectedBlock(store.getState())]).toStrictEqual([
      blockId,
      undefined,
    ]);
  });
});
