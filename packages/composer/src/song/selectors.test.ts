import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {aSongStore} from '../fixtures/a-song-store.ts';
import type {Block, BlockPiece} from '../patterns/block.ts';
import {
  type PatternHit,
  PatternUnit,
  aPatternLength,
} from '../patterns/pattern.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import {type AppStore, type AppState, createAppStore} from '../store/store.ts';
import {type HitSound, type Place} from '../track/track.ts';
import {
  selectBarCount,
  selectBeatsPerMinute,
  selectBlockPieces,
  selectBlocks,
  selectCanUndo,
  selectColumnsPerBar,
  selectColumnsPerBeat,
  selectHitsInColumn,
  selectPatternLookAt,
  selectSoundingHitAt,
  selectSecondsPerColumn,
  selectTimeSignature,
} from './selectors.ts';
import {
  barsFilled,
  blockPlaced,
  hitToggled,
  patternLengthSet,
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
          unit: PatternUnit.Bar,
          unitCount: 1,
          timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
          hits: [verseSnare],
        }),
        aPattern({
          id: 'fill',
          unit: PatternUnit.Beat,
          unitCount: 1,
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
    {bars: 1, columnCounts: [16, 16, 16]},
    {bars: 2, columnCounts: [16, 16, 32]},
  ])(
    'draw blocks in bars 1 to 3 with $columnCounts columns after their pattern is made 2 bars long and then $bars',
    ({bars, columnCounts}) => {
      const store: AppStore = aSongStore({
        timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
        bars: 4,
        drumPatterns: sliceStateOf([
          aPattern({
            id: 'verse',
            unit: PatternUnit.Bar,
            unitCount: 1,
            timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
          }),
        ]),
      });
      store.dispatch(barsFilled({patternId: 'verse', first: 0, last: 2}));
      [2, bars].forEach((unitCount: number) =>
        store.dispatch(
          patternLengthSet({
            patternId: 'verse',
            length: aPatternLength(unitCount, PatternUnit.Bar),
          }),
        ),
      );
      const state: AppState = store.getState();

      expect(
        selectBlocks(state).flatMap((block: Block) =>
          selectBlockPieces(state, block).map(
            ({columnCount}: BlockPiece) => columnCount,
          ),
        ),
      ).toStrictEqual(columnCounts);
    },
  );
});
