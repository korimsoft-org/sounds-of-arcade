import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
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
  isInSpan,
  placementOf,
  withBlock,
} from '../patterns/block.ts';
import {
  type Pattern,
  PatternUnit,
  fittingPattern,
} from '../patterns/pattern.ts';
import {starterPatterns} from '../patterns/starter-patterns.ts';
import {sliceStateOf} from '../store/slice-state.ts';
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
} = songSlice.actions;
