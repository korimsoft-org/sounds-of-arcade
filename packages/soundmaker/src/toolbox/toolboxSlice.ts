import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {soundOpened} from '../open-sound/sound-opened.ts';
import {toolAdded} from '../row/rowsSlice.ts';
import type {Tool} from './tool.ts';

export type Toolbox = {
  // Picked by a click or being dragged, until a row takes it.
  heldTool: Tool | null;
};

const initialToolbox: Toolbox = {heldTool: null};

export const toolboxSlice = createSlice({
  name: 'toolbox',
  initialState: initialToolbox,
  reducers: {
    toolHeld(state: Toolbox, action: PayloadAction<Tool>): void {
      state.heldTool = action.payload;
    },
    toolReleased(state: Toolbox): void {
      state.heldTool = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(toolAdded, (): Toolbox => initialToolbox)
      .addCase(soundOpened, (): Toolbox => initialToolbox);
  },
});

export const {toolHeld, toolReleased} = toolboxSlice.actions;
