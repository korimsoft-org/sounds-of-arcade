import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {NoteKind} from './note-kind.ts';
import {SplitLength} from './split-length.ts';

export type SplitChoice = {
  noteKind: NoteKind;
  length: SplitLength;
};

const initialSplitChoice: SplitChoice = {
  noteKind: NoteKind.Single,
  length: SplitLength.OneBeat,
};

export const splitChoiceSlice = createSlice({
  name: 'splitChoice',
  initialState: initialSplitChoice,
  reducers: {
    noteKindPicked(state: SplitChoice, action: PayloadAction<NoteKind>): void {
      state.noteKind = action.payload;
    },
    splitLengthPicked(
      state: SplitChoice,
      action: PayloadAction<SplitLength>,
    ): void {
      state.length = action.payload;
    },
  },
});

export const {noteKindPicked, splitLengthPicked} = splitChoiceSlice.actions;
