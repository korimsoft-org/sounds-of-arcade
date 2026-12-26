import type {Place, SongColumn} from '../track/track.ts';
import {
  type Pattern,
  type PatternHit,
  PatternUnit,
  columnsPerUnit,
} from './pattern.ts';

// One place of a pattern on the track. In a list of blocks, a later one lies on top of an earlier one.
export type Block = SongColumn & {
  id: string;
  patternId: string;
};

// The columns a block covers: the same ones in each of its bars, so it keeps its hits in their bars when the time signature changes.
export type BlockSpan = SongColumn & {
  barCount: number;
  columnCount: number;
};

export type SongSize = {
  columnsPerBar: number;
  barCount: number;
};

// A part of a block to draw in one go. Its start counts from the first column of the song.
export type BlockPiece = {
  startColumn: number;
  columnCount: number;
};

export function snappedBlock(pattern: Pattern, column: SongColumn): Block {
  const position: number =
    pattern.unit === PatternUnit.Bar
      ? 0
      : column.position - (column.position % columnsPerUnit(pattern));

  return {
    // A block replaces an equal one in the same place, so the place and the pattern name it.
    id: `${pattern.id}-${column.bar}-${position}`,
    patternId: pattern.id,
    bar: column.bar,
    position,
  };
}

export function blockSpan(block: Block, pattern: Pattern): BlockSpan {
  const {bar, position}: Block = block;

  return pattern.unit === PatternUnit.Bar
    ? {
        bar,
        position,
        barCount: pattern.unitCount,
        columnCount: columnsPerUnit(pattern),
      }
    : {
        bar,
        position,
        barCount: 1,
        columnCount: pattern.unitCount * columnsPerUnit(pattern),
      };
}

export function fitsInSong(span: BlockSpan, size: SongSize): boolean {
  return (
    span.bar + span.barCount <= size.barCount &&
    span.position + span.columnCount <= size.columnsPerBar
  );
}

export function isInSpan(span: BlockSpan, column: SongColumn): boolean {
  return (
    column.bar >= span.bar &&
    column.bar < span.bar + span.barCount &&
    column.position >= span.position &&
    column.position < span.position + span.columnCount
  );
}

function coversWhole(outer: BlockSpan, inner: BlockSpan): boolean {
  return (
    isInSpan(outer, inner) &&
    isInSpan(outer, {
      bar: inner.bar + inner.barCount - 1,
      position: inner.position + inner.columnCount - 1,
    })
  );
}

function patternOf(block: Block, patterns: Pattern[]): Pattern | undefined {
  return patterns.find((pattern: Pattern) => pattern.id === block.patternId);
}

function spanIn(patterns: Pattern[], block: Block): BlockSpan | undefined {
  const pattern: Pattern | undefined = patternOf(block, patterns);
  return pattern && blockSpan(block, pattern);
}

export function withBlock(
  blocks: Block[],
  addedBlock: Block,
  patterns: Pattern[],
): Block[] {
  const addedSpan: BlockSpan | undefined = spanIn(patterns, addedBlock);
  if (addedSpan === undefined) {
    return blocks;
  }

  const remainingBlocks: Block[] = blocks.filter((block: Block) => {
    const span: BlockSpan | undefined = spanIn(patterns, block);
    return span !== undefined && !coversWhole(addedSpan, span);
  });
  return [...remainingBlocks, addedBlock];
}

export function blockAt(
  blocks: Block[],
  patterns: Pattern[],
  column: SongColumn,
): Block | undefined {
  return blocks
    .filter((block: Block) => {
      const span: BlockSpan | undefined = spanIn(patterns, block);
      return span !== undefined && isInSpan(span, column);
    })
    .at(-1);
}

export function patternHitAt(
  block: Block,
  pattern: Pattern,
  place: Place,
): PatternHit | undefined {
  const {columnCount}: BlockSpan = blockSpan(block, pattern);
  const column: number =
    (place.bar - block.bar) * columnCount + place.position - block.position;

  return pattern.hits.find(
    (hit: PatternHit) => hit.key === place.key && hit.column === column,
  );
}

export function blockPieces(span: BlockSpan, size: SongSize): BlockPiece[] {
  const {columnsPerBar}: SongSize = size;
  const columnCount: number = Math.min(
    span.columnCount,
    columnsPerBar - span.position,
  );
  const barCount: number = Math.min(span.barCount, size.barCount - span.bar);
  if (columnCount <= 0 || barCount <= 0) {
    return [];
  }

  const startColumn: number = span.bar * columnsPerBar + span.position;
  if (columnCount === columnsPerBar) {
    return [{startColumn, columnCount: barCount * columnsPerBar}];
  }
  return Array.from({length: barCount}, (_empty: unknown, bar: number) => ({
    startColumn: startColumn + bar * columnsPerBar,
    columnCount,
  }));
}
