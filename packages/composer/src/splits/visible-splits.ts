import type {SliceState} from 'korimsoft-slizz';
import {
  type BlockSpan,
  type TopBlocks,
  isInSpan,
  topBlockAt,
} from '../patterns/block.ts';
import {itemsOf, withoutItems} from '../store/slice-state.ts';
import {type Place, hitIdAt} from '../track/track.ts';
import {type LinePiece, type Split, isInBar, placesOf} from './split.ts';

export type VisibleSplits = ReadonlyMap<string, Split>;

export function hasRoomForSplit(
  piece: LinePiece,
  topBlocks: TopBlocks,
  columnsPerBar: number,
): boolean {
  return (
    isInBar(piece, columnsPerBar) &&
    placesOf(piece).every(
      (place: Place) => topBlockAt(topBlocks, place) === undefined,
    )
  );
}

export function visibleSplitsByPlace(
  splits: SliceState<Split>,
  topBlocks: TopBlocks,
  columnsPerBar: number,
): VisibleSplits {
  return new Map(
    itemsOf(splits)
      .filter((split: Split) =>
        hasRoomForSplit(split, topBlocks, columnsPerBar),
      )
      .flatMap((split: Split) =>
        placesOf(split).map((place: Place): [string, Split] => [
          hitIdAt(place),
          split,
        ]),
      ),
  );
}

export function visibleSplitAt(
  visibleSplits: VisibleSplits,
  place: Place,
): Split | undefined {
  return visibleSplits.get(hitIdAt(place));
}

function isSplitInSpan(split: Split, span: BlockSpan): boolean {
  return placesOf(split).some((place: Place) => isInSpan(span, place));
}

export function hasVisibleSplitIn(
  visibleSplits: VisibleSplits,
  span: BlockSpan,
): boolean {
  return [...new Set(visibleSplits.values())].some((split: Split) =>
    isSplitInSpan(split, span),
  );
}

export function withoutSplitsIn(
  splits: SliceState<Split>,
  span: BlockSpan,
): SliceState<Split> {
  return withoutItems(splits, (split: Split) => isSplitInSpan(split, span));
}
