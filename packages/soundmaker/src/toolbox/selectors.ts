import type {SelectorFn} from 'korimsoft-slizz';
import type {RowId} from '../row/row-id.ts';
import {type RowSelector, selectRow, selectRows} from '../row/selectors.ts';
import {type Row, hasTool} from '../row/settings.ts';
import type {AppState} from '../store/store.ts';
import type {Tool} from './tool.ts';

export const selectHeldTool: SelectorFn<AppState, Tool | null> = (
  state: AppState,
): Tool | null => state.toolbox.heldTool;

// A tool every row has already is of no use.
export function selectIsToolUsable(state: AppState, tool: Tool): boolean {
  return selectRows(state).some((row: Row): boolean => !hasTool(row, tool));
}

// The held tool, for a row that lacks it.
export const selectToolForRow: RowSelector<Tool | null> = (
  state: AppState,
  rowId: RowId,
): Tool | null => {
  const heldTool: Tool | null = selectHeldTool(state);
  const row: Row | undefined = selectRow(state, rowId);

  return heldTool === null || row === undefined || hasTool(row, heldTool)
    ? null
    : heldTool;
};
