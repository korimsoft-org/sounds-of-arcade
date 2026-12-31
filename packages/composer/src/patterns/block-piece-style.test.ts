import {describe, expect, it} from '@jest/globals';
import {blockPieceStyle} from './block-piece-style.ts';

describe('blockPieceStyle', () => {
  it('places a piece by the width of a cell', () => {
    expect(blockPieceStyle({startColumn: 20, columnCount: 8})).toStrictEqual({
      left: 'calc(20 * var(--column-width))',
      width: 'calc(8 * var(--column-width))',
    });
  });
});
