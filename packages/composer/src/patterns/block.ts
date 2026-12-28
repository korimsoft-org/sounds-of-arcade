import type {SliceState} from 'korimsoft-slizz';
import {itemsOf, sliceStateOf} from '../store/slice-state.ts';
import {type Place, type SongColumn, columnNumber} from '../track/track.ts';
import {
  type Pattern,
  type PatternHit,
  type PatternMeasure,
  PatternUnit,
  columnsPerUnit,
  hitInPattern,
  patternById,
} from './pattern.ts';

// In a list of blocks, a later one lies on top of an earlier one.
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

// The start counts from the first column of the song.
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
    column.position - (column.position % columnsPerUnit(pattern));

  return {
    // A block replaces an equal one in the same place, so the place and the pattern name it.
    id: `${pattern.id}-${column.bar}-${position}`,
    patternId: pattern.id,
    bar: column.bar,
    position,
  };
}

export function patternSize(pattern: PatternMeasure): SongSize {
  const barCount: number =
    pattern.unit === PatternUnit.Bar ? pattern.unitCount : 1;
  const unitsPerBar: number = pattern.unitCount / barCount;
  return {columnsPerBar: unitsPerBar * columnsPerUnit(pattern), barCount};
}

export function blockSpan(block: Block, pattern: Pattern): BlockSpan {
  const {bar, position}: Block = block;
  const {columnsPerBar, barCount}: SongSize = patternSize(pattern);
  return {bar, position, barCount, columnCount: columnsPerBar};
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

export function doSpansOverlap(first: BlockSpan, second: BlockSpan): boolean {
  return (
    first.bar < second.bar + second.barCount &&
    second.bar < first.bar + first.barCount &&
    first.position < second.position + second.columnCount &&
    second.position < first.position + first.columnCount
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

// Leaves out a block whose pattern is gone.
export function linkedBlocks(
  blocks: SliceState<Block>,
  patterns: SliceState<Pattern>,
): LinkedBlock[] {
  return itemsOf(blocks).flatMap((block: Block) => {
    const pattern: Pattern | undefined = patternById(patterns, block.patternId);
    return pattern === undefined ? [] : [{block, pattern}];
  });
}

export function withBlock(
  blocks: SliceState<Block>,
  {block: addedBlock, span: addedSpan}: BlockPlacement,
  patterns: SliceState<Pattern>,
): SliceState<Block> {
  const remainingBlocks: Block[] = linkedBlocks(blocks, patterns)
    .filter(
      ({block, pattern}: LinkedBlock) =>
        !coversWhole(addedSpan, blockSpan(block, pattern)),
    )
    .map(({block}: LinkedBlock) => block);
  return sliceStateOf([...remainingBlocks, addedBlock]);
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
  blocks: SliceState<Block>,
  patterns: SliceState<Pattern>,
): TopBlocks {
  return new Map(
    linkedBlocks(blocks, patterns).flatMap((linkedBlock: LinkedBlock) =>
      columnNamesIn(blockSpan(linkedBlock.block, linkedBlock.pattern)).map(
        (name: string): [string, LinkedBlock] => [name, linkedBlock],
      ),
    ),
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
  const column: number = columnNumber(
    {bar: place.bar - block.bar, position: place.position - block.position},
    columnCount,
  );

  return hitInPattern(pattern, {key: place.key, column});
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

  const startColumn: number = columnNumber(span, columnsPerBar);
  if (columnCount === columnsPerBar) {
    return [{startColumn, columnCount: barCount * columnsPerBar}];
  }
  return Array.from({length: barCount}, (_empty: unknown, bar: number) => ({
    startColumn: startColumn + bar * columnsPerBar,
    columnCount,
  }));
}
