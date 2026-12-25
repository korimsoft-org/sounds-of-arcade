import {describe, expect, it} from '@jest/globals';
import {openingRow, rowsOf, withTool, withoutTool} from '../row/settings.ts';
import {type RootState, createAppStore} from '../store/store.ts';
import {
  selectHeldTool,
  selectIsToolUsable,
  selectToolForRow,
} from './selectors.ts';
import {Tool} from './tool.ts';

// Both rows have an envelope, only the first has a pitch.
function stateHolding(heldTool: Tool | null): RootState {
  return createAppStore({
    rows: rowsOf([
      withTool(withTool(openingRow('first'), Tool.Pitch), Tool.Envelope),
      withTool(withoutTool(openingRow('second'), Tool.Pitch), Tool.Envelope),
    ]),
    toolbox: {heldTool},
  }).getState();
}

describe('selectHeldTool', () => {
  it('gives the held tool', () => {
    expect(selectHeldTool(stateHolding(Tool.Pitch))).toBe(Tool.Pitch);
  });
});

describe('selectIsToolUsable', () => {
  it.each([
    {tool: Tool.Pitch, isUsable: true},
    {tool: Tool.Envelope, isUsable: false},
  ])(
    'gives $isUsable for the $tool, as one row lacks the pitch and none the envelope',
    ({tool, isUsable}) => {
      expect(selectIsToolUsable(stateHolding(null), tool)).toBe(isUsable);
    },
  );
});

describe('selectToolForRow', () => {
  it.each([
    {
      name: 'the held tool for a row without it',
      rowId: 'second',
      held: Tool.Pitch,
      tool: Tool.Pitch,
    },
    {
      name: 'none for a row that has it',
      rowId: 'first',
      held: Tool.Pitch,
      tool: null,
    },
    {
      name: 'none while no tool is held',
      rowId: 'second',
      held: null,
      tool: null,
    },
    {
      name: 'none for a removed row',
      rowId: 'removed',
      held: Tool.Pitch,
      tool: null,
    },
  ])('gives $name', ({rowId, held, tool}) => {
    expect(selectToolForRow(stateHolding(held), rowId)).toBe(tool);
  });
});
