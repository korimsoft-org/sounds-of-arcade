import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {type Interval, clamp} from 'korimsoft-korimath';
import type {Dynamic} from '../dynamics/dynamic.ts';
import {
  type Place,
  type Track,
  emptyTrack,
  withHitToggled,
  withVelocity,
} from '../track/track.ts';
import {barCountLimits, numeratorLimits, tempoLimits} from './settings.ts';
import {BeatUnit, type TimeSignature} from './time-signature.ts';

// Hits beyond the last bar or the end of a shorter bar stay in the track, hidden, and return when there is room again.
export type SongState = {
  timeSignature: TimeSignature;
  beatsPerMinute: number;
  bars: number;
  drumTrack: Track;
};

type ToggledHit = {
  place: Place;
  dynamic: Dynamic;
};

type PlacedVelocity = {
  place: Place;
  velocity: number;
};

const initialState: SongState = {
  timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
  beatsPerMinute: 120,
  bars: 2,
  drumTrack: emptyTrack,
};

function wholeWithin(value: number, limits: Interval): number {
  return clamp(Math.round(value), limits.lower, limits.upper);
}

export const songSlice = createSlice({
  name: 'song',
  initialState,
  reducers: {
    numeratorSet(state: SongState, action: PayloadAction<number>): void {
      state.timeSignature.numerator = wholeWithin(
        action.payload,
        numeratorLimits,
      );
    },
    denominatorPicked(state: SongState, action: PayloadAction<BeatUnit>): void {
      state.timeSignature.denominator = action.payload;
    },
    tempoSet(state: SongState, action: PayloadAction<number>): void {
      state.beatsPerMinute = clamp(
        action.payload,
        tempoLimits.lower,
        tempoLimits.upper,
      );
    },
    barCountSet(state: SongState, action: PayloadAction<number>): void {
      state.bars = wholeWithin(action.payload, barCountLimits);
    },
    hitToggled(state: SongState, action: PayloadAction<ToggledHit>): void {
      state.drumTrack = withHitToggled(
        state.drumTrack,
        action.payload.place,
        action.payload.dynamic,
      );
    },
    velocitySet(state: SongState, action: PayloadAction<PlacedVelocity>): void {
      state.drumTrack = withVelocity(
        state.drumTrack,
        action.payload.place,
        action.payload.velocity,
      );
    },
  },
});

export const {
  numeratorSet,
  denominatorPicked,
  tempoSet,
  barCountSet,
  hitToggled,
  velocitySet,
} = songSlice.actions;
