import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {aSongStore} from '../fixtures/a-song-store.ts';
import type {Block} from '../patterns/block.ts';
import {type PatternHit} from '../patterns/pattern.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import {type AppStore, type AppState, createAppStore} from '../store/store.ts';
import {type ColumnHit, type HitSound, type Place} from '../track/track.ts';
import {
  selectBarCount,
  selectBeatsPerMinute,
  selectBlockPiece,
  selectBlocks,
  selectCanUndo,
  selectColumnsPerBar,
  selectColumnsPerBeat,
  selectHitsInColumn,
  selectPatternLookAt,
  selectSoundingHitAt,
  selectSecondsPerColumn,
  selectTimeSignature,
  selectVisibleSplitAt,
} from './selectors.ts';
import {
  barsFilled,
  blockPlaced,
  hitToggled,
  patternLengthSet,
  splitInserted,
} from './songSlice.ts';
import {BeatUnit} from './time-signature.ts';

const kick: Place = {key: 36, bar: 0, position: 0};

function stateInSixEight(): AppState {
  return aSongStore({
    timeSignature: {numerator: 6, denominator: BeatUnit.Eighth},
    beatsPerMinute: 80,
    bars: 5,
  }).getState();
}

describe('the song selectors', () => {
  it('read the settings of the song', () => {
    const state: AppState = stateInSixEight();

    expect([
      selectTimeSignature(state),
      selectBeatsPerMinute(state),
      selectBarCount(state),
    ]).toStrictEqual([{numerator: 6, denominator: 8}, 80, 5]);
  });

  it('give a bar of 6/8 twelve columns, in beats of six', () => {
    const state: AppState = stateInSixEight();

    expect([
      selectColumnsPerBar(state),
      selectColumnsPerBeat(state),
    ]).toStrictEqual([12, 6]);
  });

  it('give a sixteenth of 6/8 at 80 dotted quarters per minute an eighth of a second', () => {
    expect(selectSecondsPerColumn(stateInSixEight())).toBeCloseTo(0.125, 10);
  });

  it('find the hits of all drums in one column', () => {
    const store: AppStore = createAppStore();
    const places: Place[] = [
      {key: 36, bar: 1, position: 4},
      {key: 38, bar: 1, position: 4},
      {key: 38, bar: 1, position: 5},
      {key: 38, bar: 0, position: 4},
    ];
    places.forEach((place: Place) =>
      store.dispatch(hitToggled({place, dynamic: Dynamic.Normal})),
    );

    expect(
      selectHitsInColumn(store.getState())({bar: 1, position: 4}).map(
        (hit: HitSound) => hit.key,
      ),
    ).toStrictEqual([36, 38]);
  });

  it.each([
    {signature: '4/4', numerator: 4, denominator: BeatUnit.Quarter, starts: 3},
    {signature: '3/8', numerator: 3, denominator: BeatUnit.Eighth, starts: 0},
  ])(
    'find $starts hits of a triplet on columns 5 to 8 in $signature',
    ({numerator, denominator, starts}) => {
      const store: AppStore = aSongStore({
        timeSignature: {numerator, denominator},
      });
      store.dispatch(
        splitInserted({
          piece: {key: 36, bar: 0, position: 4, columnCount: 4},
          noteCount: 3,
          dynamic: Dynamic.Normal,
        }),
      );

      expect(
        [4, 5, 6, 7].flatMap((position: number): ColumnHit[] =>
          selectHitsInColumn(store.getState())({bar: 0, position}),
        ).length,
      ).toBe(starts);
    },
  );

  it('find a split at each of its columns, and none beside it', () => {
    const store: AppStore = aSongStore({
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
    });
    store.dispatch(
      splitInserted({
        piece: {key: 36, bar: 0, position: 4, columnCount: 2},
        noteCount: 3,
        dynamic: Dynamic.Normal,
      }),
    );

    expect(
      [3, 4, 5, 6].map(
        (position: number) =>
          selectVisibleSplitAt(store.getState(), {key: 36, bar: 0, position})
            ?.id,
      ),
    ).toStrictEqual([undefined, '36-0-4', '36-0-4', undefined]);
  });

  it('find a placed hit, which can then be undone', () => {
    const store: AppStore = createAppStore();
    const emptyState: AppState = store.getState();

    store.dispatch(hitToggled({place: kick, dynamic: Dynamic.Ghost}));

    expect([
      selectSoundingHitAt(emptyState, kick)?.dynamic,
      selectCanUndo(emptyState),
      selectSoundingHitAt(store.getState(), kick)?.dynamic,
      selectCanUndo(store.getState()),
    ]).toStrictEqual([undefined, false, Dynamic.Ghost, true]);
  });

  it('find only the hits of the top block in a column that blocks cover', () => {
    const verseSnare: PatternHit = {
      key: 38,
      column: 12,
      dynamic: Dynamic.Accent,
      velocity: 120,
    };
    const fillKick: PatternHit = {
      key: 36,
      column: 0,
      dynamic: Dynamic.Ghost,
      velocity: 40,
    };
    const store: AppStore = aSongStore({
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
      bars: 2,
      drumPatterns: sliceStateOf([
        aPattern({
          id: 'verse',
          beatCount: 4,
          timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
          hits: [verseSnare],
        }),
        aPattern({
          id: 'fill',
          beatCount: 1,
          timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
          hits: [fillKick],
        }),
      ]),
      drumBlocks: sliceStateOf<Block>([]),
    });
    store.dispatch(
      blockPlaced({patternId: 'verse', column: {bar: 0, position: 0}}),
    );
    store.dispatch(
      blockPlaced({patternId: 'verse', column: {bar: 1, position: 0}}),
    );
    store.dispatch(
      blockPlaced({patternId: 'fill', column: {bar: 1, position: 12}}),
    );
    const state: AppState = store.getState();

    expect([
      selectHitsInColumn(state)({bar: 0, position: 12}),
      selectHitsInColumn(state)({bar: 1, position: 12}),
      selectPatternLookAt(state, {bar: 1, position: 12})?.id,
    ]).toStrictEqual([[verseSnare], [fillKick], 'fill']);
  });

  it.each([
    {beatCount: 4, columnCounts: [16, 16, 16]},
    {beatCount: 8, columnCounts: [16, 16, 32]},
  ])(
    'draw blocks in bars 1 to 3 with $columnCounts columns after their pattern is made 8 beats long and then $beatCount',
    ({beatCount, columnCounts}) => {
      const store: AppStore = aSongStore({
        timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
        bars: 4,
        drumPatterns: sliceStateOf([
          aPattern({
            id: 'verse',
            beatCount: 4,
            timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
          }),
        ]),
      });
      store.dispatch(barsFilled({patternId: 'verse', first: 0, last: 2}));
      [8, beatCount].forEach((newBeatCount: number) =>
        store.dispatch(
          patternLengthSet({
            patternId: 'verse',
            beatCount: newBeatCount,
          }),
        ),
      );
      const state: AppState = store.getState();

      expect(
        selectBlocks(state).map(
          (block: Block) => selectBlockPiece(state, block)?.columnCount,
        ),
      ).toStrictEqual(columnCounts);
    },
  );
});
