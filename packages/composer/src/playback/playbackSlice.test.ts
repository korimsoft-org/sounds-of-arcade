import {describe, expect, it} from '@jest/globals';
import {
  LoopMode,
  type Playback,
  barClicked,
  barShiftClicked,
  barsDragged,
  loopModeToggled,
  playbackEnded,
  playbackSlice,
  playbackStarted,
  soundsFailed,
  soundsLoaded,
} from './playbackSlice.ts';

const stopped: Playback = {
  isPlaying: false,
  loopMode: LoopMode.Off,
  clickedBar: 0,
  shiftClickedBar: 0,
  jumpCount: 0,
  isSoundMissing: false,
};

describe('playbackSlice', () => {
  it('starts and ends', () => {
    const playing: Playback = playbackSlice.reducer(stopped, playbackStarted());

    expect([
      playing.isPlaying,
      playbackSlice.reducer(playing, playbackEnded()).isPlaying,
    ]).toStrictEqual([true, false]);
  });

  it.each([
    {from: LoopMode.Off, pressed: LoopMode.Song, to: LoopMode.Song},
    {from: LoopMode.Song, pressed: LoopMode.Bars, to: LoopMode.Bars},
    {from: LoopMode.Bars, pressed: LoopMode.Bars, to: LoopMode.Off},
  ])(
    'turns the loop from $from to $to when $pressed is pressed',
    ({from, pressed, to}: Record<'from' | 'pressed' | 'to', LoopMode>) => {
      expect(
        playbackSlice.reducer(
          {...stopped, loopMode: from},
          loopModeToggled(pressed),
        ).loopMode,
      ).toBe(to);
    },
  );

  it('marks one bar on a click and moves the other end on a Shift-click', () => {
    const clicked: Playback = playbackSlice.reducer(stopped, barClicked(4));
    const shiftClicked: Playback = playbackSlice.reducer(
      clicked,
      barShiftClicked(5),
    );

    expect(
      [clicked, shiftClicked].map((playback: Playback) => [
        playback.clickedBar,
        playback.shiftClickedBar,
      ]),
    ).toStrictEqual([
      [4, 4],
      [4, 5],
    ]);
  });

  it('marks the bars of a drag, which is no jump as a click is', () => {
    const clicked: Playback = playbackSlice.reducer(stopped, barClicked(1));

    expect(
      playbackSlice.reducer(clicked, barsDragged({from: 4, to: 2})),
    ).toMatchObject({clickedBar: 4, shiftClickedBar: 2, jumpCount: 1});
  });

  it('stops when the sounds fail to load, and forgets the failure once they load', () => {
    const failed: Playback = playbackSlice.reducer(
      {...stopped, isPlaying: true},
      soundsFailed(),
    );

    expect([
      failed.isPlaying,
      failed.isSoundMissing,
      playbackSlice.reducer(failed, soundsLoaded()).isSoundMissing,
    ]).toStrictEqual([false, true, false]);
  });
});
