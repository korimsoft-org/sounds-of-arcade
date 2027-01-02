import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {clamp} from 'korimsoft-korimath';
import type {SliceState} from 'korimsoft-slizz';
import {byId, byProperty, extractId} from 'korimsoft-tyfun';
import type {Dynamic} from '../dynamics/dynamic.ts';
import {
  type Hit,
  type Place,
  type SongColumn,
  type Track,
  emptyTrack,
  withHitToggled,
  withVelocity,
} from '../track/track.ts';
import {fillStarts} from '../patterns/bar-fill.ts';
import {
  type Block,
  type BlockPlacement,
  type BlockSpan,
  type TopBlocks,
  isInSpan,
  placementOf,
  snappedBlock,
  topBlocksByColumn,
  withBlock,
} from '../patterns/block.ts';
import {
  type Pattern,
  type PatternPlace,
  columnCountOf,
  fittingPattern,
  patternById,
  withBeatCount,
} from '../patterns/pattern.ts';
import {
  withPatternHitToggled,
  withPatternVelocity,
} from '../patterns/pattern-edit.ts';
import {hitsOfStretch} from '../patterns/stretch.ts';
import {
  type TrackLayers,
  withBlocksUnlinked,
} from '../patterns/unlink-blocks.ts';
import {
  type LinePiece,
  type Split,
  aFilledSplit,
  withNoteToggled,
  withNoteVelocity,
  withSplit,
} from '../splits/split.ts';
import {
  type VisibleSplits,
  hasVisibleSplitIn,
  visibleSplitsByPlace,
  withoutSplitsIn,
} from '../splits/visible-splits.ts';
import {starterPatterns} from '../patterns/starter-patterns.ts';
import {itemsOf, sliceStateOf, withoutItems} from '../store/slice-state.ts';
import {soundingHitsInColumn} from './sounding-hits.ts';
import {barCountLimits, numeratorLimits, tempoLimits} from './settings.ts';
import {
  BeatUnit,
  type TimeSignature,
  sixteenthsPerBar,
  sixteenthsPerBeat,
} from './time-signature.ts';

export type SongState = {
  timeSignature: TimeSignature;
  beatsPerMinute: number;
  bars: number;
  drumTrack: Track;
  drumSplits: SliceState<Split>;
  drumPatterns: SliceState<Pattern>;
  nextPatternNumber: number;
  drumBlocks: SliceState<Block>;
};

type ToggledHit = {
  place: Place;
  dynamic: Dynamic;
};

type PlacedPattern = {
  patternId: string;
  column: SongColumn;
};

type MovedBlock = {
  blockId: string;
  column: SongColumn;
};

type FilledBars = {
  patternId: string;
  first: number;
  last: number;
};

type PlacedVelocity = {
  place: Place;
  velocity: number;
};

type InsertedSplit = {
  piece: LinePiece;
  noteCount: number;
  dynamic: Dynamic;
};

type ToggledSplitNote = {
  splitId: string;
  noteIndex: number;
  dynamic: Dynamic;
};

type SplitNoteVelocity = {
  splitId: string;
  noteIndex: number;
  velocity: number;
};

type SavedStretch = {
  pattern: Pattern;
  start: SongColumn;
};

type NamedPattern = {
  patternId: string;
  name: string;
};

type PatternOfLength = {
  patternId: string;
  beatCount: number;
};

type ToggledPatternHit = {
  patternId: string;
  place: PatternPlace;
  dynamic: Dynamic;
};

type PatternVelocity = {
  patternId: string;
  place: PatternPlace;
  velocity: number;
};

export const initialSong: SongState = {
  timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
  beatsPerMinute: 120,
  bars: 2,
  drumTrack: emptyTrack,
  drumSplits: sliceStateOf<Split>([]),
  drumPatterns: sliceStateOf(starterPatterns),
  nextPatternNumber: 1,
  drumBlocks: sliceStateOf<Block>([]),
};

function fittingDrumPattern(
  state: SongState,
  patternId: string,
): Pattern | undefined {
  return fittingPattern(state.drumPatterns, patternId, state.timeSignature);
}

function placeBlock(
  state: SongState,
  pattern: Pattern,
  column: SongColumn,
  otherBlocks: SliceState<Block> = state.drumBlocks,
): void {
  const columnsPerBar: number = sixteenthsPerBar(state.timeSignature);
  const placement: BlockPlacement = placementOf(
    pattern,
    column,
    {columnsPerBar, barCount: state.bars},
    itemsOf(otherBlocks),
  );
  if (!placement.isFitting) {
    return;
  }

  state.drumTrack = withoutItems(state.drumTrack, (hit: Hit) =>
    isInSpan(placement.span, hit),
  );
  state.drumSplits = withoutSplitsIn(state.drumSplits, placement.span);
  state.drumBlocks = withBlock(
    otherBlocks,
    placement,
    state.drumPatterns,
    columnsPerBar,
  );
}

function addPattern(state: SongState, pattern: Pattern): void {
  state.drumPatterns = sliceStateOf([...itemsOf(state.drumPatterns), pattern]);
  state.nextPatternNumber += 1;
}

function changePattern(
  state: SongState,
  patternId: string,
  change: (pattern: Pattern) => Pattern,
): void {
  const pattern: Pattern | undefined = patternById(
    state.drumPatterns,
    patternId,
  );
  if (pattern !== undefined) {
    state.drumPatterns.byId[patternId] = change(pattern);
  }
}

function changeSplit(
  state: SongState,
  splitId: string,
  change: (split: Split) => Split,
): void {
  const split: Split | undefined = state.drumSplits.byId[splitId];
  if (split !== undefined) {
    state.drumSplits.byId[splitId] = change(split);
  }
}

function unlinkBlocks(state: SongState, blockIds: string[]): void {
  const {track, splits, blocks}: TrackLayers = withBlocksUnlinked(
    {
      track: state.drumTrack,
      splits: state.drumSplits,
      blocks: state.drumBlocks,
    },
    state.drumPatterns,
    blockIds,
    sixteenthsPerBar(state.timeSignature),
  );
  state.drumTrack = track;
  state.drumSplits = splits;
  state.drumBlocks = blocks;
}

export const songSlice = createSlice({
  name: 'song',
  initialState: initialSong,
  reducers: {
    numeratorSet(state: SongState, action: PayloadAction<number>): void {
      state.timeSignature.numerator = clamp(
        Math.round(action.payload),
        numeratorLimits,
      );
    },
    denominatorPicked(state: SongState, action: PayloadAction<BeatUnit>): void {
      state.timeSignature.denominator = action.payload;
    },
    tempoSet(state: SongState, action: PayloadAction<number>): void {
      state.beatsPerMinute = clamp(Math.round(action.payload), tempoLimits);
    },
    barCountSet(state: SongState, action: PayloadAction<number>): void {
      state.bars = clamp(Math.round(action.payload), barCountLimits);
    },
    hitToggled(state: SongState, action: PayloadAction<ToggledHit>): void {
      state.drumTrack = withHitToggled(
        state.drumTrack,
        action.payload.place,
        action.payload.dynamic,
      );
    },
    velocitySet(state: SongState, action: PayloadAction<PlacedVelocity>): void {
      state.drumTrack = withVelocity(
        state.drumTrack,
        action.payload.place,
        action.payload.velocity,
      );
    },
    splitInserted(
      state: SongState,
      action: PayloadAction<InsertedSplit>,
    ): void {
      const {piece, noteCount, dynamic}: InsertedSplit = action.payload;
      state.drumSplits = withSplit(
        state.drumSplits,
        aFilledSplit(piece, noteCount, dynamic),
      );
    },
    splitRemoved(state: SongState, action: PayloadAction<string>): void {
      if (state.drumSplits.byId[action.payload] !== undefined) {
        state.drumSplits = withoutItems(state.drumSplits, byId(action.payload));
      }
    },
    splitNoteToggled(
      state: SongState,
      action: PayloadAction<ToggledSplitNote>,
    ): void {
      const {splitId, noteIndex, dynamic}: ToggledSplitNote = action.payload;
      changeSplit(state, splitId, (split: Split) =>
        withNoteToggled(split, noteIndex, dynamic),
      );
    },
    splitNoteVelocitySet(
      state: SongState,
      action: PayloadAction<SplitNoteVelocity>,
    ): void {
      const {splitId, noteIndex, velocity}: SplitNoteVelocity = action.payload;
      changeSplit(state, splitId, (split: Split) =>
        withNoteVelocity(split, noteIndex, velocity),
      );
    },
    blockPlaced(state: SongState, action: PayloadAction<PlacedPattern>): void {
      const {patternId, column}: PlacedPattern = action.payload;
      const pattern: Pattern | undefined = fittingDrumPattern(state, patternId);
      if (pattern !== undefined) {
        placeBlock(state, pattern, column);
      }
    },
    blockMoved(state: SongState, action: PayloadAction<MovedBlock>): void {
      const {blockId, column}: MovedBlock = action.payload;
      const block: Block | undefined = state.drumBlocks.byId[blockId];
      const pattern: Pattern | undefined =
        block && fittingDrumPattern(state, block.patternId);
      if (pattern === undefined) {
        return;
      }

      const {bar, position}: Block = snappedBlock(pattern, column);
      if (bar !== block.bar || position !== block.position) {
        placeBlock(
          state,
          pattern,
          column,
          withoutItems(state.drumBlocks, byId(blockId)),
        );
      }
    },
    // One change to undo, however many bars it fills.
    barsFilled(state: SongState, action: PayloadAction<FilledBars>): void {
      const {patternId, first, last}: FilledBars = action.payload;
      const pattern: Pattern | undefined = fittingDrumPattern(state, patternId);
      if (pattern === undefined) {
        return;
      }

      fillStarts(
        pattern,
        {first, last},
        sixteenthsPerBar(state.timeSignature),
      ).forEach((start: SongColumn) => placeBlock(state, pattern, start));
    },
    blockRemoved(state: SongState, action: PayloadAction<string>): void {
      const {byId, allIds}: SliceState<Block> = state.drumBlocks;
      const blockId: string = action.payload;
      if (byId[blockId] !== undefined) {
        delete byId[blockId];
        state.drumBlocks.allIds = allIds.filter((id: string) => id !== blockId);
      }
    },
    blockUnlinked(state: SongState, action: PayloadAction<string>): void {
      if (state.drumBlocks.byId[action.payload] !== undefined) {
        unlinkBlocks(state, [action.payload]);
      }
    },
    patternCreated(state: SongState, action: PayloadAction<Pattern>): void {
      addPattern(state, action.payload);
    },
    stretchSaved(state: SongState, action: PayloadAction<SavedStretch>): void {
      const {pattern: emptyPattern, start}: SavedStretch = action.payload;
      const columnsPerBar: number = sixteenthsPerBar(state.timeSignature);
      const topBlocks: TopBlocks = topBlocksByColumn(
        state.drumBlocks,
        state.drumPatterns,
        columnsPerBar,
      );
      const visibleSplits: VisibleSplits = visibleSplitsByPlace(
        state.drumSplits,
        topBlocks,
        sixteenthsPerBeat(state.timeSignature),
      );
      const span: BlockSpan = {
        ...start,
        columnCount: columnCountOf(emptyPattern),
        columnsPerBar,
      };
      // A pattern holds no splits yet, so they would be lost.
      if (hasVisibleSplitIn(visibleSplits, span)) {
        return;
      }

      const pattern: Pattern = {
        ...emptyPattern,
        hits: hitsOfStretch(
          {beatCount: emptyPattern.beatCount, start},
          state.timeSignature,
          (column: SongColumn) =>
            soundingHitsInColumn(
              {track: state.drumTrack, visibleSplits, topBlocks},
              column,
            ),
        ),
      };
      addPattern(state, pattern);
      placeBlock(state, pattern, start);
    },
    patternRenamed(
      state: SongState,
      action: PayloadAction<NamedPattern>,
    ): void {
      const name: string = action.payload.name.trim();
      if (name !== '') {
        changePattern(state, action.payload.patternId, (pattern: Pattern) =>
          pattern.name === name ? pattern : {...pattern, name},
        );
      }
    },
    patternLengthSet(
      state: SongState,
      action: PayloadAction<PatternOfLength>,
    ): void {
      const {patternId, beatCount}: PatternOfLength = action.payload;
      changePattern(state, patternId, (pattern: Pattern) =>
        withBeatCount(pattern, beatCount),
      );
    },
    patternDeleted(state: SongState, action: PayloadAction<string>): void {
      const patternId: string = action.payload;
      if (patternById(state.drumPatterns, patternId) === undefined) {
        return;
      }

      unlinkBlocks(
        state,
        itemsOf(state.drumBlocks)
          .filter(byProperty('patternId', patternId))
          .map(extractId),
      );
      state.drumPatterns = withoutItems(state.drumPatterns, byId(patternId));
    },
    patternHitToggled(
      state: SongState,
      action: PayloadAction<ToggledPatternHit>,
    ): void {
      const {patternId, place, dynamic}: ToggledPatternHit = action.payload;
      changePattern(state, patternId, (pattern: Pattern) =>
        withPatternHitToggled(pattern, place, dynamic),
      );
    },
    patternVelocitySet(
      state: SongState,
      action: PayloadAction<PatternVelocity>,
    ): void {
      const {patternId, place, velocity}: PatternVelocity = action.payload;
      changePattern(state, patternId, (pattern: Pattern) =>
        withPatternVelocity(pattern, place, velocity),
      );
    },
  },
});

export const {
  numeratorSet,
  denominatorPicked,
  tempoSet,
  barCountSet,
  hitToggled,
  velocitySet,
  splitInserted,
  splitRemoved,
  splitNoteToggled,
  splitNoteVelocitySet,
  blockPlaced,
  blockMoved,
  barsFilled,
  blockRemoved,
  blockUnlinked,
  patternCreated,
  stretchSaved,
  patternRenamed,
  patternLengthSet,
  patternDeleted,
  patternHitToggled,
  patternVelocitySet,
} = songSlice.actions;
