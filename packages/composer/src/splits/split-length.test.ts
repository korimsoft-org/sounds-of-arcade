import {describe, expect, it} from '@jest/globals';
import {NoteKind} from './note-kind.ts';
import {SplitLength, disabledLengths, fittingLength} from './split-length.ts';

describe('disabledLengths', () => {
  it.each([
    {columnsPerBeat: 4, lengths: []},
    {columnsPerBeat: 2, lengths: []},
    {columnsPerBeat: 1, lengths: [SplitLength.TwoCells]},
  ])(
    'are $lengths for a triplet in a beat of $columnsPerBeat cells',
    ({columnsPerBeat, lengths}) => {
      expect(disabledLengths(NoteKind.Triplet, columnsPerBeat)).toStrictEqual(
        lengths,
      );
    },
  );

  it('are all lengths for single notes', () => {
    expect(disabledLengths(NoteKind.Single, 4)).toStrictEqual([
      SplitLength.OneCell,
      SplitLength.TwoCells,
      SplitLength.OneBeat,
    ]);
  });
});

describe('fittingLength', () => {
  it.each([
    {length: SplitLength.TwoCells, columnsPerBeat: 2, fitting: '2-cells'},
    {length: SplitLength.TwoCells, columnsPerBeat: 1, fitting: '1-beat'},
    {length: SplitLength.OneCell, columnsPerBeat: 1, fitting: '1-cell'},
  ])(
    'is $fitting for $length in a beat of $columnsPerBeat cells',
    ({length, columnsPerBeat, fitting}) => {
      expect(fittingLength(length, columnsPerBeat)).toBe(fitting);
    },
  );
});
