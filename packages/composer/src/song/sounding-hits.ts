import {drums} from '../drums/drums.ts';
import {
  type LinkedBlock,
  type TopBlocks,
  patternHitAt,
  topBlockAt,
} from '../patterns/block.ts';
import {
  type HitSound,
  type Place,
  type SongColumn,
  type Track,
  type TrackLine,
  hitAt,
} from '../track/track.ts';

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
  track: Track,
  topBlocks: TopBlocks,
  column: SongColumn,
): HitSound[] {
  return drums
    .map((drum: TrackLine) =>
      soundingHitAt(track, topBlocks, {key: drum.key, ...column}),
    )
    .filter((hit: HitSound | undefined) => hit !== undefined);
}
