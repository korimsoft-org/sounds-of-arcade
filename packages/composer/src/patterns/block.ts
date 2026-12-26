import type {Place, SongColumn} from '../track/track.ts';
import {
  type Pattern,
  type PatternHit,
  PatternUnit,
  columnsPerUnit,
  patternById,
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

export type LinkedBlock = {
  block: Block;
  pattern: Pattern;
};

export type TopBlocks = ReadonlyMap<string, LinkedBlock>;

export type BlockPlacement = {
  block: Block;
  span: BlockSpan;
  isFitting: boolean;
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

function fitsInSong(span: BlockSpan, size: SongSize): boolean {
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

export function placementOf(
  pattern: Pattern,
  column: SongColumn,
  size: SongSize,
): BlockPlacement {
  const block: Block = snappedBlock(pattern, column);
  const span: BlockSpan = blockSpan(block, pattern);
  return {block, span, isFitting: fitsInSong(span, size)};
}

export function withBlock(
  blocks: Block[],
  {block: addedBlock, span: addedSpan}: BlockPlacement,
  patterns: Pattern[],
): Block[] {
  const remainingBlocks: Block[] = blocks.filter((block: Block) => {
    const pattern: Pattern | undefined = patternById(patterns, block.patternId);
    return (
      pattern !== undefined &&
      !coversWhole(addedSpan, blockSpan(block, pattern))
    );
  });
  return [...remainingBlocks, addedBlock];
}

function columnName({bar, position}: SongColumn): string {
  return `${bar}-${position}`;
}

function columnNamesIn(span: BlockSpan): string[] {
  return Array.from({length: span.barCount}, (_bar: unknown, bar: number) =>
    Array.from({length: span.columnCount}, (_column: unknown, column: number) =>
      columnName({bar: span.bar + bar, position: span.position + column}),
    ),
  ).flat();
}

// Every cell in view asks for its block at every change, too often to search all blocks each time.
export function topBlocksByColumn(
  blocks: Block[],
  patterns: Pattern[],
): TopBlocks {
  return new Map(
    blocks.flatMap((block: Block): [string, LinkedBlock][] => {
      const pattern: Pattern | undefined = patternById(
        patterns,
        block.patternId,
      );
      return pattern === undefined
        ? []
        : columnNamesIn(blockSpan(block, pattern)).map((name: string) => [
            name,
            {block, pattern},
          ]);
    }),
  );
}

export function topBlockAt(
  topBlocks: TopBlocks,
  column: SongColumn,
): LinkedBlock | undefined {
  return topBlocks.get(columnName(column));
}

export function patternHitAt(
  {block, pattern}: LinkedBlock,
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
