import type {TrackLine} from '../track/track.ts';

// The keys are the General MIDI drum map's, so an exported song plays the right drums elsewhere.
export const drums: TrackLine[] = [
  {key: 36, name: 'Kick'},
  {key: 38, name: 'Snare'},
  {key: 42, name: 'Closed hi-hat'},
  {key: 46, name: 'Open hi-hat'},
  {key: 45, name: 'Low tom'},
  {key: 49, name: 'Crash'},
];
