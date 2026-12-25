import {createSlice} from '@reduxjs/toolkit';
import {TimeSignature} from './time-signature.ts';

export type SongState = {
  timeSignature: TimeSignature;
  beatsPerMinute: number;
  bars: number;
};

const initialState: SongState = {
  timeSignature: TimeSignature.FourFour,
  beatsPerMinute: 120,
  bars: 2,
};

export const songSlice = createSlice({
  name: 'song',
  initialState,
  reducers: {},
});
