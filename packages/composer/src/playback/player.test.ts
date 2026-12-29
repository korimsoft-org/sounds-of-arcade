import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {
  barCountSet,
  denominatorPicked,
  hitToggled,
  numeratorSet,
  patternCreated,
  patternHitToggled,
  patternLengthSet,
  tempoSet,
} from '../song/songSlice.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {PatternUnit, aPatternLength} from '../patterns/pattern.ts';
import {undone} from '../undo/undoable.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import type {Place} from '../track/track.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {FakeAudioOutput, type FakeNote} from '../fixtures/fake-audio-output.ts';
import {LoopMode, barClicked, loopModeToggled} from './playbackSlice.ts';
import {type Player, createPlayer} from './player.ts';
import {
  selectIsAnythingPlaying,
  selectIsPlaying,
  selectIsSoundMissing,
} from './selectors.ts';

const kick: number = 36;
const snare: number = 38;

const kickInBarOne: Place = {key: kick, bar: 0, position: 0};
const snareInBarTwo: Place = {key: snare, bar: 1, position: 0};

let store: AppStore;
let output: FakeAudioOutput;
let player: Player;

async function letSoundsLoad(): Promise<void> {
  await jest.advanceTimersByTimeAsync(0);
}

function letPass(milliseconds: number): void {
  for (
    let passedMilliseconds: number = 0;
    passedMilliseconds < milliseconds;
    passedMilliseconds += 5
  ) {
    output.seconds += 0.005;
    jest.advanceTimersByTime(5);
  }
}

function playedKeys(): number[] {
  return output.notes.map((note: FakeNote) => note.key);
}

describe('createPlayer', () => {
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
    player = createPlayer(store, async () => output);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('loops the song on opening', async () => {
    player.play();
    await letSoundsLoad();
    letPass(4200);

    expect(playedKeys()).toStrictEqual([kick, snare, kick]);
  });

  it('plays once from the clicked bar and ends when no loop is on', async () => {
    store.dispatch(loopModeToggled(LoopMode.Song));
    store.dispatch(barClicked(1));
    player.play();
    await letSoundsLoad();
    letPass(2200);

    expect([playedKeys(), selectIsPlaying(store.getState())]).toStrictEqual([
      [snare],
      false,
    ]);
  });

  it('plays a hit placed while the song plays', async () => {
    player.play();
    await letSoundsLoad();
    letPass(500);
    store.dispatch(
      hitToggled({
        place: {key: snare, bar: 0, position: 8},
        dynamic: Dynamic.Ghost,
      }),
    );
    letPass(1000);

    expect(playedKeys()).toStrictEqual([kick, snare]);
  });

  it('silences what sounds on stop, and plays nothing more', async () => {
    player.play();
    await letSoundsLoad();
    letPass(100);
    const stopTime: number = output.seconds;
    player.stop();
    letPass(3000);

    expect([
      output.notes.map((note: FakeNote) => note.stoppedAt),
      selectIsPlaying(store.getState()),
      player.placeNow(),
    ]).toStrictEqual([[stopTime], false, null]);
  });

  it('stays silent when stop is pressed before the sounds are loaded', async () => {
    player.play();
    player.stop();
    await letSoundsLoad();
    letPass(1000);

    expect(playedKeys()).toStrictEqual([]);
  });

  it('jumps to a clicked bar while the song plays', async () => {
    player.play();
    await letSoundsLoad();
    letPass(500);
    player.startFromBar(1);
    letPass(50);

    expect([playedKeys(), player.placeNow()?.bar]).toStrictEqual([
      [kick, snare],
      1,
    ]);
  });

  it('only marks a clicked bar while the song is stopped', async () => {
    player.startFromBar(1);
    await letSoundsLoad();
    letPass(500);

    expect([playedKeys(), store.getState().playback.clickedBar]).toStrictEqual([
      [],
      1,
    ]);
  });

  it('plays a drum alone, at full gain for velocity 127', async () => {
    player.playDrum(snare, 127);
    await letSoundsLoad();

    expect(output.notes).toMatchObject([{key: snare, gain: 1}]);
  });

  function createPatternWithSnare(): string {
    const patternId: string = 'snare';
    store.dispatch(
      patternCreated(
        aPattern({id: patternId, ...aPatternLength(1, PatternUnit.Beat)}),
      ),
    );
    store.dispatch(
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
    player.play();
    await letSoundsLoad();
    player.playPattern(patternId);
    letPass(1200);

    expect([playedKeys(), selectIsPlaying(store.getState())]).toStrictEqual([
      [kick, snare, snare, snare],
      false,
    ]);
  });

  it('goes on in the new length when the pattern it plays gets longer: 2 beats last 1 s', async () => {
    const patternId: string = createPatternWithSnare();
    player.playPattern(patternId);
    await letSoundsLoad();
    letPass(100);
    store.dispatch(
      patternLengthSet({
        patternId,
        length: aPatternLength(2, PatternUnit.Beat),
      }),
    );
    letPass(1200);

    expect(playedKeys()).toStrictEqual([snare, snare]);
  });

  it('ends when the pattern it plays is gone', async () => {
    const patternId: string = createPatternWithSnare();
    player.playPattern(patternId);
    await letSoundsLoad();
    store.dispatch(undone());
    store.dispatch(undone());
    letPass(400);

    expect(selectIsAnythingPlaying(store.getState())).toBe(false);
  });

  it('reports sounds that fail to load, and loads them again at the next try', async () => {
    let tryCount: number = 0;
    const flakyPlayer: Player = createPlayer(store, async () => {
      tryCount += 1;
      if (tryCount === 1) {
        throw new Error('offline');
      }
      return output;
    });
    flakyPlayer.play();
    await letSoundsLoad();
    const isMissingAfterFailure: boolean = selectIsSoundMissing(
      store.getState(),
    );
    const isPlayingAfterFailure: boolean = selectIsPlaying(store.getState());
    flakyPlayer.play();
    await letSoundsLoad();

    expect([
      isMissingAfterFailure,
      isPlayingAfterFailure,
      selectIsSoundMissing(store.getState()),
      playedKeys(),
    ]).toStrictEqual([true, false, false, [kick]]);
  });
});
