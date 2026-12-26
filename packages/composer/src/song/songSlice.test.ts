import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {type Place, emptyTrack, hitAt} from '../track/track.ts';
import {
  type SongState,
  barCountSet,
  denominatorPicked,
  hitToggled,
  numeratorSet,
  songSlice,
  tempoSet,
  velocitySet,
} from './songSlice.ts';
import {BeatUnit} from './time-signature.ts';

const song: SongState = {
  timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
  beatsPerMinute: 120,
  bars: 2,
  drumTrack: emptyTrack,
};

const lastSixteenth: Place = {key: 38, bar: 1, position: 15};

type LimitCase = {given: number; stored: number};

describe('songSlice', () => {
  it.each<LimitCase>([
    {given: 7, stored: 7},
    {given: 1, stored: 2},
    {given: 300, stored: 255},
    {given: 4.6, stored: 5},
  ])(
    'stores the top number $given as $stored',
    ({given, stored}: LimitCase) => {
      expect(
        songSlice.reducer(song, numeratorSet(given)).timeSignature.numerator,
      ).toBe(stored);
    },
  );

  it.each<LimitCase>([
    {given: 90, stored: 90},
    {given: 39, stored: 40},
    {given: 241, stored: 240},
  ])('stores the tempo $given as $stored', ({given, stored}: LimitCase) => {
    expect(songSlice.reducer(song, tempoSet(given)).beatsPerMinute).toBe(
      stored,
    );
  });

  it.each<LimitCase>([
    {given: 16, stored: 16},
    {given: 0, stored: 1},
    {given: 129, stored: 128},
    {given: 2.6, stored: 3},
  ])('stores a length of $given bars as $stored', ({given, stored}) => {
    expect(songSlice.reducer(song, barCountSet(given)).bars).toBe(stored);
  });

  it('stores the picked bottom number', () => {
    expect(
      songSlice.reducer(song, denominatorPicked(BeatUnit.Eighth)).timeSignature,
    ).toStrictEqual({numerator: 4, denominator: 8});
  });

  it('places a hit and sets its velocity', () => {
    const withHit: SongState = songSlice.reducer(
      song,
      hitToggled({place: lastSixteenth, dynamic: Dynamic.Accent}),
    );
    const fineTuned: SongState = songSlice.reducer(
      withHit,
      velocitySet({place: lastSixteenth, velocity: 101}),
    );

    expect([
      hitAt(withHit.drumTrack, lastSixteenth)?.velocity,
      hitAt(fineTuned.drumTrack, lastSixteenth)?.velocity,
    ]).toStrictEqual([120, 101]);
  });

  it.each([
    {change: 'a shorter bar', action: numeratorSet(3)},
    {change: 'fewer bars', action: barCountSet(1)},
  ])('keeps a hit that $change hides', ({action}) => {
    const withHit: SongState = songSlice.reducer(
      song,
      hitToggled({place: lastSixteenth, dynamic: Dynamic.Normal}),
    );

    expect(songSlice.reducer(withHit, action).drumTrack).toBe(
      withHit.drumTrack,
    );
  });
});
