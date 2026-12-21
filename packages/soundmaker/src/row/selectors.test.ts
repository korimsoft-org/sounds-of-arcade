import {describe, expect, it} from '@jest/globals';
import {type RootState, createAppStore} from '../store/store.ts';
import {selectRow, selectRowIds, selectRows} from './selectors.ts';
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
