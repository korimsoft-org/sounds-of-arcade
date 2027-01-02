import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {type TopBlocks, topBlocksByColumn} from '../patterns/block.ts';
import {aFilledSplit} from '../splits/split.ts';
import {
  type VisibleSplits,
  visibleSplitsByPlace,
} from '../splits/visible-splits.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import {
  type ColumnHit,
  type HitSound,
  type Track,
  emptyTrack,
  withHitToggled,
} from '../track/track.ts';
import {soundingHitAt, soundingHitsInColumn} from './sounding-hits.ts';
import {BeatUnit} from './time-signature.ts';

const kick: number = 36;
const snare: number = 38;

const kicksInBothBeats: Track = [0, 4].reduce(
  (track: Track, position: number) =>
    withHitToggled(track, {key: kick, bar: 0, position}, Dynamic.Normal),
  emptyTrack,
);

const snareOnSecondBeat: TopBlocks = topBlocksByColumn(
  sliceStateOf([{id: 'block', patternId: 'fill', bar: 0, position: 4}]),
  sliceStateOf([
    aPattern({
      id: 'fill',
      beatCount: 1,
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
      hits: [{key: snare, column: 0, dynamic: Dynamic.Accent, velocity: 120}],
    }),
  ]),
  16,
);

describe('soundingHitAt', () => {
  it('gives the ordinary hit outside a block, and only the hits of the block in it', () => {
    expect(
      [
        {key: kick, bar: 0, position: 0},
        {key: kick, bar: 0, position: 4},
        {key: snare, bar: 0, position: 4},
      ].map(
        place =>
          soundingHitAt(kicksInBothBeats, snareOnSecondBeat, place)?.velocity,
      ),
    ).toStrictEqual([90, undefined, 120]);
  });
});

describe('soundingHitsInColumn', () => {
  it.each([
    {position: 0, keys: [kick]},
    {position: 1, keys: []},
    {position: 4, keys: [snare]},
  ])('gives the keys $keys at sixteenth $position', ({position, keys}) => {
    expect(
      soundingHitsInColumn(
        {
          track: kicksInBothBeats,
          visibleSplits: new Map(),
          topBlocks: snareOnSecondBeat,
        },
        {bar: 0, position},
      ).map((hit: HitSound) => hit.key),
    ).toStrictEqual(keys);
  });

  it('gives the notes of a split in place of the ordinary hits under it', () => {
    const noBlocks: TopBlocks = new Map();
    const tripletOnFirstBeat: VisibleSplits = visibleSplitsByPlace(
      sliceStateOf([
        aFilledSplit(
          {key: kick, bar: 0, position: 0, columnCount: 4},
          3,
          Dynamic.Ghost,
        ),
      ]),
      noBlocks,
      4,
    );

    expect(
      [0, 1, 2, 3, 4].map((position: number) =>
        soundingHitsInColumn(
          {
            track: kicksInBothBeats,
            visibleSplits: tripletOnFirstBeat,
            topBlocks: noBlocks,
          },
          {bar: 0, position},
        ).map(({velocity, startInColumn}: ColumnHit) => [
          velocity,
          startInColumn,
        ]),
      ),
    ).toStrictEqual([
      [[40, 0]],
      [[40, 1 / 3]],
      [[40, 2 / 3]],
      [],
      [[90, undefined]],
    ]);
  });
});
