import {type PayloadAction, createSlice, isAnyOf} from '@reduxjs/toolkit';
import {haveSameValues} from 'sounds-of-arcade-ui';
import {
  barClicked,
  barShiftClicked,
  barsDragged,
} from '../playback/playbackSlice.ts';
import {blockRemoved, hitToggled} from '../song/songSlice.ts';
import type {SongColumn} from '../track/track.ts';
import {undone} from '../undo/undoable.ts';

export type Placement = {
  pickedPatternId: string | null;
  // Where the pointer or the keyboard is on the grid while a pattern is picked.
  pointedColumn: SongColumn | null;
  selectedBlockId: string | null;
  // The marked bars were marked by hand, not by the app on opening, so a clicked pattern goes into them.
  areBarsChosen: boolean;
};

const initialState: Placement = {
  pickedPatternId: null,
  pointedColumn: null,
  selectedBlockId: null,
  areBarsChosen: false,
};

export const placementSlice = createSlice({
  name: 'placement',
  initialState,
  reducers: {
    patternPicked(state: Placement, action: PayloadAction<string>): Placement {
      return state.pickedPatternId === action.payload
        ? initialState
        : {...initialState, pickedPatternId: action.payload};
    },
    placementCancelled(state: Placement): void {
      state.pickedPatternId = null;
      state.pointedColumn = null;
      state.areBarsChosen = false;
    },
    columnPointedAt(
      state: Placement,
      action: PayloadAction<SongColumn | null>,
    ): void {
      const isNewColumn: boolean = !haveSameValues(
        state.pointedColumn,
        action.payload,
      );
      if (state.pickedPatternId !== null && isNewColumn) {
        state.pointedColumn = action.payload;
      }
    },
    blockSelected(_state: Placement, action: PayloadAction<string>): Placement {
      return {...initialState, selectedBlockId: action.payload};
    },
  },
  extraReducers: builder => {
    builder.addCase(hitToggled, (state: Placement): void => {
      state.selectedBlockId = null;
      state.areBarsChosen = false;
    });
    builder.addMatcher(
      isAnyOf(barClicked, barShiftClicked, barsDragged),
      (state: Placement): void => {
        state.areBarsChosen = state.pickedPatternId === null;
      },
    );
    builder.addMatcher(
      isAnyOf(blockRemoved, undone),
      (state: Placement): void => {
        state.selectedBlockId = null;
      },
    );
  },
});

export const {
  patternPicked,
  placementCancelled,
  columnPointedAt,
  blockSelected,
} = placementSlice.actions;
