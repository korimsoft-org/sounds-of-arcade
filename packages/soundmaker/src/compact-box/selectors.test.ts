import {describe, expect, it} from '@jest/globals';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type RootState, createAppStore} from '../store/store.ts';
import {BoxName} from './openBoxSlice.ts';
import {selectOpenBox} from './selectors.ts';

function stateWithOpen(rowId: string): RootState {
  return createAppStore({
    rows: rowsOf([openingRow('first')]),
    openBox: {openBox: {rowId, box: BoxName.Pitch}},
  }).getState();
}

describe('selectOpenBox', () => {
  it('gives the open box with its row', () => {
    expect(selectOpenBox(stateWithOpen('first'))).toStrictEqual({
      rowId: 'first',
      box: BoxName.Pitch,
    });
  });

  it('gives no open box when the row of the box opened last was removed', () => {
    expect(selectOpenBox(stateWithOpen('removed'))).toBeNull();
  });
});
