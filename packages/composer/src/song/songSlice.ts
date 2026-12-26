import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {clamp} from 'korimsoft-korimath';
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
  type BlockSpan,
  blockSpan,
  fitsInSong,
  isInSpan,
  snappedBlock,
  withBlock,
} from '../patterns/block.ts';
import {
  type Pattern,
  PatternUnit,
  fitsTimeSignature,
} from '../patterns/pattern.ts';
import {starterPatterns} from '../patterns/starter-patterns.ts';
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
  drumPatterns: Pattern[];
  drumBlocks: Block[];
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
  drumPatterns: starterPatterns,
  drumBlocks: [],
};

function fittingPattern(
  state: SongState,
  patternId: string,
): Pattern | undefined {
  return state.drumPatterns.find(
    (pattern: Pattern) =>
      pattern.id === patternId &&
      fitsTimeSignature(pattern, state.timeSignature),
  );
}

function placeBlock(
  state: SongState,
  pattern: Pattern,
  column: SongColumn,
): void {
  const block: Block = snappedBlock(pattern, column);
  const span: BlockSpan = blockSpan(block, pattern);
  const isFitting: boolean = fitsInSong(span, {
    columnsPerBar: sixteenthsPerBar(state.timeSignature),
    barCount: state.bars,
  });
  if (!isFitting) {
    return;
  }

  state.drumTrack = withoutHits(state.drumTrack, (hit: Hit) =>
    isInSpan(span, hit),
  );
  state.drumBlocks = withBlock(state.drumBlocks, block, state.drumPatterns);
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
      const pattern: Pattern | undefined = fittingPattern(state, patternId);
      if (pattern !== undefined) {
        placeBlock(state, pattern, column);
      }
    },
    // One change to undo, however many bars it fills.
    barsFilled(state: SongState, action: PayloadAction<FilledBars>): void {
      const {patternId, first, last}: FilledBars = action.payload;
      const pattern: Pattern | undefined = fittingPattern(state, patternId);
      if (pattern === undefined) {
        return;
      }

      placeBlock(state, pattern, {bar: first, position: 0});
      if (pattern.unit === PatternUnit.Bar) {
        const {unitCount}: Pattern = pattern;
        for (
          let bar: number = first + unitCount;
          bar + unitCount - 1 <= last;
          bar += unitCount
        ) {
          placeBlock(state, pattern, {bar, position: 0});
        }
      }
    },
    blockRemoved(state: SongState, action: PayloadAction<string>): void {
      const index: number = state.drumBlocks.findIndex(
        ({id}: Block) => id === action.payload,
      );
      if (index >= 0) {
        state.drumBlocks.splice(index, 1);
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
