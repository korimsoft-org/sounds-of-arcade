import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {Dynamic} from './dynamic.ts';

export const dynamicSlice = createSlice({
  name: 'dynamic',
  initialState: Dynamic.Normal as Dynamic,
  reducers: {
    dynamicPicked(_state: Dynamic, action: PayloadAction<Dynamic>): Dynamic {
      return action.payload;
    },
  },
});

export const {dynamicPicked} = dynamicSlice.actions;
