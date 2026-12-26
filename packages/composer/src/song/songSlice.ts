import {createSlice} from '@reduxjs/toolkit';
import {BeatUnit, type TimeSignature} from './time-signature.ts';

export type SongState = {
  timeSignature: TimeSignature;
  beatsPerMinute: number;
  bars: number;
};

const initialState: SongState = {
  timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
  beatsPerMinute: 120,
  bars: 2,
};

export const songSlice = createSlice({
  name: 'song',
  initialState,
  reducers: {},
});
