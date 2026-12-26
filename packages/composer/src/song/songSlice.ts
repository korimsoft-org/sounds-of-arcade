import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {clamp} from 'korimsoft-korimath';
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

export const songSlice = createSlice({
  name: 'song',
  initialState,
  reducers: {
    numeratorSet(state: SongState, action: PayloadAction<number>): void {
      state.timeSignature.numerator = clamp(
        Math.round(action.payload),
        numeratorLimits.lower,
        numeratorLimits.upper,
      );
    },
    denominatorPicked(state: SongState, action: PayloadAction<BeatUnit>): void {
      state.timeSignature.denominator = action.payload;
    },
    tempoSet(state: SongState, action: PayloadAction<number>): void {
      state.beatsPerMinute = clamp(
        Math.round(action.payload),
        tempoLimits.lower,
        tempoLimits.upper,
      );
    },
    barCountSet(state: SongState, action: PayloadAction<number>): void {
      state.bars = clamp(
        Math.round(action.payload),
        barCountLimits.lower,
        barCountLimits.upper,
      );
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
