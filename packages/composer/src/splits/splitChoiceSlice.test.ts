import {describe, expect, it} from '@jest/globals';
import {NoteKind} from './note-kind.ts';
import {SplitLength} from './split-length.ts';
import {
  type SplitChoice,
  noteKindPicked,
  splitChoiceSlice,
  splitLengthPicked,
} from './splitChoiceSlice.ts';

const tripletOverBeat: SplitChoice = {
  noteKind: NoteKind.Triplet,
  length: SplitLength.OneBeat,
};

describe('splitChoiceSlice', () => {
  it('picks the notes and keeps the length', () => {
    expect(
      splitChoiceSlice.reducer(
        tripletOverBeat,
        noteKindPicked(NoteKind.Quintuplet),
      ),
    ).toStrictEqual({
      noteKind: NoteKind.Quintuplet,
      length: SplitLength.OneBeat,
    });
  });

  it('picks the length and keeps the notes', () => {
    expect(
      splitChoiceSlice.reducer(
        tripletOverBeat,
        splitLengthPicked(SplitLength.OneCell),
      ),
    ).toStrictEqual({
      noteKind: NoteKind.Triplet,
      length: SplitLength.OneCell,
    });
  });
});
