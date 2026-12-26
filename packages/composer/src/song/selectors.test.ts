import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {aPattern} from '../patterns/a-pattern.ts';
import {aSongStore} from '../patterns/a-song-store.ts';
import {type PatternHit, PatternUnit} from '../patterns/pattern.ts';
import {type AppStore, type AppState, createAppStore} from '../store/store.ts';
import {type Hit, type Place, emptyTrack} from '../track/track.ts';
import {historyOf} from '../undo/undoable.ts';
import {
  selectBarCount,
  selectBeatsPerMinute,
  selectCanUndo,
  selectColumnsPerBar,
  selectColumnsPerBeat,
  selectHitAt,
  selectHitsInColumn,
  selectPatternAt,
  selectSecondsPerColumn,
  selectTimeSignature,
} from './selectors.ts';
import {blockPlaced, hitToggled} from './songSlice.ts';
import {BeatUnit} from './time-signature.ts';

const kick: Place = {key: 36, bar: 0, position: 0};

function stateInSixEight(): AppState {
  return createAppStore({
    song: historyOf({
      timeSignature: {numerator: 6, denominator: BeatUnit.Eighth},
      beatsPerMinute: 80,
      bars: 5,
      drumTrack: emptyTrack,
      drumPatterns: [],
      drumBlocks: [],
    }),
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
      selectHitsInColumn(store.getState(), {bar: 1, position: 4}).map(
        (hit: Hit | PatternHit) => hit.key,
      ),
    ).toStrictEqual([36, 38]);
  });

  it('find a placed hit, which can then be undone', () => {
    const store: AppStore = createAppStore();
    const emptyState: AppState = store.getState();

    store.dispatch(hitToggled({place: kick, dynamic: Dynamic.Ghost}));

    expect([
      selectHitAt(emptyState, kick)?.dynamic,
      selectCanUndo(emptyState),
      selectHitAt(store.getState(), kick)?.dynamic,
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
      drumPatterns: [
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
      ],
      drumBlocks: [],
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
      selectHitsInColumn(state, {bar: 0, position: 12}),
      selectHitsInColumn(state, {bar: 1, position: 12}),
      selectPatternAt(state, {bar: 1, position: 12})?.id,
    ]).toStrictEqual([[verseSnare], [fillKick], 'fill']);
  });
});
