import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {
  type BlockSpan,
  type TopBlocks,
  topBlocksByColumn,
} from '../patterns/block.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import {type Split, aFilledSplit} from './split.ts';
import {
  type VisibleSplits,
  hasVisibleSplitIn,
  visibleSplitAt,
  visibleSplitsByPlace,
  withoutSplitsIn,
} from './visible-splits.ts';

const snare: number = 38;

const columnsPerBar: number = 16;

const noBlocks: TopBlocks = new Map();

const tripletOnSecondBeat: Split = aFilledSplit(
  {key: snare, bar: 0, position: 4, columnCount: 4},
  3,
  Dynamic.Normal,
);

function visibleSplits(
  topBlocks: TopBlocks,
  columnsInBar: number,
): VisibleSplits {
  return visibleSplitsByPlace(
    sliceStateOf([tripletOnSecondBeat]),
    topBlocks,
    columnsInBar,
  );
}

function spanOfOneBeat(position: number): BlockSpan {
  return {bar: 0, position, columnCount: 4, columnsPerBar};
}

describe('visibleSplitsByPlace', () => {
  it('finds a split at each of its columns, and only on its line', () => {
    expect(
      [
        {key: snare, bar: 0, position: 3},
        {key: snare, bar: 0, position: 4},
        {key: snare, bar: 0, position: 7},
        {key: snare, bar: 0, position: 8},
        {key: 36, bar: 0, position: 4},
      ].map(
        place =>
          visibleSplitAt(visibleSplits(noBlocks, columnsPerBar), place)?.id,
      ),
    ).toStrictEqual([undefined, '38-0-4', '38-0-4', undefined, undefined]);
  });

  it('hides a split on columns 5 to 8 in a bar of 6 columns', () => {
    expect(visibleSplits(noBlocks, 6).size).toBe(0);
  });

  it('hides a split while a block covers even a part of it', () => {
    const blockOverLastColumns: TopBlocks = topBlocksByColumn(
      sliceStateOf([{id: 'block', patternId: 'fill', bar: 0, position: 6}]),
      sliceStateOf([
        aPattern({
          id: 'fill',
          beatCount: 1,
          timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
        }),
      ]),
      columnsPerBar,
    );

    expect(visibleSplits(blockOverLastColumns, columnsPerBar).size).toBe(0);
  });
});

describe('hasVisibleSplitIn', () => {
  it.each([
    {beat: 1, position: 0, hasSplit: false},
    {beat: 2, position: 4, hasSplit: true},
    {beat: 3, position: 8, hasSplit: false},
  ])(
    'is $hasSplit for beat $beat when beat 2 holds a triplet',
    ({position, hasSplit}) => {
      expect(
        hasVisibleSplitIn(
          visibleSplits(noBlocks, columnsPerBar),
          spanOfOneBeat(position),
        ),
      ).toBe(hasSplit);
    },
  );
});

describe('withoutSplitsIn', () => {
  it('removes a split that lies partly in the span, and keeps one beside it', () => {
    const tripletOnThirdBeat: Split = aFilledSplit(
      {key: snare, bar: 0, position: 8, columnCount: 4},
      3,
      Dynamic.Normal,
    );

    expect(
      withoutSplitsIn(
        sliceStateOf([tripletOnSecondBeat, tripletOnThirdBeat]),
        spanOfOneBeat(2),
      ).allIds,
    ).toStrictEqual(['38-0-8']);
  });
});
