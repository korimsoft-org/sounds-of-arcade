import type {SelectorFn} from 'korimsoft-slizz';
import type {RowId} from '../row/row-id.ts';
import {type RowSelector, selectRow, selectRows} from '../row/selectors.ts';
import {type Row, hasTool} from '../row/settings.ts';
import type {RootState} from '../store/store.ts';
import type {Tool} from './tool.ts';

export const selectHeldTool: SelectorFn<RootState, Tool | null> = (
  state: RootState,
): Tool | null => state.toolbox.heldTool;

// A tool every row has already is of no use.
export function selectIsToolUsable(state: RootState, tool: Tool): boolean {
  return selectRows(state).some((row: Row): boolean => !hasTool(row, tool));
}

// The held tool, for a row that lacks it.
export const selectToolForRow: RowSelector<Tool | null> = (
  state: RootState,
  rowId: RowId,
): Tool | null => {
  const heldTool: Tool | null = selectHeldTool(state);
  const row: Row | undefined = selectRow(state, rowId);

  return heldTool === null || row === undefined || hasTool(row, heldTool)
    ? null
    : heldTool;
};
