import type {SliceState} from 'korimsoft-slizz';
import type {Split} from '../splits/split.ts';
import {withoutSplitsIn} from '../splits/visible-splits.ts';
import {itemsOf, sliceStateOf, withoutItems} from '../store/slice-state.ts';
import {
  type Hit,
  type Place,
  type SongColumn,
  type Track,
  hitIdAt,
} from '../track/track.ts';
import {
  type Block,
  type LinkedBlock,
  doSpansOverlap,
  isInSpan,
  isShortenedBy,
  linkedBlocks,
  songColumnInSpan,
} from './block.ts';
import type {Pattern, PatternHit} from './pattern.ts';

export type TrackLayers = {
  track: Track;
  splits: SliceState<Split>;
  blocks: SliceState<Block>;
};

function withHitsOfBlock(track: Track, {pattern, span}: LinkedBlock): Track {
  // A shortened pattern or block keeps the hits past its end, which are not played.
  const playedHits: PatternHit[] = pattern.hits.filter(
    (hit: PatternHit) => hit.column < span.columnCount,
  );
  const blockHits: Hit[] = playedHits.map((hit: PatternHit) => {
    const column: SongColumn = songColumnInSpan(span, hit.column);
    const place: Place = {key: hit.key, ...column};
    return {
      ...place,
      id: hitIdAt(place),
      dynamic: hit.dynamic,
      velocity: hit.velocity,
    };
  });
  const uncoveredTrack: Track = withoutItems(track, (hit: Hit) =>
    isInSpan(span, hit),
  );
  return sliceStateOf([...itemsOf(uncoveredTrack), ...blockHits]);
}

// A block covers the ordinary hits of its place, so one left below an unlinked block, or one that grows into its place, would silence the unlinked hits: it is unlinked too.
function blocksToUnlink(
  allBlocks: LinkedBlock[],
  blockIds: string[],
): LinkedBlock[] {
  const unlinkedBlocks = new Set<LinkedBlock>(
    allBlocks.filter(({block}: LinkedBlock) => blockIds.includes(block.id)),
  );
  for (const unlinkedBlock of unlinkedBlocks) {
    const layer: number = allBlocks.indexOf(unlinkedBlock);
    allBlocks
      .filter(
        (linkedBlock: LinkedBlock, index: number) =>
          !unlinkedBlocks.has(linkedBlock) &&
          (isShortenedBy(linkedBlock, unlinkedBlock) ||
            (index < layer &&
              doSpansOverlap(unlinkedBlock.span, linkedBlock.span))),
      )
      .forEach((linkedBlock: LinkedBlock) => unlinkedBlocks.add(linkedBlock));
  }
  return allBlocks.filter((linkedBlock: LinkedBlock) =>
    unlinkedBlocks.has(linkedBlock),
  );
}

export function withBlocksUnlinked(
  {track, splits, blocks}: TrackLayers,
  patterns: SliceState<Pattern>,
  blockIds: string[],
  columnsPerBar: number,
): TrackLayers {
  const unlinkedBlocks: LinkedBlock[] = blocksToUnlink(
    linkedBlocks(blocks, patterns, columnsPerBar),
    blockIds,
  );
  const unlinkedIds = new Set<string>(
    unlinkedBlocks.map(({block}: LinkedBlock) => block.id),
  );
  return {
    track: unlinkedBlocks.reduce(withHitsOfBlock, track),
    // A split left below an unlinked block would show again and silence its hits.
    splits: unlinkedBlocks.reduce(
      (remainingSplits: SliceState<Split>, {span}: LinkedBlock) =>
        withoutSplitsIn(remainingSplits, span),
      splits,
    ),
    blocks: withoutItems(blocks, (block: Block) => unlinkedIds.has(block.id)),
  };
}
