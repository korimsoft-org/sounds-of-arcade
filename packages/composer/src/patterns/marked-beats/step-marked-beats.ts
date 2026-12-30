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

export function stepMarkedBeats(
  {from, to}: MarkedBeats,
  {step, change}: MarkStep,
  beatCount: number,
): MarkedBeats {
  const steppedBeat: number = clamp(to + step, 0, beatCount - 1);
  return {
    from: change === MarkChange.Resize ? from : steppedBeat,
    to: steppedBeat,
  };
}
