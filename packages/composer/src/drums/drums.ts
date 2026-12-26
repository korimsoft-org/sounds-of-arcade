import type {TrackLine} from '../track/track.ts';

// The General MIDI drum map's keys, so an exported song plays the right drums elsewhere.
export const DrumKey = {
  Kick: 36,
  Snare: 38,
  ClosedHiHat: 42,
  OpenHiHat: 46,
  LowTom: 45,
  Crash: 49,
} as const;

export type DrumKey = (typeof DrumKey)[keyof typeof DrumKey];

export const drums: TrackLine[] = [
  {key: DrumKey.Kick, name: 'Kick'},
  {key: DrumKey.Snare, name: 'Snare'},
  {key: DrumKey.ClosedHiHat, name: 'Closed hi-hat'},
  {key: DrumKey.OpenHiHat, name: 'Open hi-hat'},
  {key: DrumKey.LowTom, name: 'Low tom'},
  {key: DrumKey.Crash, name: 'Crash'},
];

// Closing the hi-hat ends the ringing of the open one, as they are the same pair of cymbals.
export const keysCutOffBy: ReadonlyMap<number, number[]> = new Map([
  [DrumKey.ClosedHiHat, [DrumKey.OpenHiHat]],
]);
