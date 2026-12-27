import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {extractAProperty} from 'korimsoft-tyfun';
import {
  FakeOutput,
  type ScheduledRound,
} from '../fixtures/fake-audio-output.ts';
import {
  type PreviewPlayer,
  type PreviewSound,
  createPreviewPlayer,
} from './preview-player.ts';

type PlayerSetup = {
  sound: PreviewSound;
  isLooping: boolean;
  loopPause: number;
};

type GivenPlayer = {
  player: PreviewPlayer;
  output: FakeOutput;
  setup: PlayerSetup;
  endCount: () => number;
  advanceTo: (seconds: number) => void;
};

// 0.8 s each, at 1000 Hz.
const pluck: PreviewSound = {
  samples: new Float32Array(800).fill(0.5),
  sampleRate: 1000,
};
const changedPluck: PreviewSound = {
  samples: new Float32Array(800).fill(0.3),
  sampleRate: 1000,
};
const silence: PreviewSound = {samples: new Float32Array(0), sampleRate: 1000};

function givenAPlayer(setup: PlayerSetup): GivenPlayer {
  const output: FakeOutput = new FakeOutput();
  let ends: number = 0;
  const player: PreviewPlayer = createPreviewPlayer(output, {
    soundNow: (): PreviewSound => setup.sound,
    isLooping: (): boolean => setup.isLooping,
    loopPauseSeconds: (): number => setup.loopPause,
    onEnd: (): void => {
      ends += 1;
    },
  });

  return {
    player,
    output,
    setup,
    endCount: (): number => ends,
    advanceTo: (seconds: number): void => {
      jest.advanceTimersByTime(Math.round((seconds - output.seconds) * 1000));
      output.seconds = seconds;
    },
  };
}

function startTimes(output: FakeOutput): number[] {
  return output.rounds.map(
    extractAProperty<ScheduledRound, number>('startTime'),
  );
}

describe('createPreviewPlayer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('plays the sound at once', () => {
    const given: GivenPlayer = givenAPlayer({
      sound: pluck,
      isLooping: false,
      loopPause: 0.25,
    });
    given.output.seconds = 2;

    given.player.play();

    expect(
      given.output.rounds.map(({sound, startTime}) => ({sound, startTime})),
    ).toStrictEqual([{sound: pluck, startTime: 2}]);
  });

  it('ends when the sound ends, with the loop off', () => {
    const given: GivenPlayer = givenAPlayer({
      sound: pluck,
      isLooping: false,
      loopPause: 0.25,
    });
    given.player.play();

    given.advanceTo(0.8);
    given.output.rounds[0]?.end();

    expect([given.endCount(), given.output.rounds.length]).toStrictEqual([
      1, 1,
    ]);
  });

  it('silences the sound at once on stop, without reporting an end', () => {
    const given: GivenPlayer = givenAPlayer({
      sound: pluck,
      isLooping: false,
      loopPause: 0.25,
    });
    given.player.play();

    given.advanceTo(0.3);
    given.player.stop();

    expect([given.output.rounds[0]?.isStopped, given.endCount()]).toStrictEqual(
      [true, 0],
    );
  });

  it('plays a sound changed while it plays as it was: the change is not played', () => {
    const given: GivenPlayer = givenAPlayer({
      sound: pluck,
      isLooping: false,
      loopPause: 0.25,
    });
    given.player.play();

    given.advanceTo(0.3);
    given.setup.sound = changedPluck;
    given.advanceTo(0.8);
    given.output.rounds[0]?.end();

    expect(given.output.rounds.map(extractAProperty('sound'))).toStrictEqual([
      pluck,
    ]);
  });

  it('ends at once for a sound with no samples', () => {
    const given: GivenPlayer = givenAPlayer({
      sound: silence,
      isLooping: false,
      loopPause: 0.25,
    });

    given.player.play();

    expect([given.endCount(), given.output.rounds.length]).toStrictEqual([
      1, 0,
    ]);
  });

  describe('looping', () => {
    it('does not queue the next round until 0.1 s before the end: none at 0.69 s of a 0.8 s round', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.69);

      expect(startTimes(given.output)).toStrictEqual([0]);
    });

    it('queues the next round 0.1 s before the end, to start after a pause of 0.25 s: at 1.05 s', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.7);

      expect(startTimes(given.output)).toStrictEqual([0, 1.05]);
    });

    it('takes the pause as it is when the next round is queued: 0.5 s set at 0.3 s starts the next round at 1.3 s', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.3);
      given.setup.loopPause = 0.5;
      given.advanceTo(0.7);

      expect(startTimes(given.output)).toStrictEqual([0, 1.3]);
    });

    it('starts the next round right as the round ends with a pause of 0 s: at 0.8 s', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0,
      });
      given.player.play();

      given.advanceTo(0.7);

      expect(startTimes(given.output)).toStrictEqual([0, 0.8]);
    });

    it('plays each round as the sound is when it is queued: a change at 0.3 s is heard from the second round', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.3);
      given.setup.sound = changedPluck;
      given.advanceTo(0.7);

      expect(given.output.rounds.map(extractAProperty('sound'))).toStrictEqual([
        pluck,
        changedPluck,
      ]);
    });

    it('keeps looping: the second round ends at 1.85 s, the third is queued 0.1 s before, to start at 2.1 s', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.8);
      given.output.rounds[0]?.end();
      given.advanceTo(1.75);

      expect([startTimes(given.output), given.endCount()]).toStrictEqual([
        [0, 1.05, 2.1],
        0,
      ]);
    });

    it('stops every round on stop, the queued one too', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.75);
      given.player.stop();

      expect(
        given.output.rounds.map(extractAProperty('isStopped')),
      ).toStrictEqual([true, true]);
    });

    it('starts the next round after the pause of 0.25 s when a round ends before it was queued', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.output.seconds = 0.8;
      given.output.rounds[0]?.end();

      expect([startTimes(given.output), given.endCount()]).toStrictEqual([
        [0, 1.05],
        0,
      ]);
    });

    it('ends when the next round has no samples', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.setup.sound = silence;
      given.advanceTo(0.8);
      given.output.rounds[0]?.end();

      expect([given.output.rounds.length, given.endCount()]).toStrictEqual([
        1, 1,
      ]);
    });
  });

  describe('switching the loop while the sound plays', () => {
    it('off before the next round is queued: the round ends, then the sound', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.3);
      given.setup.isLooping = false;
      given.player.loopSwitched();
      given.advanceTo(0.8);
      given.output.rounds[0]?.end();

      expect([startTimes(given.output), given.endCount()]).toStrictEqual([
        [0],
        1,
      ]);
    });

    it('off after the next round is queued: the queued round is taken back, then the sound ends with its round', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.75);
      given.setup.isLooping = false;
      given.player.loopSwitched();
      given.advanceTo(0.8);
      given.output.rounds[0]?.end();

      expect([
        given.output.rounds.map(extractAProperty('isStopped')),
        given.endCount(),
      ]).toStrictEqual([[false, true], 1]);
    });

    it('off in the pause between rounds: the next round is taken back, and the sound ends', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.8);
      given.output.rounds[0]?.end();
      given.advanceTo(0.9);
      given.setup.isLooping = false;
      given.player.loopSwitched();

      expect([
        given.output.rounds.map(extractAProperty('isStopped')),
        given.endCount(),
      ]).toStrictEqual([[false, true], 1]);
    });

    it('off in the pause before a sound shorter than 0.1 s: both rounds waiting to start are taken back, and the sound ends', () => {
      const blip: PreviewSound = {
        samples: new Float32Array(50).fill(0.5),
        sampleRate: 1000,
      };
      const given: GivenPlayer = givenAPlayer({
        sound: blip,
        isLooping: true,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.05);
      given.output.rounds[0]?.end();
      given.advanceTo(0.26);
      given.setup.isLooping = false;
      given.player.loopSwitched();

      expect([
        given.output.rounds.map(({startTime, isStopped}) => ({
          startTime,
          isStopped,
        })),
        given.endCount(),
      ]).toStrictEqual([
        [
          {startTime: 0, isStopped: false},
          {startTime: 0.3, isStopped: true},
          {startTime: 0.6, isStopped: true},
        ],
        1,
      ]);
    });

    it('on early in the round: the next round is queued 0.1 s before the end', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: false,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.3);
      given.setup.isLooping = true;
      given.player.loopSwitched();
      given.advanceTo(0.7);

      expect(startTimes(given.output)).toStrictEqual([0, 1.05]);
    });

    it('on in the last 0.1 s of the round: the next round is queued at once, to start after the pause', () => {
      const given: GivenPlayer = givenAPlayer({
        sound: pluck,
        isLooping: false,
        loopPause: 0.25,
      });
      given.player.play();

      given.advanceTo(0.75);
      given.setup.isLooping = true;
      given.player.loopSwitched();

      expect(startTimes(given.output)).toStrictEqual([0, 1.05]);
    });
  });
});
