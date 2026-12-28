import type {SliceState} from 'korimsoft-slizz';
import {itemsOf, sliceStateOf, withoutItems} from '../store/slice-state.ts';
import {
  type Hit,
  type Place,
  type SongColumn,
  type Track,
  hitIdAt,
  songColumnAt,
} from '../track/track.ts';
import {
  type Block,
  type BlockSpan,
  type LinkedBlock,
  blockSpan,
  doSpansOverlap,
  isInSpan,
  linkedBlocks,
} from './block.ts';
import type {Pattern, PatternHit} from './pattern.ts';

export type TrackLayers = {
  track: Track;
  blocks: SliceState<Block>;
};

function doBlocksOverlap(first: LinkedBlock, second: LinkedBlock): boolean {
  return doSpansOverlap(
    blockSpan(first.block, first.pattern),
    blockSpan(second.block, second.pattern),
  );
}

function withHitsOfBlock(track: Track, {block, pattern}: LinkedBlock): Track {
  const span: BlockSpan = blockSpan(block, pattern);
  // A shortened pattern keeps the hits past its end, which its blocks do not play.
  const playedHits: PatternHit[] = pattern.hits.filter(
    (hit: PatternHit) => hit.column < span.barCount * span.columnCount,
  );
  const blockHits: Hit[] = playedHits.map((hit: PatternHit) => {
    const {bar, position}: SongColumn = songColumnAt(
      hit.column,
      span.columnCount,
    );
    const place: Place = {
      key: hit.key,
      bar: block.bar + bar,
      position: block.position + position,
    };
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

// A block covers the ordinary hits of its place, so one left below an unlinked block would silence the unlinked hits: it is unlinked too.
function blocksToUnlink(
  allBlocks: LinkedBlock[],
  blockIds: string[],
): LinkedBlock[] {
  return allBlocks.reduceRight(
    (blocksAbove: LinkedBlock[], linkedBlock: LinkedBlock) =>
      blockIds.includes(linkedBlock.block.id) ||
      blocksAbove.some((blockAbove: LinkedBlock) =>
        doBlocksOverlap(blockAbove, linkedBlock),
      )
        ? [linkedBlock, ...blocksAbove]
        : blocksAbove,
    [],
  );
}

export function withBlocksUnlinked(
  {track, blocks}: TrackLayers,
  patterns: SliceState<Pattern>,
  blockIds: string[],
): TrackLayers {
  const unlinkedBlocks: LinkedBlock[] = blocksToUnlink(
    linkedBlocks(blocks, patterns),
    blockIds,
  );
  const unlinkedIds = new Set<string>(
    unlinkedBlocks.map(({block}: LinkedBlock) => block.id),
  );
  return {
    track: unlinkedBlocks.reduce(withHitsOfBlock, track),
    blocks: withoutItems(blocks, (block: Block) => unlinkedIds.has(block.id)),
  };
}
