import {describe, expect, it} from '@jest/globals';
import type {SliceState} from 'korimsoft-slizz';
import {aBuilder} from 'korimsoft-tyfun';
import {Dynamic} from '../dynamics/dynamic.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {BeatUnit, type TimeSignature} from '../song/time-signature.ts';
import {type Split, aFilledSplit} from '../splits/split.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import {emptyTrack} from '../track/track.ts';
import type {Block} from './block.ts';
import {type Pattern, type PatternHit} from './pattern.ts';
import {type TrackLayers, withBlocksUnlinked} from './unlink-blocks.ts';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

const columnsPerBar: number = 16;

const noSplits: SliceState<Split> = sliceStateOf<Split>([]);

function kicksAt(...columns: number[]): PatternHit[] {
  return columns.map((column: number) => ({
    key: 36,
    column,
    dynamic: Dynamic.Normal,
    velocity: 90,
  }));
}

const patterns: SliceState<Pattern> = sliceStateOf([
  aPattern({
    id: 'verse',
    beatCount: 8,
    timeSignature: fourFour,
    hits: kicksAt(0, 4, 20),
  }),
  aPattern({
    id: 'fill',
    beatCount: 1,
    timeSignature: fourFour,
    hits: kicksAt(1),
  }),
]);

const verseBlock: Block = aBuilder<Block>()
  .withId('verse-block')
  .withPatternId('verse')
  .withBar(0)
  .withPosition(0)
  .build();

const fillOnVerse: Block = aBuilder<Block>()
  .withId('fill-on-verse')
  .withPatternId('fill')
  .withBar(0)
  .withPosition(4)
  .build();

const laterVerse: Block = aBuilder<Block>()
  .withId('later-verse')
  .withPatternId('verse')
  .withBar(2)
  .withPosition(0)
  .build();

function unlinked(blockId: string): TrackLayers {
  return withBlocksUnlinked(
    {
      track: emptyTrack,
      splits: noSplits,
      blocks: sliceStateOf([verseBlock, laterVerse, fillOnVerse]),
    },
    patterns,
    [blockId],
    columnsPerBar,
  );
}

describe('withBlocksUnlinked', () => {
  it('turns a block into hits in their bars, and keeps the other blocks', () => {
    const {track, blocks}: TrackLayers = unlinked('later-verse');

    expect([track.allIds, blocks.allIds]).toStrictEqual([
      ['36-2-0', '36-2-4', '36-3-4'],
      ['verse-block', 'fill-on-verse'],
    ]);
  });

  it('keeps a block that lies on top of the unlinked one', () => {
    const {track, blocks}: TrackLayers = unlinked('verse-block');

    expect([track.allIds, blocks.allIds]).toStrictEqual([
      ['36-0-0', '36-0-4', '36-1-4'],
      ['later-verse', 'fill-on-verse'],
    ]);
  });

  it('unlinks the block below too, without the hits that were covered, so the beat sounds the same', () => {
    const {track, blocks}: TrackLayers = unlinked('fill-on-verse');

    expect([track.allIds, blocks.allIds]).toStrictEqual([
      ['36-0-0', '36-1-4', '36-0-5'],
      ['later-verse'],
    ]);
  });

  it('leaves out the hits past the end of a shortened pattern', () => {
    const shortFill: Pattern = aPattern({
      id: 'fill',
      beatCount: 1,
      timeSignature: fourFour,
      hits: kicksAt(1, 4),
    });

    expect(
      withBlocksUnlinked(
        {
          track: emptyTrack,
          splits: noSplits,
          blocks: sliceStateOf([fillOnVerse]),
        },
        sliceStateOf([shortFill]),
        ['fill-on-verse'],
        columnsPerBar,
      ).track.allIds,
    ).toStrictEqual(['36-0-5']);
  });

  it('puts the hits of a block of beats that crosses a bar line into both bars', () => {
    const longFill: Pattern = aPattern({
      id: 'fill',
      beatCount: 4,
      timeSignature: fourFour,
      hits: kicksAt(1, 12),
    });

    expect(
      withBlocksUnlinked(
        {
          track: emptyTrack,
          splits: noSplits,
          blocks: sliceStateOf([fillOnVerse]),
        },
        sliceStateOf([longFill]),
        ['fill-on-verse'],
        columnsPerBar,
      ).track.allIds,
    ).toStrictEqual(['36-0-5', '36-1-0']);
  });

  it('keeps the dynamic and velocity of each hit', () => {
    expect(unlinked('fill-on-verse').track.byId['36-0-5']).toStrictEqual({
      id: '36-0-5',
      key: 36,
      bar: 0,
      position: 5,
      dynamic: 'normal',
      velocity: 90,
    });
  });

  it('removes the splits a block lay on, and keeps the others', () => {
    const splits: Split[] = [0, 4].map((position: number) =>
      aFilledSplit(
        {key: 36, bar: 0, position, columnCount: 4},
        3,
        Dynamic.Normal,
      ),
    );

    expect(
      withBlocksUnlinked(
        {
          track: emptyTrack,
          splits: sliceStateOf(splits),
          blocks: sliceStateOf([fillOnVerse]),
        },
        patterns,
        ['fill-on-verse'],
        columnsPerBar,
      ).splits.allIds,
    ).toStrictEqual(['36-0-0']);
  });

  it('unlinks the whole row of shortened blocks before the unlinked one too, which would grow over its hits', () => {
    const versesInEachBar: Block[] = [0, 1, 2].map((bar: number) => ({
      ...verseBlock,
      id: `verse-${bar}`,
      bar,
    }));

    const {track, blocks}: TrackLayers = withBlocksUnlinked(
      {
        track: emptyTrack,
        splits: noSplits,
        blocks: sliceStateOf(versesInEachBar),
      },
      patterns,
      ['verse-2'],
      columnsPerBar,
    );

    expect([track.allIds, blocks.allIds]).toStrictEqual([
      ['36-0-0', '36-0-4', '36-1-0', '36-1-4', '36-2-0', '36-2-4', '36-3-4'],
      [],
    ]);
  });
});
