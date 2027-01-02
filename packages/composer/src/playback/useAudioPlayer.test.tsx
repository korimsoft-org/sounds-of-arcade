import {roundTo} from 'korimsoft-korimath';
import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {type RenderHookResult, act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {Dynamic} from '../dynamics/dynamic.ts';
import {
  barCountSet,
  denominatorPicked,
  hitToggled,
  splitInserted,
  numeratorSet,
  patternCreated,
  patternHitToggled,
  patternLengthSet,
  tempoSet,
} from '../song/songSlice.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {undone} from '../undo/undoable.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import type {Place} from '../track/track.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {FakeAudioOutput, type FakeNote} from '../fixtures/fake-audio-output.ts';
import {LoopMode, barClicked, loopModeToggled} from './playbackSlice.ts';
import type {AudioOutputFactory} from './audio-output/audio-output.ts';
import type {Player} from './player.ts';
import {
  selectIsAnythingPlaying,
  selectIsPlaying,
  selectIsSoundMissing,
} from './selectors.ts';
import {useAudioPlayer} from './useAudioPlayer.ts';

const kick: number = 36;
const snare: number = 38;

const kickInBarOne: Place = {key: kick, bar: 0, position: 0};
const snareInBarTwo: Place = {key: snare, bar: 1, position: 0};

let store: AppStore;
let output: FakeAudioOutput;
let hook: RenderHookResult<Player, unknown>;
let player: Player;

function renderPlayer(
  createOutput: AudioOutputFactory,
): RenderHookResult<Player, unknown> {
  return renderHook(() => useAudioPlayer(createOutput), {
    wrapper: ({children}: {children: ReactNode}) => (
      <Provider store={store}>{children}</Provider>
    ),
  });
}

function dispatch(action: Parameters<AppStore['dispatch']>[0]): void {
  act(() => {
    store.dispatch(action);
  });
}

async function letSoundsLoad(): Promise<void> {
  await act(() => jest.advanceTimersByTimeAsync(0));
}

function letPass(milliseconds: number): void {
  for (
    let passedMilliseconds: number = 0;
    passedMilliseconds < milliseconds;
    passedMilliseconds += 5
  ) {
    output.seconds += 0.005;
    act(() => {
      jest.advanceTimersByTime(5);
    });
  }
}

function playedKeys(): number[] {
  return output.notes.map((note: FakeNote) => note.key);
}

describe('useAudioPlayer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    store = createAppStore();
    // A bar of 4/4 lasts 2 s at 120 beats per minute.
    store.dispatch(barCountSet(2));
    store.dispatch(numeratorSet(4));
    store.dispatch(denominatorPicked(BeatUnit.Quarter));
    store.dispatch(tempoSet(120));
    store.dispatch(
      hitToggled({
        place: kickInBarOne,
        dynamic: Dynamic.Normal,
      }),
    );
    store.dispatch(
      hitToggled({
        place: snareInBarTwo,
        dynamic: Dynamic.Normal,
      }),
    );
    output = new FakeAudioOutput();
    hook = renderPlayer(async () => output);
    player = hook.result.current;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('loops the song on opening', async () => {
    act(() => player.play());
    await letSoundsLoad();
    letPass(4200);

    expect(playedKeys()).toStrictEqual([kick, snare, kick]);
  });

  it('plays once from the clicked bar and ends when no loop is on', async () => {
    dispatch(loopModeToggled(LoopMode.Song));
    dispatch(barClicked(1));
    act(() => player.play());
    await letSoundsLoad();
    letPass(2200);

    expect([playedKeys(), selectIsPlaying(store.getState())]).toStrictEqual([
      [snare],
      false,
    ]);
  });

  it('plays a hit placed while the song plays', async () => {
    act(() => player.play());
    await letSoundsLoad();
    letPass(500);
    dispatch(
      hitToggled({
        place: {key: snare, bar: 0, position: 8},
        dynamic: Dynamic.Ghost,
      }),
    );
    letPass(1000);

    expect(playedKeys()).toStrictEqual([kick, snare]);
  });

  it('spreads a triplet evenly over the half second of beat 1', async () => {
    dispatch(
      splitInserted({
        piece: {key: snare, bar: 0, position: 0, columnCount: 4},
        noteCount: 3,
        dynamic: Dynamic.Normal,
      }),
    );
    act(() => player.play());
    await letSoundsLoad();
    letPass(600);

    const [firstTime, ...laterTimes]: number[] = output.notes
      .filter((note: FakeNote) => note.key === snare)
      .map((note: FakeNote) => note.startTime);
    expect(
      laterTimes.map((time: number) => roundTo(time - firstTime, 3)),
    ).toStrictEqual([0.167, 0.333]);
  });

  it('silences what sounds on stop, and plays nothing more', async () => {
    act(() => player.play());
    await letSoundsLoad();
    letPass(100);
    const stopTime: number = output.seconds;
    act(() => player.stop());
    letPass(3000);

    expect([
      output.notes.map((note: FakeNote) => note.stoppedAt),
      selectIsPlaying(store.getState()),
      player.placeNow(),
    ]).toStrictEqual([[stopTime], false, null]);
  });

  it('stays silent when stop is pressed before the sounds are loaded', async () => {
    act(() => player.play());
    act(() => player.stop());
    await letSoundsLoad();
    letPass(1000);

    expect(playedKeys()).toStrictEqual([]);
  });

  it('jumps to a clicked bar while the song plays', async () => {
    act(() => player.play());
    await letSoundsLoad();
    letPass(500);
    act(() => player.startFromBar(1));
    letPass(50);

    expect([playedKeys(), player.placeNow()?.bar]).toStrictEqual([
      [kick, snare],
      1,
    ]);
  });

  it('only marks a clicked bar while the song is stopped', async () => {
    act(() => player.startFromBar(1));
    await letSoundsLoad();
    letPass(500);

    expect([playedKeys(), store.getState().playback.clickedBar]).toStrictEqual([
      [],
      1,
    ]);
  });

  it('plays a drum alone, at full gain for velocity 127', async () => {
    act(() => player.playDrum(snare, 127));
    await letSoundsLoad();

    expect(output.notes).toMatchObject([{key: snare, gain: 1}]);
  });

  function createPatternWithSnare(): string {
    const patternId: string = 'snare';
    dispatch(patternCreated(aPattern({id: patternId, beatCount: 1})));
    dispatch(
      patternHitToggled({
        patternId,
        place: {key: snare, column: 0},
        dynamic: Dynamic.Normal,
      }),
    );
    return patternId;
  }

  it('repeats a pattern of one beat alone, every 0.5 s, in place of the song', async () => {
    const patternId: string = createPatternWithSnare();
    act(() => player.play());
    await letSoundsLoad();
    act(() => player.playPattern(patternId));
    letPass(1200);

    expect([playedKeys(), selectIsPlaying(store.getState())]).toStrictEqual([
      [kick, snare, snare, snare],
      false,
    ]);
  });

  it('goes on in the new length when the pattern it plays gets longer: 2 beats last 1 s', async () => {
    const patternId: string = createPatternWithSnare();
    act(() => player.playPattern(patternId));
    await letSoundsLoad();
    letPass(100);
    dispatch(
      patternLengthSet({
        patternId,
        beatCount: 2,
      }),
    );
    letPass(1200);

    expect(playedKeys()).toStrictEqual([snare, snare]);
  });

  it('ends when the pattern it plays is gone', async () => {
    const patternId: string = createPatternWithSnare();
    act(() => player.playPattern(patternId));
    await letSoundsLoad();
    dispatch(undone());
    dispatch(undone());
    letPass(400);

    expect(selectIsAnythingPlaying(store.getState())).toBe(false);
  });

  it('reports sounds that fail to load, and loads them again at the next try', async () => {
    hook.unmount();
    let tryCount: number = 0;
    const flakyPlayer: Player = renderPlayer(async () => {
      tryCount += 1;
      if (tryCount === 1) {
        throw new Error('offline');
      }
      return output;
    }).result.current;
    act(() => flakyPlayer.play());
    await letSoundsLoad();
    const isMissingAfterFailure: boolean = selectIsSoundMissing(
      store.getState(),
    );
    const isPlayingAfterFailure: boolean = selectIsPlaying(store.getState());
    act(() => flakyPlayer.play());
    await letSoundsLoad();

    expect([
      isMissingAfterFailure,
      isPlayingAfterFailure,
      selectIsSoundMissing(store.getState()),
      playedKeys(),
    ]).toStrictEqual([true, false, false, [kick]]);
  });

  it('starts again from the first bar when Play is pressed while the song plays', async () => {
    act(() => player.play());
    await letSoundsLoad();
    letPass(500);
    act(() => player.play());
    letPass(50);

    expect(playedKeys()).toStrictEqual([kick, kick]);
  });

  it('lets the last hits ring out when the song ends by itself', async () => {
    dispatch(loopModeToggled(LoopMode.Song));
    act(() => player.play());
    await letSoundsLoad();
    letPass(4200);

    expect([
      selectIsPlaying(store.getState()),
      output.notes.map((note: FakeNote) => note.stoppedAt),
    ]).toStrictEqual([false, [null, null]]);
  });

  it('goes on with the pattern it plays when a bar is clicked', async () => {
    const patternId: string = createPatternWithSnare();
    act(() => player.playPattern(patternId));
    await letSoundsLoad();
    letPass(100);
    act(() => player.startFromBar(1));
    letPass(100);

    expect(playedKeys()).toStrictEqual([snare]);
  });

  it('stays silent when it is taken off the page before the sounds are loaded', async () => {
    act(() => player.play());
    hook.unmount();
    await letSoundsLoad();
    letPass(100);

    expect(playedKeys()).toStrictEqual([]);
  });

  it('stays the same player when the song changes', () => {
    dispatch(tempoSet(90));

    expect(hook.result.current).toBe(player);
  });
});
