import {NoteKind} from './note-kind.ts';

export const SplitLength = {
  OneCell: '1-cell',
  TwoCells: '2-cells',
  OneBeat: '1-beat',
} as const;

export type SplitLength = (typeof SplitLength)[keyof typeof SplitLength];

export const splitLengths: SplitLength[] = Object.values(SplitLength);

export const splitLengthNames: Record<SplitLength, string> = {
  [SplitLength.OneCell]: '1 cell',
  [SplitLength.TwoCells]: '2 cells',
  [SplitLength.OneBeat]: '1 beat',
};

function isLongerThanBeat(
  length: SplitLength,
  columnsPerBeat: number,
): boolean {
  return length === SplitLength.TwoCells && columnsPerBeat < 2;
}

export function disabledLengths(
  noteKind: NoteKind,
  columnsPerBeat: number,
): SplitLength[] {
  return splitLengths.filter(
    (length: SplitLength) =>
      noteKind === NoteKind.Single || isLongerThanBeat(length, columnsPerBeat),
  );
}

export function fittingLength(
  length: SplitLength,
  columnsPerBeat: number,
): SplitLength {
  return isLongerThanBeat(length, columnsPerBeat)
    ? SplitLength.OneBeat
    : length;
}
