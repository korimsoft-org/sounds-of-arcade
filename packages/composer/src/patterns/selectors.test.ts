import {describe, expect, it} from '@jest/globals';
import {barClicked} from '../playback/playbackSlice.ts';
import {
  barCountSet,
  blockPlaced,
  numeratorSet,
  tempoSet,
} from '../song/songSlice.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import type {AppStore} from '../store/store.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {aSongStore} from '../fixtures/a-song-store.ts';
import type {Block} from './block.ts';
import {type Pattern, PatternUnit, aPatternLength} from './pattern.ts';
import {beatsMarked, blockSelected, patternPicked} from './placementSlice.ts';
import {
  selectAreBarsChosen,
  selectMarkedStretch,
  selectPickedPattern,
  selectSelectedBlock,
} from './selectors.ts';
import type {Stretch} from './stretch.ts';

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
    store.dispatch(numeratorSet(3));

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
    store.dispatch(numeratorSet(3));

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
    store.dispatch(beatsMarked({bar: 1, from: 0, to: 1}));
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
        length: aPatternLength(1, PatternUnit.Bar),
        start: {bar: 0, position: 0},
      },
    ]);
  });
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
