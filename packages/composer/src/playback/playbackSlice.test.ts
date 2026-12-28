import {describe, expect, it} from '@jest/globals';
import {
  LoopMode,
  type Playback,
  PlaybackSource,
  barClicked,
  barShiftClicked,
  barsDragged,
  loopModeToggled,
  patternStarted,
  playbackEnded,
  playbackSlice,
  playbackStarted,
  soundsFailed,
  soundsLoaded,
} from './playbackSlice.ts';

const stoppedPlayback: Playback = {
  playingPart: null,
  loopMode: LoopMode.Off,
  clickedBar: 0,
  shiftClickedBar: 0,
  jumpCount: 0,
  isSoundMissing: false,
};

describe('playbackSlice', () => {
  it('starts and ends', () => {
    const playingPlayback: Playback = playbackSlice.reducer(
      stoppedPlayback,
      playbackStarted(),
    );

    expect([
      playingPlayback.playingPart,
      playbackSlice.reducer(playingPlayback, playbackEnded()).playingPart,
    ]).toStrictEqual([{source: PlaybackSource.Song}, null]);
  });

  it('plays either the song or one pattern alone', () => {
    const playedPattern: Playback = playbackSlice.reducer(
      {...stoppedPlayback, playingPart: {source: PlaybackSource.Song}},
      patternStarted('fill'),
    );

    expect(
      [
        playedPattern,
        playbackSlice.reducer(playedPattern, playbackStarted()),
        playbackSlice.reducer(playedPattern, playbackEnded()),
        playbackSlice.reducer(playedPattern, soundsFailed()),
      ].map((playback: Playback) => playback.playingPart),
    ).toStrictEqual([
      {source: PlaybackSource.Pattern, patternId: 'fill'},
      {source: PlaybackSource.Song},
      null,
      null,
    ]);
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
          {...stoppedPlayback, loopMode: from},
          loopModeToggled(pressed),
        ).loopMode,
      ).toBe(to);
    },
  );

  it('marks one bar on a click and moves the other end on a Shift-click', () => {
    const playbackAfterClick: Playback = playbackSlice.reducer(
      stoppedPlayback,
      barClicked(4),
    );
    const playbackAfterShiftClick: Playback = playbackSlice.reducer(
      playbackAfterClick,
      barShiftClicked(5),
    );

    expect(
      [playbackAfterClick, playbackAfterShiftClick].map(
        (playback: Playback) => [playback.clickedBar, playback.shiftClickedBar],
      ),
    ).toStrictEqual([
      [4, 4],
      [4, 5],
    ]);
  });

  it('marks the bars of a drag, which is no jump as a click is', () => {
    const playbackAfterClick: Playback = playbackSlice.reducer(
      stoppedPlayback,
      barClicked(1),
    );

    expect(
      playbackSlice.reducer(playbackAfterClick, barsDragged({from: 4, to: 2})),
    ).toMatchObject({clickedBar: 4, shiftClickedBar: 2, jumpCount: 1});
  });

  it('stops when the sounds fail to load, and forgets the failure once they load', () => {
    const failedPlayback: Playback = playbackSlice.reducer(
      {...stoppedPlayback, playingPart: {source: PlaybackSource.Song}},
      soundsFailed(),
    );

    expect([
      failedPlayback.playingPart,
      failedPlayback.isSoundMissing,
      playbackSlice.reducer(failedPlayback, soundsLoaded()).isSoundMissing,
    ]).toStrictEqual([null, true, false]);
  });
});
