export type PreviewSound = {
  samples: Float32Array<ArrayBuffer>;
  sampleRate: number;
};

export type PlayingSound = {
  stop: () => void;
};

export type AudioOutput = {
  currentTime: () => number;
  play: (
    sound: PreviewSound,
    startTime: number,
    onEnded: () => void,
  ) => PlayingSound;
};

export type PreviewSource = {
  soundNow: () => PreviewSound;
  isLooping: () => boolean;
  loopPauseSeconds: () => number;
  onEnd: () => void;
};

export type PreviewPlayer = {
  play: () => void;
  stop: () => void;
  loopSwitched: () => void;
};

type Round = {
  playing: PlayingSound;
  startTime: number;
  endTime: number;
};

// The next round of a loop is handed to the audio output this long before the current one ends, so it starts on time after the pause.
const lookaheadSeconds = 0.1;

export function createPreviewPlayer(
  output: AudioOutput,
  source: PreviewSource,
): PreviewPlayer {
  let currentRound: Round | undefined;
  let queuedRound: Round | undefined;
  let lookaheadTimer: ReturnType<typeof setTimeout> | undefined;

  function startRound(startTime: number): Round | undefined {
    const sound: PreviewSound = source.soundNow();
    if (sound.samples.length === 0) {
      return undefined;
    }

    const round: Round = {
      startTime,
      endTime: startTime + sound.samples.length / sound.sampleRate,
      playing: output.play(sound, startTime, () => roundEnded(round)),
    };
    return round;
  }

  function becomeCurrent(round: Round | undefined): void {
    currentRound = round;
    queuedRound = undefined;
    clearTimeout(lookaheadTimer);

    if (currentRound === undefined) {
      source.onEnd();
      return;
    }

    const secondsToLookahead: number =
      currentRound.endTime - lookaheadSeconds - output.currentTime();
    lookaheadTimer = setTimeout(
      queueNextRound,
      Math.max(0, secondsToLookahead * 1000),
    );
  }

  function queueNextRound(): void {
    if (
      currentRound !== undefined &&
      queuedRound === undefined &&
      source.isLooping()
    ) {
      queuedRound = startRound(
        currentRound.endTime + source.loopPauseSeconds(),
      );
    }
  }

  // A stopped round reports its end too: only the end of the current round counts.
  function roundEnded(round: Round): void {
    if (round !== currentRound) {
      return;
    }
    if (queuedRound === undefined && source.isLooping()) {
      becomeCurrent(
        startRound(output.currentTime() + source.loopPauseSeconds()),
      );
      return;
    }
    becomeCurrent(queuedRound);
  }

  function stop(): void {
    clearTimeout(lookaheadTimer);
    const stoppedRounds: (Round | undefined)[] = [currentRound, queuedRound];
    currentRound = undefined;
    queuedRound = undefined;
    stoppedRounds.forEach((round: Round | undefined) => round?.playing.stop());
  }

  return {
    play(): void {
      stop();
      becomeCurrent(startRound(output.currentTime()));
    },
    stop,
    loopSwitched(): void {
      if (currentRound === undefined) {
        return;
      }
      const now: number = output.currentTime();
      if (source.isLooping()) {
        if (now >= currentRound.endTime - lookaheadSeconds) {
          queueNextRound();
        }
      } else if (now < currentRound.startTime) {
        stop();
        source.onEnd();
      } else if (queuedRound !== undefined) {
        queuedRound.playing.stop();
        queuedRound = undefined;
      }
    },
  };
}
