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
  let current: Round | undefined;
  let queued: Round | undefined;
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
    current = round;
    queued = undefined;
    clearTimeout(lookaheadTimer);

    if (current === undefined) {
      source.onEnd();
      return;
    }

    const secondsToLookahead: number =
      current.endTime - lookaheadSeconds - output.currentTime();
    lookaheadTimer = setTimeout(
      queueNextRound,
      Math.max(0, secondsToLookahead * 1000),
    );
  }

  function queueNextRound(): void {
    if (current !== undefined && queued === undefined && source.isLooping()) {
      queued = startRound(current.endTime + source.loopPauseSeconds());
    }
  }

  // A stopped round reports its end too: only the end of the current round counts.
  function roundEnded(round: Round): void {
    if (round !== current) {
      return;
    }
    if (queued === undefined && source.isLooping()) {
      becomeCurrent(
        startRound(output.currentTime() + source.loopPauseSeconds()),
      );
      return;
    }
    becomeCurrent(queued);
  }

  function stop(): void {
    clearTimeout(lookaheadTimer);
    const stoppedRounds: (Round | undefined)[] = [current, queued];
    current = undefined;
    queued = undefined;
    stoppedRounds.forEach((round: Round | undefined) => round?.playing.stop());
  }

  return {
    play(): void {
      stop();
      becomeCurrent(startRound(output.currentTime()));
    },
    stop,
    loopSwitched(): void {
      if (current === undefined) {
        return;
      }
      const now: number = output.currentTime();
      if (source.isLooping()) {
        if (now >= current.endTime - lookaheadSeconds) {
          queueNextRound();
        }
      } else if (now < current.startTime) {
        // In the pause between rounds: the round that would start next is taken back, and with a sound shorter than the lookahead the one queued after it too.
        stop();
        source.onEnd();
      } else if (queued !== undefined) {
        queued.playing.stop();
        queued = undefined;
      }
    },
  };
}
