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

const sixteenthsPerWhole: number = 16;

function sixteenthsPerUnit(timeSignature: TimeSignature): number {
  return sixteenthsPerWhole / timeSignature.denominator;
}

function isGroupedInThrees(timeSignature: TimeSignature): boolean {
  return (
    timeSignature.denominator >= BeatUnit.Eighth &&
    timeSignature.numerator >= 6 &&
    timeSignature.numerator % 3 === 0
  );
}

export function sixteenthsPerBar(timeSignature: TimeSignature): number {
  return timeSignature.numerator * sixteenthsPerUnit(timeSignature);
}

export function sixteenthsPerBeat(timeSignature: TimeSignature): number {
  const unitsPerBeat: number = isGroupedInThrees(timeSignature) ? 3 : 1;
  return unitsPerBeat * sixteenthsPerUnit(timeSignature);
}
