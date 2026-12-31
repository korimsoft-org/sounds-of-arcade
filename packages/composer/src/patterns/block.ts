import {BoundType, isInInterval} from 'korimsoft-korimath';
import type {SliceState} from 'korimsoft-slizz';
import {byProperty} from 'korimsoft-tyfun';
import {itemsOf, sliceStateOf} from '../store/slice-state.ts';
import {sixteenthsPerBeat} from '../song/time-signature.ts';
import {
  type Place,
  type SongColumn,
  columnNumber,
  songColumnAt,
} from '../track/track.ts';
import {
  type Pattern,
  type PatternHit,
  columnCountOf,
  hitInPattern,
  patternById,
} from './pattern.ts';

// In a list of blocks, a later one lies on top of an earlier one.
export type Block = SongColumn & {
  id: string;
  patternId: string;
};

// The columns a block covers, one after the other from its start. columnsPerBar is that of the song, but larger when a shorter bar hides the start, so the whole block stays in that bar.
export type BlockSpan = SongColumn & {
  columnCount: number;
  columnsPerBar: number;
};

export type SongSize = {
  columnsPerBar: number;
  barCount: number;
};

export type BeatSize = {
  columnsPerBar: number;
  columnsPerBeat: number;
};

// The start counts from the first column of the song.
export type BlockPiece = {
  startColumn: number;
  columnCount: number;
};

export type LinkedBlock = {
  block: Block;
  pattern: Pattern;
  span: BlockSpan;
};

export type TopBlocks = ReadonlyMap<string, LinkedBlock>;

export type BlockPlacement = {
  block: Block;
  span: BlockSpan;
  isFitting: boolean;
};

export function snappedBlock(pattern: Pattern, column: SongColumn): Block {
  const position: number =
    column.position -
    (column.position % sixteenthsPerBeat(pattern.timeSignature));

  return {
    // A block replaces an equal one in the same place, so the place and the pattern name it.
    id: `${pattern.id}-${column.bar}-${position}`,
    patternId: pattern.id,
    bar: column.bar,
    position,
  };
}

// How far into the block a column is, in whole beats, so that a dragged block changes its beat when the pointer does.
export function heldColumnCount(
  block: Block,
  heldColumn: SongColumn,
  {columnsPerBar, columnsPerBeat}: BeatSize,
): number {
  const columnCount: number =
    columnNumber(heldColumn, columnsPerBar) -
    columnNumber(block, columnsPerBar);
  return columnCount - (columnCount % columnsPerBeat);
}

export function columnBefore(
  column: SongColumn,
  columnCount: number,
  columnsPerBar: number,
): SongColumn {
  return songColumnAt(
    Math.max(0, columnNumber(column, columnsPerBar) - columnCount),
    columnsPerBar,
  );
}

// A pattern is laid out and played like a small song, whose bars are its beats.
export function patternSize(pattern: Pattern): SongSize {
  return {
    columnsPerBar: sixteenthsPerBeat(pattern.timeSignature),
    barCount: pattern.beatCount,
  };
}

export function blockSpan(
  {bar, position}: Block,
  pattern: Pattern,
  columnsPerSongBar: number,
): BlockSpan {
  const columnCount: number = columnCountOf(pattern);
  // A shorter bar can have lost the beat the block starts on: it stays in that bar, hidden.
  const isStartHidden: boolean = position >= columnsPerSongBar;
  return {
    bar,
    position,
    columnCount,
    columnsPerBar: isStartHidden ? position + columnCount : columnsPerSongBar,
  };
}

export function songColumnInSpan(
  {bar, position, columnsPerBar}: BlockSpan,
  column: number,
): SongColumn {
  const place: SongColumn = songColumnAt(position + column, columnsPerBar);
  return {bar: bar + place.bar, position: place.position};
}

export function fitsInSong(span: BlockSpan, size: SongSize): boolean {
  return (
    span.position < size.columnsPerBar &&
    songColumnInSpan(span, span.columnCount - 1).bar < size.barCount
  );
}

function columnOfSpanAt(
  span: BlockSpan,
  {bar, position}: SongColumn,
): number | undefined {
  const column: number =
    columnNumber({bar: bar - span.bar, position}, span.columnsPerBar) -
    span.position;
  const isInside: boolean =
    position < span.columnsPerBar &&
    isInInterval(column, {
      lower: 0,
      upper: span.columnCount,
      upperBoundType: BoundType.Exclusive,
    });
  return isInside ? column : undefined;
}

export function isInSpan(span: BlockSpan, column: SongColumn): boolean {
  return columnOfSpanAt(span, column) !== undefined;
}

function columnsIn(span: BlockSpan): SongColumn[] {
  return Array.from(
    {length: span.columnCount},
    (_empty: unknown, column: number) => songColumnInSpan(span, column),
  );
}

export function doSpansOverlap(first: BlockSpan, second: BlockSpan): boolean {
  return columnsIn(first).some((column: SongColumn) =>
    isInSpan(second, column),
  );
}

function coversWhole(outer: BlockSpan, inner: BlockSpan): boolean {
  return columnsIn(inner).every((column: SongColumn) =>
    isInSpan(outer, column),
  );
}

function columnName({bar, position}: SongColumn): string {
  return `${bar}-${position}`;
}

function startName(span: BlockSpan): string {
  return columnName(songColumnInSpan(span, 0));
}

function shortenedSpan(
  span: BlockSpan,
  startNames: ReadonlySet<string>,
): BlockSpan {
  const nextStart: number = columnsIn(span).findIndex(
    (column: SongColumn, index: number) =>
      index > 0 && startNames.has(columnName(column)),
  );
  return nextStart === -1 ? span : {...span, columnCount: nextStart};
}

export function placementOf(
  pattern: Pattern,
  column: SongColumn,
  size: SongSize,
  blocks: Block[],
): BlockPlacement {
  const block: Block = snappedBlock(pattern, column);
  const fullSpan: BlockSpan = blockSpan(block, pattern, size.columnsPerBar);
  const samePatternSpans: BlockSpan[] = blocks
    .filter(byProperty('patternId', pattern.id))
    .map((placedBlock: Block) =>
      blockSpan(placedBlock, pattern, size.columnsPerBar),
    );
  const startNames = new Set<string>(samePatternSpans.map(startName));

  if (startNames.has(startName(fullSpan))) {
    // At its full length it would remove the next blocks of the pattern.
    const span: BlockSpan = shortenedSpan(fullSpan, startNames);
    return {block, span, isFitting: fitsInSong(span, size)};
  }

  const isOverlapping: boolean = samePatternSpans.some((span: BlockSpan) =>
    doSpansOverlap(fullSpan, span),
  );
  return {
    block,
    span: fullSpan,
    isFitting: fitsInSong(fullSpan, size) && !isOverlapping,
  };
}

export function linkedBlocks(
  blocks: SliceState<Block>,
  patterns: SliceState<Pattern>,
  columnsPerBar: number,
): LinkedBlock[] {
  const fullBlocks: LinkedBlock[] = itemsOf(blocks).flatMap((block: Block) => {
    const pattern: Pattern | undefined = patternById(patterns, block.patternId);
    return pattern === undefined
      ? []
      : [{block, pattern, span: blockSpan(block, pattern, columnsPerBar)}];
  });
  const startNamesByPattern = new Map<string, Set<string>>();
  fullBlocks.forEach(({pattern, span}: LinkedBlock) => {
    const startNames: Set<string> =
      startNamesByPattern.get(pattern.id) ?? new Set<string>();
    startNamesByPattern.set(pattern.id, startNames.add(startName(span)));
  });

  return fullBlocks.map((linkedBlock: LinkedBlock) => ({
    ...linkedBlock,
    span: shortenedSpan(
      linkedBlock.span,
      startNamesByPattern.get(linkedBlock.pattern.id) ?? new Set<string>(),
    ),
  }));
}

export function isShortenedBy(
  {pattern, span}: LinkedBlock,
  nextBlock: LinkedBlock,
): boolean {
  const endName: string = columnName(songColumnInSpan(span, span.columnCount));
  return (
    pattern.id === nextBlock.pattern.id &&
    span.columnCount < columnCountOf(pattern) &&
    endName === startName(nextBlock.span)
  );
}

export function withBlock(
  blocks: SliceState<Block>,
  {block: addedBlock, span: addedSpan}: BlockPlacement,
  patterns: SliceState<Pattern>,
  columnsPerBar: number,
): SliceState<Block> {
  const remainingBlocks: Block[] = linkedBlocks(blocks, patterns, columnsPerBar)
    .filter(({span}: LinkedBlock) => !coversWhole(addedSpan, span))
    .map(({block}: LinkedBlock) => block);
  return sliceStateOf([...remainingBlocks, addedBlock]);
}

// Every cell in view asks for its block at every change, too often to search all blocks each time.
export function topBlocksByColumn(
  blocks: SliceState<Block>,
  patterns: SliceState<Pattern>,
  columnsPerBar: number,
): TopBlocks {
  return new Map(
    linkedBlocks(blocks, patterns, columnsPerBar).flatMap(
      (linkedBlock: LinkedBlock) =>
        columnsIn(linkedBlock.span).map(
          (column: SongColumn): [string, LinkedBlock] => [
            columnName(column),
            linkedBlock,
          ],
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
  {pattern, span}: LinkedBlock,
  place: Place,
): PatternHit | undefined {
  const column: number | undefined = columnOfSpanAt(span, place);
  return column === undefined
    ? undefined
    : hitInPattern(pattern, {key: place.key, column});
}

export function blockPiece(
  span: BlockSpan,
  {columnsPerBar, barCount}: SongSize,
): BlockPiece | undefined {
  const startColumn: number = columnNumber(span, columnsPerBar);
  const endColumn: number = Math.min(
    startColumn + span.columnCount,
    barCount * columnsPerBar,
  );
  const isVisible: boolean =
    span.position < columnsPerBar && startColumn < endColumn;
  return isVisible
    ? {startColumn, columnCount: endColumn - startColumn}
    : undefined;
}
