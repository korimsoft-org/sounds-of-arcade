import type {
  AudioOutput,
  PlayingSound,
  PreviewSound,
} from '../preview-player/preview-player.ts';

export type ScheduledRound = {
  sound: PreviewSound;
  startTime: number;
  isStopped: boolean;
  end: () => void;
};

// Web Audio cannot run in jsdom. Like a Web Audio source, a fake round reports its end also when it is stopped.
export class FakeOutput implements AudioOutput {
  seconds: number = 0;
  rounds: ScheduledRound[] = [];

  currentTime(): number {
    return this.seconds;
  }

  play(
    sound: PreviewSound,
    startTime: number,
    onEnded: () => void,
  ): PlayingSound {
    const round: ScheduledRound = {
      sound,
      startTime,
      isStopped: false,
      end: onEnded,
    };
    this.rounds.push(round);

    return {
      stop: (): void => {
        round.isStopped = true;
        onEnded();
      },
    };
  }
}
