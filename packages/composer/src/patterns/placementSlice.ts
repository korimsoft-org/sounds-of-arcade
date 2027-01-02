import {type PayloadAction, createSlice, isAnyOf} from '@reduxjs/toolkit';
import {haveSameValues} from 'sounds-of-arcade-ui';
import {
  barClicked,
  barShiftClicked,
  barsDragged,
} from '../playback/playbackSlice.ts';
import {
  barsFilled,
  blockRemoved,
  blockUnlinked,
  denominatorPicked,
  hitToggled,
  numeratorSet,
  patternDeleted,
  splitInserted,
  splitNoteToggled,
  splitRemoved,
  stretchSaved,
} from '../song/songSlice.ts';
import type {SongColumn} from '../track/track.ts';
import {undone} from '../undo/undoable.ts';

// Beats counted from the start of the song. The drag or the arrow keys move the end "to", which can lie before "from".
export type MarkedBeats = {
  from: number;
  to: number;
};

export type DraggedBlock = {
  blockId: string;
  patternId: string;
};

export type Placement = {
  pickedPatternId: string | null;
  isDragging: boolean;
  draggedBlockId: string | null;
  // Where the pointer or the keyboard is on the grid while a pattern is picked.
  pointedColumn: SongColumn | null;
  selectedBlockId: string | null;
  // On opening, the app marks the first bar itself.
  areBarsMarkedByHand: boolean;
  markedBeats: MarkedBeats | null;
  refusedPatternId: string | null;
};

const initialState: Placement = {
  pickedPatternId: null,
  isDragging: false,
  draggedBlockId: null,
  pointedColumn: null,
  selectedBlockId: null,
  areBarsMarkedByHand: false,
  markedBeats: null,
  refusedPatternId: null,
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
    patternDragged(
      _state: Placement,
      action: PayloadAction<string>,
    ): Placement {
      return {
        ...initialState,
        pickedPatternId: action.payload,
        isDragging: true,
      };
    },
    blockDragged(
      _state: Placement,
      action: PayloadAction<DraggedBlock>,
    ): Placement {
      return {
        ...initialState,
        pickedPatternId: action.payload.patternId,
        isDragging: true,
        draggedBlockId: action.payload.blockId,
      };
    },
    fillRefused(state: Placement, action: PayloadAction<string>): void {
      state.refusedPatternId = action.payload;
    },
    placementCancelled(state: Placement): Placement {
      return {...initialState, selectedBlockId: state.selectedBlockId};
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
    beatsMarked(
      _state: Placement,
      action: PayloadAction<MarkedBeats>,
    ): Placement {
      return {...initialState, markedBeats: action.payload};
    },
  },
  extraReducers: builder => {
    builder.addCase(barsFilled, (state: Placement): void => {
      state.refusedPatternId = null;
    });
    builder.addCase(stretchSaved, (): Placement => initialState);
    // It can take away the dragged pattern.
    builder.addCase(undone, (state: Placement): Placement =>
      state.isDragging ? initialState : state,
    );
    builder.addMatcher(
      isAnyOf(hitToggled, splitInserted, splitRemoved, splitNoteToggled),
      (state: Placement): void => {
        state.selectedBlockId = null;
        state.areBarsMarkedByHand = false;
        state.markedBeats = null;
      },
    );
    builder.addMatcher(
      isAnyOf(numeratorSet, denominatorPicked, undone),
      (state: Placement): void => {
        state.markedBeats = null;
      },
    );
    builder.addMatcher(
      isAnyOf(barClicked, barShiftClicked, barsDragged),
      (state: Placement): void => {
        state.areBarsMarkedByHand = true;
        state.markedBeats = null;
        state.refusedPatternId = null;
      },
    );
    builder.addMatcher(
      isAnyOf(blockRemoved, blockUnlinked, patternDeleted, undone),
      (state: Placement): void => {
        state.selectedBlockId = null;
      },
    );
  },
});

export const {
  patternPicked,
  patternDragged,
  blockDragged,
  fillRefused,
  placementCancelled,
  columnPointedAt,
  blockSelected,
  beatsMarked,
} = placementSlice.actions;
