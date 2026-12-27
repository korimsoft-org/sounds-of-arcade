import {describe, expect, it} from '@jest/globals';
import {
  type Playback,
  loopPauseSet,
  loopSwitched,
  playbackEnded,
  playbackSlice,
  playbackStarted,
} from './playbackSlice.ts';

const stopped: Playback = {isPlaying: false, isLooping: false, loopPause: 0.25};

describe('playbackSlice', () => {
  it('opens stopped, with the loop off and a loop pause of 0.25 s', () => {
    expect(playbackSlice.reducer(undefined, {type: 'opened'})).toStrictEqual({
      isPlaying: false,
      isLooping: false,
      loopPause: 0.25,
    });
  });

  it('plays once started and stops once ended', () => {
    const started: Playback = playbackSlice.reducer(stopped, playbackStarted());

    expect([
      started.isPlaying,
      playbackSlice.reducer(started, playbackEnded()).isPlaying,
    ]).toStrictEqual([true, false]);
  });

  it('switches the loop on and off', () => {
    const loopingPlayback: Playback = playbackSlice.reducer(
      stopped,
      loopSwitched(true),
    );

    expect([
      loopingPlayback.isLooping,
      playbackSlice.reducer(loopingPlayback, loopSwitched(false)).isLooping,
    ]).toStrictEqual([true, false]);
  });

  it.each([
    {typedSeconds: 1.5, loopPause: 1.5},
    {typedSeconds: 6, loopPause: 5},
    {typedSeconds: -1, loopPause: 0},
  ])(
    'sets the loop pause $typedSeconds s as $loopPause s, within 0 to 5 s',
    ({typedSeconds, loopPause}: {typedSeconds: number; loopPause: number}) => {
      expect(
        playbackSlice.reducer(stopped, loopPauseSet(typedSeconds)).loopPause,
      ).toBe(loopPause);
    },
  );
});
