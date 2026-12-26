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

type LimitCase = {givenValue: number; storedValue: number};

describe('songSlice', () => {
  it.each<LimitCase>([
    {givenValue: 7, storedValue: 7},
    {givenValue: 1, storedValue: 2},
    {givenValue: 300, storedValue: 255},
    {givenValue: 4.6, storedValue: 5},
  ])(
    'stores the top number $givenValue as $storedValue',
    ({givenValue, storedValue}: LimitCase) => {
      expect(
        songSlice.reducer(song, numeratorSet(givenValue)).timeSignature
          .numerator,
      ).toBe(storedValue);
    },
  );

  it.each<LimitCase>([
    {givenValue: 90, storedValue: 90},
    {givenValue: 39, storedValue: 40},
    {givenValue: 241, storedValue: 240},
    {givenValue: 90.5, storedValue: 91},
  ])(
    'stores the tempo $givenValue as $storedValue',
    ({givenValue, storedValue}: LimitCase) => {
      expect(songSlice.reducer(song, tempoSet(givenValue)).beatsPerMinute).toBe(
        storedValue,
      );
    },
  );

  it.each<LimitCase>([
    {givenValue: 16, storedValue: 16},
    {givenValue: 0, storedValue: 1},
    {givenValue: 129, storedValue: 128},
    {givenValue: 2.6, storedValue: 3},
  ])(
    'stores a length of $givenValue bars as $storedValue',
    ({givenValue, storedValue}) => {
      expect(songSlice.reducer(song, barCountSet(givenValue)).bars).toBe(
        storedValue,
      );
    },
  );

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
