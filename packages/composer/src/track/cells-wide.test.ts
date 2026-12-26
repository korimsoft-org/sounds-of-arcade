import {describe, expect, it} from '@jest/globals';
import {cellsWide} from './cells-wide.ts';

describe('cellsWide', () => {
  it('is the width of a cell as many times as asked for', () => {
    expect(cellsWide(17.5)).toBe('calc(17.5 * var(--cell-size))');
  });
});
