import {type PayloadAction, createSlice, nanoid} from '@reduxjs/toolkit';
import {clamp} from 'korimsoft-korimath';
import type {SliceState} from 'korimsoft-slizz';
import type {Dynamic} from '../dynamics/dynamic.ts';
import {
  type Hit,
  type Place,
  type SongColumn,
  type Track,
  emptyTrack,
  withHitToggled,
  withVelocity,
  withoutHits,
} from '../track/track.ts';
import {
  type Block,
  type BlockPlacement,
  type TopBlocks,
  isInSpan,
  placementOf,
  topBlocksByColumn,
  withBlock,
} from '../patterns/block.ts';
import {
  type Pattern,
  type PatternLength,
  type PatternPlace,
  PatternUnit,
  fittingPattern,
  patternById,
  withLength,
} from '../patterns/pattern.ts';
import {newPattern} from '../patterns/new-pattern.ts';
import {
  withPatternHitToggled,
  withPatternVelocity,
} from '../patterns/pattern-edit.ts';
import {type Stretch, hitsOfStretch} from '../patterns/stretch.ts';
import {
  type TrackLayers,
  withBlocksUnlinked,
} from '../patterns/unlink-blocks.ts';
import {starterPatterns} from '../patterns/starter-patterns.ts';
import {itemsOf, sliceStateOf} from '../store/slice-state.ts';
import {soundingHitsInColumn} from './sounding-hits.ts';
import {barCountLimits, numeratorLimits, tempoLimits} from './settings.ts';
import {
  BeatUnit,
  type TimeSignature,
  sixteenthsPerBar,
} from './time-signature.ts';

export type SongState = {
  timeSignature: TimeSignature;
  beatsPerMinute: number;
  bars: number;
  drumTrack: Track;
  drumPatterns: SliceState<Pattern>;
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

type FilledBars = {
  patternId: string;
  first: number;
  last: number;
};

type PlacedVelocity = {
  place: Place;
  velocity: number;
};

type CreatedPattern = {
  id: string;
  length: PatternLength;
};

type SavedStretch = {
  id: string;
  stretch: Stretch;
};

type NamedPattern = {
  patternId: string;
  name: string;
};

type PatternOfLength = {
  patternId: string;
  length: PatternLength;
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
  drumPatterns: sliceStateOf(starterPatterns),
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
): void {
  const placement: BlockPlacement = placementOf(pattern, column, {
    columnsPerBar: sixteenthsPerBar(state.timeSignature),
    barCount: state.bars,
  });
  if (!placement.isFitting) {
    return;
  }

  state.drumTrack = withoutHits(state.drumTrack, (hit: Hit) =>
    isInSpan(placement.span, hit),
  );
  state.drumBlocks = withBlock(state.drumBlocks, placement, state.drumPatterns);
}

function addPattern(state: SongState, pattern: Pattern): void {
  state.drumPatterns = sliceStateOf([...itemsOf(state.drumPatterns), pattern]);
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

function unlinkBlocks(state: SongState, blockIds: string[]): void {
  const {track, blocks}: TrackLayers = withBlocksUnlinked(
    {track: state.drumTrack, blocks: state.drumBlocks},
    state.drumPatterns,
    blockIds,
  );
  state.drumTrack = track;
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
    blockPlaced(state: SongState, action: PayloadAction<PlacedPattern>): void {
      const {patternId, column}: PlacedPattern = action.payload;
      const pattern: Pattern | undefined = fittingDrumPattern(state, patternId);
      if (pattern !== undefined) {
        placeBlock(state, pattern, column);
      }
    },
    // One change to undo, however many bars it fills.
    barsFilled(state: SongState, action: PayloadAction<FilledBars>): void {
      const {patternId, first, last}: FilledBars = action.payload;
      const pattern: Pattern | undefined = fittingDrumPattern(state, patternId);
      if (pattern === undefined) {
        return;
      }

      const lastStart: number =
        pattern.unit === PatternUnit.Bar
          ? Math.max(first, last - pattern.unitCount + 1)
          : first;
      for (
        let bar: number = first;
        bar <= lastStart;
        bar += pattern.unitCount
      ) {
        placeBlock(state, pattern, {bar, position: 0});
      }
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
    patternCreated: {
      prepare: (length: PatternLength): {payload: CreatedPattern} => ({
        payload: {id: nanoid(), length},
      }),
      reducer(state: SongState, action: PayloadAction<CreatedPattern>): void {
        const pattern: Pattern = newPattern(itemsOf(state.drumPatterns), {
          ...action.payload,
          timeSignature: state.timeSignature,
          hits: [],
        });
        addPattern(state, pattern);
      },
    },
    stretchSaved: {
      prepare: (stretch: Stretch): {payload: SavedStretch} => ({
        payload: {id: nanoid(), stretch},
      }),
      reducer(state: SongState, action: PayloadAction<SavedStretch>): void {
        const {id, stretch}: SavedStretch = action.payload;
        const topBlocks: TopBlocks = topBlocksByColumn(
          state.drumBlocks,
          state.drumPatterns,
        );
        const pattern: Pattern = newPattern(itemsOf(state.drumPatterns), {
          id,
          length: stretch.length,
          timeSignature: state.timeSignature,
          hits: hitsOfStretch(
            stretch,
            state.timeSignature,
            (column: SongColumn) =>
              soundingHitsInColumn(state.drumTrack, topBlocks, column),
          ),
        });
        addPattern(state, pattern);
        placeBlock(state, pattern, stretch.start);
      },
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
      const {patternId, length}: PatternOfLength = action.payload;
      changePattern(state, patternId, (pattern: Pattern) =>
        withLength(pattern, length),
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
          .filter((block: Block) => block.patternId === patternId)
          .map((block: Block) => block.id),
      );
      state.drumPatterns = sliceStateOf(
        itemsOf(state.drumPatterns).filter(
          (pattern: Pattern) => pattern.id !== patternId,
        ),
      );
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
  blockPlaced,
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
