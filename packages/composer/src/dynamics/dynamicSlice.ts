import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {Dynamic} from './dynamic.ts';

function openingDynamic(): Dynamic {
  return Dynamic.Normal;
}

export const dynamicSlice = createSlice({
  name: 'dynamic',
  initialState: openingDynamic,
  reducers: {
    dynamicPicked(_state: Dynamic, action: PayloadAction<Dynamic>): Dynamic {
      return action.payload;
    },
  },
});

export const {dynamicPicked} = dynamicSlice.actions;
