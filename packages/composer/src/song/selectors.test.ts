import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {type AppStore, type RootState, createAppStore} from '../store/store.ts';
import {type Place, emptyTrack} from '../track/track.ts';
import {historyOf} from '../undo/undoable.ts';
import {
  selectBarCount,
  selectBeatsPerMinute,
  selectCanUndo,
  selectColumnsPerBar,
  selectColumnsPerBeat,
  selectHitAt,
  selectTimeSignature,
} from './selectors.ts';
import {hitToggled} from './songSlice.ts';
import {BeatUnit} from './time-signature.ts';

const kick: Place = {key: 36, bar: 0, position: 0};

function stateInSixEight(): RootState {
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
    const state: RootState = stateInSixEight();

    expect([
      selectTimeSignature(state),
      selectBeatsPerMinute(state),
      selectBarCount(state),
    ]).toStrictEqual([{numerator: 6, denominator: 8}, 80, 5]);
  });

  it('give a bar of 6/8 twelve columns, in beats of six', () => {
    const state: RootState = stateInSixEight();

    expect([
      selectColumnsPerBar(state),
      selectColumnsPerBeat(state),
    ]).toStrictEqual([12, 6]);
  });

  it('find a placed hit, which can then be undone', () => {
    const store: AppStore = createAppStore();
    const emptyState: RootState = store.getState();

    store.dispatch(hitToggled({place: kick, dynamic: Dynamic.Ghost}));

    expect([
      selectHitAt(emptyState, kick)?.dynamic,
      selectCanUndo(emptyState),
      selectHitAt(store.getState(), kick)?.dynamic,
      selectCanUndo(store.getState()),
    ]).toStrictEqual([undefined, false, Dynamic.Ghost, true]);
  });
});
