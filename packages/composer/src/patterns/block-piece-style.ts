import type {CSSProperties} from 'react';
import {cellsWide} from '../track/cells-wide.ts';
import type {BlockPiece} from './block.ts';

export function blockPieceStyle(piece: BlockPiece): CSSProperties {
  return {
    left: cellsWide(piece.startColumn),
    width: cellsWide(piece.columnCount),
  };
}
