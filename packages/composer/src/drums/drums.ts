import type {TrackLine} from '../track/track.ts';

const closedHiHatKey: number = 42;
const openHiHatKey: number = 46;

// The keys are the General MIDI drum map's, so an exported song plays the right drums elsewhere.
export const drums: TrackLine[] = [
  {key: 36, name: 'Kick'},
  {key: 38, name: 'Snare'},
  {key: closedHiHatKey, name: 'Closed hi-hat'},
  {key: openHiHatKey, name: 'Open hi-hat'},
  {key: 45, name: 'Low tom'},
  {key: 49, name: 'Crash'},
];

// Closing the hi-hat ends the ringing of the open one, as they are the same pair of cymbals.
export const keysCutOffBy: ReadonlyMap<number, number[]> = new Map([
  [closedHiHatKey, [openHiHatKey]],
]);
