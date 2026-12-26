import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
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
  selectSecondsPerColumn,
  selectTimeSignature,
} from './selectors.ts';
import {hitToggled} from './songSlice.ts';
import {BeatUnit} from './time-signature.ts';

const kick: Place = {key: 36, bar: 0, position: 0};

function stateInSixEight(): AppState {
  return createAppStore({
    song: historyOf({
      timeSignature: {numerator: 6, denominator: BeatUnit.Eighth},
      beatsPerMinute: 80,
      bars: 5,
      drumTrack: emptyTrack,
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
        (hit: Hit) => hit.key,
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
});
