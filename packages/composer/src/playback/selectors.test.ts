import {beforeEach, describe, expect, it} from '@jest/globals';
import {barCountSet, numeratorSet} from '../song/songSlice.ts';
import {type AppState, type AppStore, createAppStore} from '../store/store.ts';
import {
  LoopMode,
  barClicked,
  barShiftClicked,
  loopModeToggled,
  playbackStarted,
  soundsFailed,
  soundsLoaded,
} from './playbackSlice.ts';
import {
  selectIsBarMarked,
  selectIsPlaying,
  selectIsSoundMissing,
  selectJumpCount,
  selectLoopMode,
  selectPlayedHits,
  selectPlayedRoute,
  selectStartBar,
} from './selectors.ts';
import type {BarRange} from './song-column.ts';

type LoopCase = {
  loopMode: LoopMode;
  repeatedBars: BarRange | null;
};

const barCount: number = 8;

let store: AppStore;

function markedBars(): number[] {
  return [...Array(barCount).keys()].filter((bar: number) =>
    selectIsBarMarked(store.getState(), bar),
  );
}

function setLoopMode(loopMode: LoopMode): void {
  // A press on the loop that is on turns it off.
  const pressedLoop: LoopMode =
    loopMode === LoopMode.Off ? selectLoopMode(store.getState()) : loopMode;
  if (selectLoopMode(store.getState()) !== loopMode) {
    store.dispatch(loopModeToggled(pressedLoop));
  }
}

describe('playback selectors', () => {
  beforeEach(() => {
    store = createAppStore();
    store.dispatch(barCountSet(barCount));
  });

  it('tell whether the song plays and its sounds are missing', () => {
    store.dispatch(playbackStarted());
    const isPlaying: boolean = selectIsPlaying(store.getState());
    store.dispatch(soundsFailed());

    expect([isPlaying, selectIsSoundMissing(store.getState())]).toStrictEqual([
      true,
      true,
    ]);
  });

  it.each([
    {clickedBar: 4, shiftClickedBar: 6},
    {clickedBar: 6, shiftClickedBar: 4},
  ])(
    'mark bars 4 to 6 and start at 4 after a click on $clickedBar and a Shift-click on $shiftClickedBar',
    ({
      clickedBar,
      shiftClickedBar,
    }: {
      clickedBar: number;
      shiftClickedBar: number;
    }) => {
      store.dispatch(barClicked(clickedBar));
      store.dispatch(barShiftClicked(shiftClickedBar));

      expect([markedBars(), selectStartBar(store.getState())]).toStrictEqual([
        [4, 5, 6],
        4,
      ]);
    },
  );

  it('count the clicks on bars, not the Shift-clicks', () => {
    store.dispatch(barClicked(6));
    store.dispatch(barShiftClicked(4));

    expect(selectJumpCount(store.getState())).toBe(1);
  });

  it('mark the last bar when the song has lost the marked ones', () => {
    store.dispatch(barClicked(6));
    store.dispatch(barCountSet(3));

    expect(markedBars()).toStrictEqual([2]);
  });

  it.each<LoopCase>([
    {loopMode: LoopMode.Off, repeatedBars: null},
    {loopMode: LoopMode.Song, repeatedBars: {first: 0, last: barCount - 1}},
    {
      loopMode: LoopMode.Bars,
      repeatedBars: {first: 4, last: 5},
    },
  ])(
    'route the song through all its bars of 3/4, with bars 4 and 5 marked and the loop mode $loopMode',
    ({loopMode, repeatedBars}: LoopCase) => {
      store.dispatch(numeratorSet(3));
      store.dispatch(barClicked(4));
      store.dispatch(barShiftClicked(5));
      setLoopMode(loopMode);

      expect(selectPlayedRoute(store.getState())).toStrictEqual({
        columnsPerBar: 12,
        barCount,
        repeatedBars,
      });
    },
  );

  it('give the same route and hits again after a change that does not concern them', () => {
    const earlierState: AppState = store.getState();
    store.dispatch(soundsLoaded());
    store.dispatch(playbackStarted());
    const laterState: AppState = store.getState();

    expect([
      selectPlayedRoute(laterState) === selectPlayedRoute(earlierState),
      selectPlayedHits(laterState) === selectPlayedHits(earlierState),
    ]).toStrictEqual([true, true]);
  });
});
