import {notNil} from 'korimsoft-tyfun';
import {drums} from '../drums/drums.ts';
import {
  type LinkedBlock,
  type TopBlocks,
  patternHitAt,
  topBlockAt,
} from '../patterns/block.ts';
import {splitHitsInColumn, type Split} from '../splits/split.ts';
import {type VisibleSplits, visibleSplitAt} from '../splits/visible-splits.ts';
import {
  type ColumnHit,
  type HitSound,
  type Place,
  type SongColumn,
  type Track,
  type TrackLine,
  hitAt,
} from '../track/track.ts';

export type SoundingLayers = {
  track: Track;
  visibleSplits: VisibleSplits;
  topBlocks: TopBlocks;
};

export function soundingHitAt(
  track: Track,
  topBlocks: TopBlocks,
  place: Place,
): HitSound | undefined {
  const linkedBlock: LinkedBlock | undefined = topBlockAt(topBlocks, place);
  return linkedBlock === undefined
    ? hitAt(track, place)
    : patternHitAt(linkedBlock, place);
}

export function soundingHitsInColumn(
  {track, visibleSplits, topBlocks}: SoundingLayers,
  column: SongColumn,
): ColumnHit[] {
  return drums.flatMap(({key}: TrackLine): ColumnHit[] => {
    const place: Place = {key, ...column};
    const split: Split | undefined = visibleSplitAt(visibleSplits, place);
    return split === undefined
      ? [soundingHitAt(track, topBlocks, place)].filter(notNil())
      : splitHitsInColumn(split, column.position);
  });
}
