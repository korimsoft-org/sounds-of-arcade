import {type PayloadAction, createSlice, isAnyOf} from '@reduxjs/toolkit';
import {
  patternCreated,
  patternDeleted,
  stretchSaved,
} from '../song/songSlice.ts';
import {blockDragged, patternDragged} from './placementSlice.ts';

export type PatternEditorState = {
  openPatternId: string | null;
};

const initialState: PatternEditorState = {openPatternId: null};

export const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    patternOpened(
      state: PatternEditorState,
      action: PayloadAction<string>,
    ): void {
      state.openPatternId = action.payload;
    },
    editorClosed(state: PatternEditorState): void {
      state.openPatternId = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(patternCreated, (state: PatternEditorState, action): void => {
        state.openPatternId = action.payload.id;
      })
      .addCase(stretchSaved, (state: PatternEditorState, action): void => {
        state.openPatternId = action.payload.pattern.id;
      })
      .addCase(patternDeleted, (state: PatternEditorState, action): void => {
        if (state.openPatternId === action.payload) {
          state.openPatternId = null;
        }
      })
      .addMatcher(
        isAnyOf(patternDragged, blockDragged),
        (state: PatternEditorState): void => {
          state.openPatternId = null;
        },
      );
  },
});

export const {patternOpened, editorClosed} = editorSlice.actions;
