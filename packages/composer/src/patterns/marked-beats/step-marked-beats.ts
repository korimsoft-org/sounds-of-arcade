import {clamp} from 'korimsoft-korimath';
import type {MarkedBeats} from '../placementSlice.ts';

export const BeatStep = {
  Back: -1,
  Forward: 1,
} as const;

export type BeatStep = (typeof BeatStep)[keyof typeof BeatStep];

export const MarkChange = {
  Move: 'move',
  Resize: 'resize',
} as const;

export type MarkChange = (typeof MarkChange)[keyof typeof MarkChange];

export type MarkStep = {
  step: BeatStep;
  change: MarkChange;
};

export type SongBeats = {
  barCount: number;
  beatsPerBar: number;
};

export function stepMarkedBeats(
  {bar, from, to}: MarkedBeats,
  {step, change}: MarkStep,
  {barCount, beatsPerBar}: SongBeats,
): MarkedBeats {
  if (change === MarkChange.Resize) {
    return {bar, from, to: clamp(to + step, 0, beatsPerBar - 1)};
  }

  const beatOfSong: number = clamp(
    bar * beatsPerBar + to + step,
    0,
    barCount * beatsPerBar - 1,
  );
  const beat: number = beatOfSong % beatsPerBar;
  return {bar: Math.floor(beatOfSong / beatsPerBar), from: beat, to: beat};
}
