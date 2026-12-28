import {type PayloadAction, createSlice, isAnyOf} from '@reduxjs/toolkit';
import {patternCreated, stretchSaved} from '../song/songSlice.ts';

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
    builder.addMatcher(
      isAnyOf(patternCreated, stretchSaved),
      (state: PatternEditorState, action): void => {
        state.openPatternId = action.payload.id;
      },
    );
  },
});

export const {patternOpened, editorClosed} = editorSlice.actions;
