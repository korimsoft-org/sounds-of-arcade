import type {SliceState} from 'korimsoft-slizz';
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
  linkedBlocks,
  songColumnInSpan,
} from './block.ts';
import type {Pattern, PatternHit} from './pattern.ts';

export type TrackLayers = {
  track: Track;
  blocks: SliceState<Block>;
};

function withHitsOfBlock(track: Track, {pattern, span}: LinkedBlock): Track {
  // A shortened pattern keeps the hits past its end, which its blocks do not play.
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

// A block covers the ordinary hits of its place, so one left below an unlinked block would silence the unlinked hits: it is unlinked too.
function blocksToUnlink(
  allBlocks: LinkedBlock[],
  blockIds: string[],
): LinkedBlock[] {
  return allBlocks.reduceRight(
    (blocksAbove: LinkedBlock[], linkedBlock: LinkedBlock) =>
      blockIds.includes(linkedBlock.block.id) ||
      blocksAbove.some((blockAbove: LinkedBlock) =>
        doSpansOverlap(blockAbove.span, linkedBlock.span),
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
    blocks: withoutItems(blocks, (block: Block) => unlinkedIds.has(block.id)),
  };
}
