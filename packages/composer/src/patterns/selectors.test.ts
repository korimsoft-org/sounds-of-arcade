import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {barClicked} from '../playback/playbackSlice.ts';
import {
  barCountSet,
  blockPlaced,
  denominatorPicked,
  splitInserted,
  tempoSet,
} from '../song/songSlice.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import type {AppStore} from '../store/store.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {aSongStore} from '../fixtures/a-song-store.ts';
import type {Block} from './block.ts';
import {type Pattern} from './pattern.ts';
import {beatsMarked, blockSelected, patternPicked} from './placementSlice.ts';
import {
  selectAreBarsChosen,
  selectIsSplitMarked,
  selectMarkedStretch,
  selectPickedPattern,
  selectPlacementHint,
  selectSelectedBlock,
} from './selectors.ts';
import type {Stretch} from './stretch.ts';

const verse: Pattern = aPattern({
  id: 'verse',
  beatCount: 4,
  timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
});

function aFourFourStore(): AppStore {
  return aSongStore({
    timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
    bars: 2,
    drumPatterns: sliceStateOf([verse]),
    drumBlocks: sliceStateOf<Block>([]),
  });
}

describe('selectPickedPattern', () => {
  it('gives the picked pattern, but not in a time signature it does not fit', () => {
    const store: AppStore = aFourFourStore();
    store.dispatch(patternPicked('verse'));
    const pickedInFourFour: Pattern | undefined = selectPickedPattern(
      store.getState(),
    );
    store.dispatch(denominatorPicked(BeatUnit.Eighth));

    expect([
      pickedInFourFour,
      selectPickedPattern(store.getState()),
    ]).toStrictEqual([verse, undefined]);
  });
});

describe('selectAreBarsChosen', () => {
  it('counts bars marked by hand, but not while a pattern that fits is picked', () => {
    const store: AppStore = aFourFourStore();
    const areChosenOnOpening: boolean = selectAreBarsChosen(store.getState());
    store.dispatch(barClicked(1));
    const areChosenAfterClick: boolean = selectAreBarsChosen(store.getState());
    store.dispatch(patternPicked('verse'));
    store.dispatch(barClicked(1));
    const areChosenWhilePicked: boolean = selectAreBarsChosen(store.getState());
    store.dispatch(denominatorPicked(BeatUnit.Eighth));

    expect([
      areChosenOnOpening,
      areChosenAfterClick,
      areChosenWhilePicked,
      selectAreBarsChosen(store.getState()),
    ]).toStrictEqual([false, true, false, true]);
  });
});

describe('selectMarkedStretch', () => {
  it('gives the same object until something else is marked, so its component is not drawn again', () => {
    const store: AppStore = aFourFourStore();
    store.dispatch(beatsMarked({from: 4, to: 5}));
    const markedStretch: Stretch = selectMarkedStretch(store.getState());
    store.dispatch(tempoSet(90));
    const stretchAfterOtherChange: Stretch = selectMarkedStretch(
      store.getState(),
    );
    store.dispatch(barClicked(0));

    expect([
      stretchAfterOtherChange === markedStretch,
      selectMarkedStretch(store.getState()),
    ]).toStrictEqual([
      true,
      {
        beatCount: 4,
        start: {bar: 0, position: 0},
      },
    ]);
  });
});

describe('a marked piece of the track with a triplet on beat 2 of bar 1', () => {
  it.each([
    {
      piece: 'beat 1',
      mark: beatsMarked({from: 0, to: 0}),
      isSplitMarked: false,
      hint: 'Save as pattern makes one of beat 1 of bar 1',
    },
    {
      piece: 'beats 1 to 2',
      mark: beatsMarked({from: 0, to: 1}),
      isSplitMarked: true,
      hint: 'Triplets and quintuplets cannot be saved as a pattern yet',
    },
    {
      piece: 'bar 1',
      mark: barClicked(0),
      isSplitMarked: true,
      hint: 'Click a pattern to put it into bar 1',
    },
    {
      piece: 'bar 2',
      mark: barClicked(1),
      isSplitMarked: false,
      hint: 'Click a pattern to put it into bar 2',
    },
  ])(
    'holds a split: $isSplitMarked for $piece, with the hint "$hint"',
    ({mark, isSplitMarked, hint}) => {
      const store: AppStore = aFourFourStore();
      store.dispatch(
        splitInserted({
          piece: {key: 38, bar: 0, position: 4, columnCount: 4},
          noteCount: 3,
          dynamic: Dynamic.Normal,
        }),
      );
      store.dispatch(mark);

      expect([
        selectIsSplitMarked(store.getState()),
        selectPlacementHint(store.getState()),
      ]).toStrictEqual([isSplitMarked, hint]);
    },
  );
});

describe('selectSelectedBlock', () => {
  it('gives the selected block, but not while a shorter song hides it', () => {
    const store: AppStore = aFourFourStore();
    store.dispatch(
      blockPlaced({patternId: 'verse', column: {bar: 1, position: 0}}),
    );
    const blockId: string = store.getState().song.present.drumBlocks.allIds[0];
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
