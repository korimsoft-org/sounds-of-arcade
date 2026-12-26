import type {CSSProperties} from 'react';
import type {BlockPiece} from './block.ts';

export function blockPieceStyle(piece: BlockPiece): CSSProperties {
  return {
    left: `calc(${piece.startColumn} * var(--cell-size))`,
    width: `calc(${piece.columnCount} * var(--cell-size))`,
  };
}
