import {beforeEach, describe, expect, it} from '@jest/globals';
import {barCountSet, numeratorSet} from '../song/songSlice.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import {
  LoopMode,
  barClicked,
  barShiftClicked,
  loopModeToggled,
  playbackStarted,
  soundsFailed,
} from './playbackSlice.ts';
import {
  selectIsBarMarked,
  selectIsPlaying,
  selectIsSoundMissing,
  selectJumpCount,
  selectLoopMode,
  selectSongRoute,
  selectStartBar,
} from './selectors.ts';
import type {BarRange} from './song-column.ts';

let store: AppStore;

function markedBars(): number[] {
  return [0, 1, 2, 3, 4, 5, 6, 7].filter((bar: number) =>
    selectIsBarMarked(store.getState(), bar),
  );
}

describe('playback selectors', () => {
  beforeEach(() => {
    store = createAppStore();
    store.dispatch(barCountSet(8));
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
    {clicked: 4, shiftClicked: 6},
    {clicked: 6, shiftClicked: 4},
  ])(
    'mark bars 4 to 6 and start at 4 after a click on $clicked and a Shift-click on $shiftClicked',
    ({clicked, shiftClicked}: {clicked: number; shiftClicked: number}) => {
      store.dispatch(barClicked(clicked));
      store.dispatch(barShiftClicked(shiftClicked));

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

  it.each<{loopMode: LoopMode; repeatedBars: BarRange | null}>([
    {loopMode: LoopMode.Off, repeatedBars: null},
    {loopMode: LoopMode.Song, repeatedBars: {first: 0, last: 7}},
    {loopMode: LoopMode.Bars, repeatedBars: {first: 4, last: 5}},
  ])(
    'route the song through its 8 bars of 3/4, with bars 4 and 5 marked and the loop $loopMode',
    ({
      loopMode,
      repeatedBars,
    }: {
      loopMode: LoopMode;
      repeatedBars: BarRange | null;
    }) => {
      store.dispatch(numeratorSet(3));
      store.dispatch(barClicked(4));
      store.dispatch(barShiftClicked(5));
      if (selectLoopMode(store.getState()) !== loopMode) {
        store.dispatch(
          loopModeToggled(loopMode === LoopMode.Off ? LoopMode.Song : loopMode),
        );
      }

      expect(selectSongRoute(store.getState())).toStrictEqual({
        columnsPerBar: 12,
        barCount: 8,
        repeatedBars,
      });
    },
  );
});
