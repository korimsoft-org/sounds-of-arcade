import {BoundType, isInInterval} from 'korimsoft-korimath';
import type {SliceState} from 'korimsoft-slizz';
import {itemsOf, sliceStateOf} from '../store/slice-state.ts';
import {
  type Place,
  type SongColumn,
  columnNumber,
  songColumnAt,
} from '../track/track.ts';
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

// The columns a block covers, one after the other from its start. After columnsPerBar of them comes the next bar, also where the bars of the song are longer or shorter.
export type BlockSpan = SongColumn & {
  columnCount: number;
  columnsPerBar: number;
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
    column.position - (column.position % columnsPerUnit(pattern));

  return {
    // A block replaces an equal one in the same place, so the place and the pattern name it.
    id: `${pattern.id}-${column.bar}-${position}`,
    patternId: pattern.id,
    bar: column.bar,
    position,
  };
}

// A pattern is laid out and played like a small song, whose bars are the bars or the beats it is counted in.
export function patternSize(pattern: PatternMeasure): SongSize {
  return {
    columnsPerBar: columnsPerUnit(pattern),
    barCount: pattern.unitCount,
  };
}

export function blockSpan(
  {bar, position}: Block,
  pattern: Pattern,
  columnsPerSongBar: number,
): BlockSpan {
  const {columnsPerBar, barCount}: SongSize = patternSize(pattern);
  const columnCount: number = columnsPerBar * barCount;
  if (pattern.unit === PatternUnit.Bar) {
    return {bar, position, columnCount, columnsPerBar};
  }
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

export function placementOf(
  pattern: Pattern,
  column: SongColumn,
  size: SongSize,
): BlockPlacement {
  const block: Block = snappedBlock(pattern, column);
  const span: BlockSpan = blockSpan(block, pattern, size.columnsPerBar);
  return {block, span, isFitting: fitsInSong(span, size)};
}

export function linkedBlocks(
  blocks: SliceState<Block>,
  patterns: SliceState<Pattern>,
  columnsPerBar: number,
): LinkedBlock[] {
  return itemsOf(blocks).flatMap((block: Block) => {
    const pattern: Pattern | undefined = patternById(patterns, block.patternId);
    return pattern === undefined
      ? []
      : [{block, pattern, span: blockSpan(block, pattern, columnsPerBar)}];
  });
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

function columnName({bar, position}: SongColumn): string {
  return `${bar}-${position}`;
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

function withPiece(pieces: BlockPiece[], piece: BlockPiece): BlockPiece[] {
  const lastPiece: BlockPiece | undefined = pieces.at(-1);
  const isJoined: boolean =
    lastPiece !== undefined &&
    lastPiece.startColumn + lastPiece.columnCount === piece.startColumn;
  return isJoined && lastPiece !== undefined
    ? [
        ...pieces.slice(0, -1),
        {
          startColumn: lastPiece.startColumn,
          columnCount: lastPiece.columnCount + piece.columnCount,
        },
      ]
    : [...pieces, piece];
}

export function blockPieces(span: BlockSpan, size: SongSize): BlockPiece[] {
  const lastBar: number = Math.min(
    songColumnInSpan(span, span.columnCount - 1).bar,
    size.barCount - 1,
  );
  const endInFirstBar: number = span.position + span.columnCount;
  const barsOfSpan: number[] = Array.from(
    {length: Math.max(0, lastBar - span.bar + 1)},
    (_empty: unknown, bar: number) => bar,
  );
  return barsOfSpan
    .map((bar: number) => {
      const start: number = bar === 0 ? span.position : 0;
      const end: number = Math.min(
        endInFirstBar - bar * span.columnsPerBar,
        span.columnsPerBar,
        size.columnsPerBar,
      );
      return {
        startColumn: columnNumber(
          {bar: span.bar + bar, position: start},
          size.columnsPerBar,
        ),
        columnCount: end - start,
      };
    })
    .filter(({columnCount}: BlockPiece) => columnCount > 0)
    .reduce(withPiece, []);
}
