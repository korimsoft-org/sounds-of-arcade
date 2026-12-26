import {DrumKey} from '../drums/drums.ts';
import {Dynamic, dynamicVelocities} from '../dynamics/dynamic.ts';
import {BeatUnit, type TimeSignature} from '../song/time-signature.ts';
import {
  type Pattern,
  type PatternHit,
  PatternTint,
  PatternUnit,
} from './pattern.ts';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

function hits(
  key: DrumKey,
  dynamic: Dynamic,
  ...columns: number[]
): PatternHit[] {
  return columns.map((column: number) => ({
    key,
    column,
    dynamic,
    velocity: dynamicVelocities[dynamic],
  }));
}

export const starterPatterns: Pattern[] = [
  {
    id: 'basic-beat',
    name: 'Basic beat',
    tint: PatternTint.Cyan,
    unit: PatternUnit.Bar,
    unitCount: 1,
    timeSignature: fourFour,
    hits: [
      ...hits(DrumKey.Kick, Dynamic.Accent, 0, 8),
      ...hits(DrumKey.Snare, Dynamic.Accent, 4, 12),
      ...hits(DrumKey.ClosedHiHat, Dynamic.Normal, 0, 4, 8, 12),
      ...hits(DrumKey.ClosedHiHat, Dynamic.Ghost, 2, 6, 10, 14),
    ],
  },
  {
    id: 'eighth-hi-hats',
    name: 'Eighth hi-hats',
    tint: PatternTint.Violet,
    unit: PatternUnit.Bar,
    unitCount: 1,
    timeSignature: fourFour,
    hits: [
      ...hits(DrumKey.ClosedHiHat, Dynamic.Accent, 0, 4, 8, 12),
      ...hits(DrumKey.ClosedHiHat, Dynamic.Ghost, 2, 6, 10, 14),
    ],
  },
  {
    id: 'snare-fill',
    name: 'Snare fill',
    tint: PatternTint.Sun,
    unit: PatternUnit.Beat,
    unitCount: 1,
    timeSignature: fourFour,
    hits: [
      ...hits(DrumKey.Snare, Dynamic.Ghost, 0),
      ...hits(DrumKey.Snare, Dynamic.Normal, 1, 2),
      ...hits(DrumKey.Snare, Dynamic.Accent, 3),
    ],
  },
  {
    id: 'tom-fill',
    name: 'Tom fill',
    tint: PatternTint.Pink,
    unit: PatternUnit.Beat,
    unitCount: 2,
    timeSignature: fourFour,
    hits: [
      ...hits(DrumKey.Kick, Dynamic.Normal, 0, 4),
      ...hits(DrumKey.LowTom, Dynamic.Normal, 0, 2, 4, 5),
      ...hits(DrumKey.LowTom, Dynamic.Accent, 6, 7),
    ],
  },
];
