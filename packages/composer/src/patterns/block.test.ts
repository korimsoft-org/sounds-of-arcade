import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {BeatUnit, type TimeSignature} from '../song/time-signature.ts';
import type {SliceState} from 'korimsoft-slizz';
import {itemsOf, sliceStateOf} from '../store/slice-state.ts';
import type {SongColumn} from '../track/track.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {
  type Block,
  type BlockPlacement,
  type BlockPiece,
  type BlockSpan,
  type SongSize,
  blockPieces,
  blockSpan,
  doSpansOverlap,
  isInSpan,
  patternHitAt,
  placementOf,
  snappedBlock,
  topBlockAt,
  topBlocksByColumn,
  withBlock,
} from './block.ts';
import {type Pattern, type PatternHit, PatternUnit} from './pattern.ts';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

const verse: Pattern = aPattern({
  id: 'verse',
  unit: PatternUnit.Bar,
  unitCount: 1,
  timeSignature: fourFour,
});
const longVerse: Pattern = aPattern({
  id: 'long-verse',
  unit: PatternUnit.Bar,
  unitCount: 2,
  timeSignature: fourFour,
});
const fill: Pattern = aPattern({
  id: 'fill',
  unit: PatternUnit.Beat,
  unitCount: 1,
  timeSignature: fourFour,
});
const longFill: Pattern = aPattern({
  id: 'long-fill',
  unit: PatternUnit.Beat,
  unitCount: 2,
  timeSignature: fourFour,
});
const patterns: SliceState<Pattern> = sliceStateOf([
  verse,
  longVerse,
  fill,
  longFill,
]);

const songSize: SongSize = {columnsPerBar: 16, barCount: 4};

function patternIds(blocks: SliceState<Block>): string[] {
  return itemsOf(blocks).map((block: Block) => block.patternId);
}

describe('snappedBlock', () => {
  it.each([
    {unit: 'bar', pattern: verse, position: 0},
    {unit: 'beat', pattern: fill, position: 12},
  ])(
    'starts a pattern counted in the unit $unit at position $position when position 14 is pointed at',
    ({pattern, position}: {pattern: Pattern; position: number}) => {
      expect(snappedBlock(pattern, {bar: 3, position: 14})).toMatchObject({
        patternId: pattern.id,
        bar: 3,
        position,
      });
    },
  );
});

describe('placementOf', () => {
  it.each([
    {
      place: 'a 2-bar pattern in the last two bars',
      pattern: longVerse,
      column: {bar: 2, position: 0},
      isFitting: true,
    },
    {
      place: 'a 2-bar pattern in the last bar',
      pattern: longVerse,
      column: {bar: 3, position: 0},
      isFitting: false,
    },
    {
      place: 'a 2-beat pattern on beat 3',
      pattern: longFill,
      column: {bar: 0, position: 8},
      isFitting: true,
    },
    {
      place: 'a 2-beat pattern on beat 4 of the first bar',
      pattern: longFill,
      column: {bar: 0, position: 12},
      isFitting: true,
    },
    {
      place: 'a 2-beat pattern on beat 4 of the last bar',
      pattern: longFill,
      column: {bar: 3, position: 12},
      isFitting: false,
    },
  ])(
    'has isFitting $isFitting for $place of a song of 4 bars',
    ({
      pattern,
      column,
      isFitting,
    }: {
      pattern: Pattern;
      column: SongColumn;
      isFitting: boolean;
    }) => {
      expect(placementOf(pattern, column, songSize).isFitting).toBe(isFitting);
    },
  );
});

describe('blockSpan', () => {
  it.each([
    {
      title: 'keeps a pattern of bars in bars of its own length',
      pattern: longVerse,
      position: 0,
      span: {columnCount: 32, columnsPerBar: 16},
    },
    {
      title:
        'lets a pattern of beats go on over the end of the bars of the song',
      pattern: longFill,
      position: 8,
      span: {columnCount: 8, columnsPerBar: 12},
    },
    {
      title:
        'keeps a pattern of beats in its bar when it starts on a hidden beat',
      pattern: longFill,
      position: 12,
      span: {columnCount: 8, columnsPerBar: 20},
    },
  ])('$title, in 3/4', ({pattern, position, span}) => {
    const block: Block = {
      id: 'block',
      patternId: pattern.id,
      bar: 1,
      position,
    };

    expect(blockSpan(block, pattern, 12)).toStrictEqual({
      bar: 1,
      position,
      ...span,
    });
  });
});

describe('isInSpan', () => {
  const span: BlockSpan = {
    bar: 1,
    position: 4,
    columnCount: 20,
    columnsPerBar: 16,
  };

  it.each([
    {bar: 1, position: 4, isInside: true},
    {bar: 2, position: 7, isInside: true},
    {bar: 1, position: 3, isInside: false},
    {bar: 1, position: 16, isInside: false},
    {bar: 2, position: 8, isInside: false},
    {bar: 0, position: 4, isInside: false},
  ])(
    'is $isInside for bar $bar, position $position',
    ({bar, position, isInside}) => {
      expect(isInSpan(span, {bar, position})).toBe(isInside);
    },
  );
});

describe('withBlock', () => {
  const verseBlock: Block = snappedBlock(verse, {bar: 0, position: 0});
  const fillPlacement: BlockPlacement = placementOf(
    fill,
    {bar: 0, position: 12},
    songSize,
  );

  it('lays a block over part of another on top of it', () => {
    expect(
      patternIds(
        withBlock(sliceStateOf([verseBlock]), fillPlacement, patterns, 16),
      ),
    ).toStrictEqual(['verse', 'fill']);
  });

  it('replaces the blocks that the new one covers whole', () => {
    const chorusPlacement: BlockPlacement = placementOf(
      longVerse,
      {bar: 0, position: 0},
      songSize,
    );

    expect(
      patternIds(
        withBlock(
          sliceStateOf([verseBlock, fillPlacement.block]),
          chorusPlacement,
          patterns,
          16,
        ),
      ),
    ).toStrictEqual(['long-verse']);
  });
});

describe('topBlocksByColumn', () => {
  it.each([
    {place: 'under the fill', bar: 0, position: 12, patternId: 'fill'},
    {place: 'beside the fill', bar: 0, position: 11, patternId: 'long-verse'},
    {
      place: 'in the second bar of a block',
      bar: 1,
      position: 15,
      patternId: 'long-verse',
    },
    {place: 'on a free column', bar: 2, position: 0, patternId: undefined},
  ])(
    'holds the block with the pattern $patternId $place',
    ({bar, position, patternId}) => {
      const blocks: SliceState<Block> = sliceStateOf([
        snappedBlock(longVerse, {bar: 0, position: 0}),
        snappedBlock(fill, {bar: 0, position: 12}),
      ]);

      expect(
        topBlockAt(topBlocksByColumn(blocks, patterns, 16), {bar, position})
          ?.pattern.id,
      ).toBe(patternId);
    },
  );
});

describe('patternHitAt', () => {
  const hit: PatternHit = {
    key: 38,
    column: 20,
    dynamic: Dynamic.Accent,
    velocity: 111,
  };
  const pattern: Pattern = {...longVerse, hits: [hit]};
  const block: Block = snappedBlock(pattern, {bar: 4, position: 0});
  const span: BlockSpan = blockSpan(block, pattern, 16);

  it('finds column 20 of a 4/4 pattern at position 4 of its second bar', () => {
    expect(
      patternHitAt({block, pattern, span}, {key: 38, bar: 5, position: 4}),
    ).toStrictEqual(hit);
  });

  it('finds nothing on another drum', () => {
    expect(
      patternHitAt({block, pattern, span}, {key: 36, bar: 5, position: 4}),
    ).toBeUndefined();
  });
});

describe('blockPieces', () => {
  type PieceCase = {
    situation: string;
    span: BlockSpan;
    columnsPerBar: number;
    pieces: BlockPiece[];
  };

  it.each<PieceCase>([
    {
      situation: 'one piece of 2 whole bars',
      span: {bar: 1, position: 0, columnCount: 32, columnsPerBar: 16},
      columnsPerBar: 16,
      pieces: [{startColumn: 16, columnCount: 32}],
    },
    {
      situation: 'a piece per bar in bars that have become longer',
      span: {bar: 1, position: 0, columnCount: 32, columnsPerBar: 16},
      columnsPerBar: 20,
      pieces: [
        {startColumn: 20, columnCount: 16},
        {startColumn: 40, columnCount: 16},
      ],
    },
    {
      situation: 'only the part inside bars that have become shorter',
      span: {bar: 1, position: 8, columnCount: 8, columnsPerBar: 16},
      columnsPerBar: 12,
      pieces: [{startColumn: 20, columnCount: 4}],
    },
    {
      situation: 'only the part before the end of the song',
      span: {bar: 2, position: 0, columnCount: 32, columnsPerBar: 16},
      columnsPerBar: 16,
      pieces: [{startColumn: 32, columnCount: 16}],
    },
    {
      situation: 'one piece of beats that cross a bar line',
      span: {bar: 0, position: 4, columnCount: 24, columnsPerBar: 16},
      columnsPerBar: 16,
      pieces: [{startColumn: 4, columnCount: 24}],
    },
    {
      situation: 'nothing past the end of the bar',
      span: {bar: 0, position: 12, columnCount: 4, columnsPerBar: 16},
      columnsPerBar: 12,
      pieces: [],
    },
    {
      situation: 'nothing past the end of the song',
      span: {bar: 3, position: 0, columnCount: 16, columnsPerBar: 16},
      columnsPerBar: 16,
      pieces: [],
    },
  ])(
    'draws $situation, in a song of 3 bars',
    ({span, columnsPerBar, pieces}: PieceCase) => {
      expect(blockPieces(span, {columnsPerBar, barCount: 3})).toStrictEqual(
        pieces,
      );
    },
  );
});

describe('doSpansOverlap', () => {
  const secondBeatOfBarTwo: BlockSpan = {
    bar: 1,
    position: 4,
    columnCount: 4,
    columnsPerBar: 16,
  };

  it.each([
    {
      place: 'two whole bars around it',
      other: {bar: 0, position: 0, columnCount: 32, columnsPerBar: 16},
      expected: true,
    },
    {
      place: 'its last sixteenth',
      other: {bar: 1, position: 7, columnCount: 4, columnsPerBar: 16},
      expected: true,
    },
    {
      place: 'the beat after it',
      other: {bar: 1, position: 8, columnCount: 4, columnsPerBar: 16},
      expected: false,
    },
    {
      place: 'the same beat a bar earlier',
      other: {bar: 0, position: 4, columnCount: 4, columnsPerBar: 16},
      expected: false,
    },
  ])('is $expected for a beat and $place', ({other, expected}) => {
    expect([
      doSpansOverlap(secondBeatOfBarTwo, other),
      doSpansOverlap(other, secondBeatOfBarTwo),
    ]).toStrictEqual([expected, expected]);
  });
});
