import {
  type PayloadAction,
  type UnknownAction,
  createSlice,
  nanoid,
} from '@reduxjs/toolkit';
import {type PayloadObject, aPayloadObject} from 'korimsoft-slizz';
import {envelopeSlice} from '../envelope-box/envelopeSlice.ts';
import {oscillatorSlice} from '../oscillator-box/oscillatorSlice.ts';
import {type OpenedSound, soundOpened} from '../open-sound/sound-opened.ts';
import type {Tool} from '../toolbox/tool.ts';
import type {RowId, RowTarget, RowValue} from './row-id.ts';
import {
  type Row,
  type Rows,
  openingRow,
  rowsOf,
  withDelay,
  withLevel,
  withRowAdded,
  withRowRemoved,
  withTool,
  withoutTool,
} from './settings.ts';

type RowTool = RowTarget & {
  tool: Tool;
};

type RowAction = PayloadAction<RowTarget>;

// The oscillator, pitch and envelope boxes' actions come from their own slices and name the row they change.
function isActionOf(slice: {name: string}) {
  return (action: UnknownAction): action is RowAction =>
    action.type.startsWith(`${slice.name}/`);
}

function openingRows(): Rows {
  return rowsOf([openingRow(nanoid())]);
}

export const rowsSlice = createSlice({
  name: 'rows',
  initialState: openingRows,
  reducers: {
    rowAdded: {
      reducer(state: Rows, action: PayloadAction<RowId>): Rows {
        return withRowAdded(state, openingRow(action.payload));
      },
      prepare(): PayloadObject<RowId> {
        return aPayloadObject(nanoid());
      },
    },
    rowRemoved(state: Rows, action: PayloadAction<RowId>): Rows {
      return withRowRemoved(state, action.payload);
    },
    levelSet(state: Rows, action: PayloadAction<RowValue<number>>): void {
      const row: Row | undefined = state.byId[action.payload.rowId];
      if (row !== undefined) {
        state.byId[row.id] = withLevel(row, action.payload.value);
      }
    },
    delaySet(state: Rows, action: PayloadAction<RowValue<number>>): void {
      const row: Row | undefined = state.byId[action.payload.rowId];
      if (row !== undefined) {
        state.byId[row.id] = withDelay(row, action.payload.value);
      }
    },
    muteSwitched(state: Rows, action: PayloadAction<RowValue<boolean>>): void {
      const row: Row | undefined = state.byId[action.payload.rowId];
      if (row !== undefined) {
        row.muted = action.payload.value;
      }
    },
    toolAdded(state: Rows, action: PayloadAction<RowTool>): void {
      const row: Row | undefined = state.byId[action.payload.rowId];
      if (row !== undefined) {
        state.byId[row.id] = withTool(row, action.payload.tool);
      }
    },
    toolRemoved(state: Rows, action: PayloadAction<RowTool>): void {
      const row: Row | undefined = state.byId[action.payload.rowId];
      if (row !== undefined) {
        state.byId[row.id] = withoutTool(row, action.payload.tool);
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(
        soundOpened,
        (_state: Rows, action: PayloadAction<OpenedSound>): Rows =>
          rowsOf(action.payload.rows),
      )
      .addMatcher(
        isActionOf(oscillatorSlice),
        (state: Rows, action: RowAction): void => {
          const row: Row | undefined = state.byId[action.payload.rowId];
          if (row !== undefined) {
            row.oscillator = oscillatorSlice.reducer(row.oscillator, action);
          }
        },
      )
      .addMatcher(
        isActionOf(envelopeSlice),
        (state: Rows, action: RowAction): void => {
          const row: Row | undefined = state.byId[action.payload.rowId];
          if (row !== undefined && row.envelope !== null) {
            row.envelope = envelopeSlice.reducer(row.envelope, action);
          }
        },
      );
  },
});

export const {
  rowAdded,
  rowRemoved,
  levelSet,
  delaySet,
  muteSwitched,
  toolAdded,
  toolRemoved,
} = rowsSlice.actions;
