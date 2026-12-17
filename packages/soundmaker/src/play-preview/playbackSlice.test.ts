import {describe, expect, it} from '@jest/globals';
import {
  type Playback,
  loopSwitched,
  playbackEnded,
  playbackSlice,
  playbackStarted,
} from './playbackSlice.ts';

const stopped: Playback = {playing: false, looping: false};

describe('playbackSlice', () => {
  it('opens stopped, with the loop off', () => {
    expect(playbackSlice.reducer(undefined, {type: 'opened'})).toStrictEqual({
      playing: false,
      looping: false,
    });
  });

  it('plays once started and stops once ended', () => {
    const started: Playback = playbackSlice.reducer(stopped, playbackStarted());

    expect([
      started.playing,
      playbackSlice.reducer(started, playbackEnded()).playing,
    ]).toStrictEqual([true, false]);
  });

  it('switches the loop on and off', () => {
    const looping: Playback = playbackSlice.reducer(
      stopped,
      loopSwitched(true),
    );

    expect([
      looping.looping,
      playbackSlice.reducer(looping, loopSwitched(false)).looping,
    ]).toStrictEqual([true, false]);
  });
});
