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

// In every signature not grouped in threes the tempo counts quarter notes, also in 7/8, whose beat is an eighth.
export function sixteenthsPerTempoBeat(timeSignature: TimeSignature): number {
  return isGroupedInThrees(timeSignature)
    ? sixteenthsPerBeat(timeSignature)
    : sixteenthsPerWhole / BeatUnit.Quarter;
}

export function sixteenthsPerBar(timeSignature: TimeSignature): number {
  return timeSignature.numerator * sixteenthsPerUnit(timeSignature);
}

export function sixteenthsPerBeat(timeSignature: TimeSignature): number {
  const unitsPerBeat: number = isGroupedInThrees(timeSignature) ? 3 : 1;
  return unitsPerBeat * sixteenthsPerUnit(timeSignature);
}

export function beatsPerBar(timeSignature: TimeSignature): number {
  return sixteenthsPerBar(timeSignature) / sixteenthsPerBeat(timeSignature);
}
