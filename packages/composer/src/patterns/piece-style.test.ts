import {describe, expect, it} from '@jest/globals';
import {pieceStyle} from './piece-style.ts';

describe('pieceStyle', () => {
  it('places a piece by the width of a cell', () => {
    expect(pieceStyle({startColumn: 20, columnCount: 8})).toStrictEqual({
      left: 'calc(20 * var(--cell-size))',
      width: 'calc(8 * var(--cell-size))',
    });
  });
});
