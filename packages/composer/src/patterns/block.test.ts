import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {BeatUnit, type TimeSignature} from '../song/time-signature.ts';
import type {SongColumn} from '../track/track.ts';
import {aPattern} from './a-pattern.ts';
import {
  type Block,
  type BlockPiece,
  type BlockSpan,
  blockAt,
  blockPieces,
  blockSpan,
  fitsInSong,
  isInSpan,
  patternHitAt,
  snappedBlock,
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
const patterns: Pattern[] = [verse, longVerse, fill, longFill];

function patternIds(blocks: Block[]): string[] {
  return blocks.map((block: Block) => block.patternId);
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

describe('fitsInSong', () => {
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
      place: 'a 2-beat pattern on beat 4',
      pattern: longFill,
      column: {bar: 0, position: 12},
      isFitting: false,
    },
  ])(
    'is $isFitting for $place of a song of 4 bars',
    ({
      pattern,
      column,
      isFitting,
    }: {
      pattern: Pattern;
      column: SongColumn;
      isFitting: boolean;
    }) => {
      expect(
        fitsInSong(blockSpan(snappedBlock(pattern, column), pattern), {
          columnsPerBar: 16,
          barCount: 4,
        }),
      ).toBe(isFitting);
    },
  );
});

describe('isInSpan', () => {
  const span: BlockSpan = {bar: 1, barCount: 2, position: 4, columnCount: 8};

  it.each([
    {bar: 1, position: 4, isInside: true},
    {bar: 2, position: 11, isInside: true},
    {bar: 1, position: 3, isInside: false},
    {bar: 1, position: 12, isInside: false},
    {bar: 0, position: 4, isInside: false},
    {bar: 3, position: 4, isInside: false},
  ])(
    'is $isInside for bar $bar, position $position',
    ({bar, position, isInside}) => {
      expect(isInSpan(span, {bar, position})).toBe(isInside);
    },
  );
});

describe('withBlock', () => {
  const verseBlock: Block = snappedBlock(verse, {bar: 0, position: 0});
  const fillBlock: Block = snappedBlock(fill, {bar: 0, position: 12});

  it('lays a block over part of another on top of it', () => {
    expect(
      patternIds(withBlock([verseBlock], fillBlock, patterns)),
    ).toStrictEqual(['verse', 'fill']);
  });

  it('replaces the blocks that the new one covers whole', () => {
    const chorusBlock: Block = snappedBlock(longVerse, {bar: 0, position: 0});

    expect(
      patternIds(withBlock([verseBlock, fillBlock], chorusBlock, patterns)),
    ).toStrictEqual(['long-verse']);
  });
});

describe('blockAt', () => {
  const blocks: Block[] = [
    snappedBlock(verse, {bar: 0, position: 0}),
    snappedBlock(fill, {bar: 0, position: 12}),
  ];

  it.each([
    {place: 'under the fill', position: 12, patternId: 'fill'},
    {place: 'beside the fill', position: 11, patternId: 'verse'},
  ])('finds the top block $place', ({position, patternId}) => {
    expect(blockAt(blocks, patterns, {bar: 0, position})?.patternId).toBe(
      patternId,
    );
  });

  it('finds none on a free column', () => {
    expect(blockAt(blocks, patterns, {bar: 1, position: 0})).toBeUndefined();
  });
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

  it('finds column 20 of a 4/4 pattern at position 4 of its second bar', () => {
    expect(
      patternHitAt(block, pattern, {key: 38, bar: 5, position: 4}),
    ).toStrictEqual(hit);
  });

  it('finds nothing on another drum', () => {
    expect(
      patternHitAt(block, pattern, {key: 36, bar: 5, position: 4}),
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
      span: {bar: 1, barCount: 2, position: 0, columnCount: 16},
      columnsPerBar: 16,
      pieces: [{startColumn: 16, columnCount: 32}],
    },
    {
      situation: 'a piece per bar in bars that have become longer',
      span: {bar: 1, barCount: 2, position: 0, columnCount: 16},
      columnsPerBar: 20,
      pieces: [
        {startColumn: 20, columnCount: 16},
        {startColumn: 40, columnCount: 16},
      ],
    },
    {
      situation: 'only the part inside bars that have become shorter',
      span: {bar: 1, barCount: 1, position: 8, columnCount: 8},
      columnsPerBar: 12,
      pieces: [{startColumn: 20, columnCount: 4}],
    },
    {
      situation: 'only the part before the end of the song',
      span: {bar: 2, barCount: 2, position: 0, columnCount: 16},
      columnsPerBar: 16,
      pieces: [{startColumn: 32, columnCount: 16}],
    },
    {
      situation: 'nothing past the end of the bar',
      span: {bar: 0, barCount: 1, position: 12, columnCount: 4},
      columnsPerBar: 12,
      pieces: [],
    },
    {
      situation: 'nothing past the end of the song',
      span: {bar: 3, barCount: 1, position: 0, columnCount: 16},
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
