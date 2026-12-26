export const BeatUnit = {
  Half: 2,
  Quarter: 4,
  Eighth: 8,
  Sixteenth: 16,
} as const;

export type BeatUnit = (typeof BeatUnit)[keyof typeof BeatUnit];

export type TimeSignature = {
  numerator: number;
  denominator: BeatUnit;
};
