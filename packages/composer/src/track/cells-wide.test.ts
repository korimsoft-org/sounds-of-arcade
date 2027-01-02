import {describe, expect, it} from '@jest/globals';
import {Zoom} from '../zoom/zoom.ts';
import {cellsWide, columnWidthStyle} from './cells-wide.ts';

describe('cellsWide', () => {
  it('is the width of a column as many times as asked for', () => {
    expect(cellsWide(17.5)).toBe('calc(17.5 * var(--column-width))');
  });
});

describe('columnWidthStyle', () => {
  it('makes a column twice as wide as a cell is high at 2×', () => {
    expect(columnWidthStyle(Zoom.Double)).toStrictEqual({
      '--column-width': 'calc(2 * var(--cell-size))',
    });
  });
});
