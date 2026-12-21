import {describe, expect, it} from '@jest/globals';
import {type RootState, createAppStore} from '../store/store.ts';
import {
  selectCanAddRow,
  selectCanRemoveRow,
  selectRow,
  selectRowIds,
  selectRowNumber,
  selectRows,
} from './selectors.ts';
import {type Row, openingRow, rowsOf} from './settings.ts';

const first: Row = openingRow('first');
const second: Row = {...openingRow('second'), level: 0.5};

const state: RootState = createAppStore({
  rows: rowsOf([first, second]),
}).getState();

describe('selectRowIds', () => {
  it('gives the ids of the rows in their order', () => {
    expect(selectRowIds(state)).toStrictEqual(['first', 'second']);
  });
});

describe('selectRow', () => {
  it('gives the row with the id', () => {
    expect(selectRow(state, 'second')).toStrictEqual(second);
  });

  it('gives no row for the id of a removed row', () => {
    expect(selectRow(state, 'removed')).toBeUndefined();
  });
});

describe('selectRows', () => {
  it('gives the rows in their order', () => {
    expect(selectRows(state)).toStrictEqual([first, second]);
  });

  it('gives the same list while the rows stay the same', () => {
    const rows: Row[] = selectRows(state);

    expect(selectRows({...state})).toBe(rows);
  });
});

describe('selectRowNumber', () => {
  it.each([
    {rowId: 'first', number: 1},
    {rowId: 'second', number: 2},
  ])(
    'gives the place of $rowId in the list, from 1: $number',
    ({rowId, number}) => {
      expect(selectRowNumber(state, rowId)).toBe(number);
    },
  );
});

describe('selectCanAddRow', () => {
  it('lets a row be added to two rows', () => {
    expect(selectCanAddRow(state)).toBe(true);
  });
});

describe('selectCanRemoveRow', () => {
  it('lets a row of two be removed', () => {
    expect(selectCanRemoveRow(state)).toBe(true);
  });
});
