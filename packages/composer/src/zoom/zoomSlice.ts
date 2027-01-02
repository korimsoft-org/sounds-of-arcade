import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {Zoom} from './zoom.ts';

export const zoomSlice = createSlice({
  name: 'zoom',
  initialState: Zoom.Single as Zoom,
  reducers: {
    zoomPicked(_state: Zoom, action: PayloadAction<Zoom>): Zoom {
      return action.payload;
    },
  },
});

export const {zoomPicked} = zoomSlice.actions;
