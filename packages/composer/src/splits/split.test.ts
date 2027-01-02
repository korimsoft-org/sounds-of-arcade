import {describe, expect, it} from '@jest/globals';
import type {SliceState} from 'korimsoft-slizz';
import {Dynamic} from '../dynamics/dynamic.ts';
import {itemsOf, sliceStateOf} from '../store/slice-state.ts';
import type {ColumnHit} from '../track/track.ts';
import {SplitLength} from './split-length.ts';
import {
  type LinePiece,
  type Split,
  type SplitNote,
  SplitNoteKind,
  aFilledSplit,
  aSplit,
  columnInNote,
  columnOfNote,
  isInBar,
  placesOf,
  soundOfNote,
  splitHitsInColumn,
  splitPieceAt,
  withNoteToggled,
  withNoteVelocity,
  withSplit,
  withSplitChanged,
} from './split.ts';

const snare: number = 38;

const secondBeat: LinePiece = {
  key: snare,
  bar: 1,
  position: 4,
  columnCount: 4,
};

const accent: SplitNote = {
  kind: SplitNoteKind.Hit,
  dynamic: Dynamic.Accent,
  velocity: 120,
};

const rest: SplitNote = {kind: SplitNoteKind.Rest};

describe('aFilledSplit', () => {
  it('fills all notes with hits of the given dynamic', () => {
    expect(aFilledSplit(secondBeat, 3, Dynamic.Accent)).toStrictEqual({
      id: '38-1-4',
      ...secondBeat,
      notes: [accent, accent, accent],
    });
  });
});

describe('placesOf', () => {
  it('gives every column of the piece', () => {
    expect(placesOf({...secondBeat, columnCount: 2})).toStrictEqual([
      {key: snare, bar: 1, position: 4},
      {key: snare, bar: 1, position: 5},
    ]);
  });
});

describe('splitPieceAt', () => {
  it.each([
    {length: SplitLength.OneCell, position: 5, piece: [5, 1]},
    {length: SplitLength.TwoCells, position: 5, piece: [5, 2]},
    {length: SplitLength.OneBeat, position: 5, piece: [5, 4]},
    {length: SplitLength.TwoCells, position: 15, piece: [14, 2]},
    {length: SplitLength.OneBeat, position: 14, piece: [12, 4]},
  ])(
    'gives the start and the columns $piece for $length at $position in a bar of 16 columns and beats of 4',
    ({length, position, piece}) => {
      expect(
        splitPieceAt({key: snare, bar: 1, position}, length, {
          columnsPerBar: 16,
          columnsPerBeat: 4,
        }),
      ).toStrictEqual({
        key: snare,
        bar: 1,
        position: piece[0],
        columnCount: piece[1],
      });
    },
  );
});

describe('columnOfNote', () => {
  it('gives the column each note starts in', () => {
    const quintuplet: Split = aFilledSplit(secondBeat, 5, Dynamic.Normal);

    expect(
      [0, 1, 2, 3, 4].map((noteIndex: number) =>
        columnOfNote(quintuplet, noteIndex),
      ),
    ).toStrictEqual([4, 4, 5, 6, 7]);
  });
});

describe('columnInNote', () => {
  it.each([
    {noteIndex: 0, shareOfNote: 0.5, column: 4},
    {noteIndex: 1, shareOfNote: 0.25, column: 4},
    {noteIndex: 1, shareOfNote: 0.75, column: 5},
    {noteIndex: 0, shareOfNote: -0.1, column: 4},
    {noteIndex: 2, shareOfNote: 1, column: 5},
  ])(
    'gives column $column at $shareOfNote of the note at index $noteIndex of a triplet on columns 4 and 5',
    ({noteIndex, shareOfNote, column}) => {
      const triplet: Split = aFilledSplit(
        {key: snare, bar: 1, position: 4, columnCount: 2},
        3,
        Dynamic.Normal,
      );

      expect(columnInNote(triplet, noteIndex, shareOfNote)).toBe(column);
    },
  );
});

describe('soundOfNote', () => {
  it('gives the hit of a note, and none for a rest', () => {
    const split: Split = aSplit(secondBeat, [accent, rest]);

    expect([soundOfNote(split, 0), soundOfNote(split, 1)]).toStrictEqual([
      {key: snare, dynamic: Dynamic.Accent, velocity: 120},
      undefined,
    ]);
  });
});

describe('isInBar', () => {
  it.each([
    {position: 8, columnCount: 4, isInside: true},
    {position: 9, columnCount: 4, isInside: false},
    {position: 12, columnCount: 1, isInside: false},
  ])(
    'is $isInside for $columnCount columns from $position in a bar of 12',
    ({position, columnCount, isInside}) => {
      expect(isInBar({...secondBeat, position, columnCount}, 12)).toBe(
        isInside,
      );
    },
  );
});

describe('withSplitChanged', () => {
  const splits: SliceState<Split> = sliceStateOf([
    aSplit(secondBeat, [accent, rest]),
  ]);

  it.each([
    {change: 'keeps a split with a hit', notes: [rest, accent], count: 1},
    {change: 'removes a split without one', notes: [rest, rest], count: 0},
  ])('$change', ({notes, count}) => {
    const changedSplit: Split = aSplit(secondBeat, notes);

    expect(
      itemsOf(withSplitChanged(splits, '38-1-4', () => changedSplit)),
    ).toStrictEqual([changedSplit].slice(0, count));
  });

  it('gives the same splits for a change that changes nothing', () => {
    expect(withSplitChanged(splits, '38-1-4', (split: Split) => split)).toBe(
      splits,
    );
  });
});

describe('splitHitsInColumn', () => {
  it.each([
    {
      split: 'a triplet over 4 columns',
      columnCount: 4,
      noteCount: 3,
      starts: [[0], [1 / 3], [2 / 3], []],
    },
    {
      split: 'a triplet in 1 column',
      columnCount: 1,
      noteCount: 3,
      starts: [[0, 1 / 3, 2 / 3]],
    },
    {
      split: 'a triplet over 6 columns',
      columnCount: 6,
      noteCount: 3,
      starts: [[0], [], [0], [], [0], []],
    },
    {
      split: 'a quintuplet over 2 columns',
      columnCount: 2,
      noteCount: 5,
      starts: [
        [0, 2 / 5, 4 / 5],
        [1 / 5, 3 / 5],
      ],
    },
  ])(
    'spreads the notes of $split evenly',
    ({columnCount, noteCount, starts}) => {
      const split: Split = aFilledSplit(
        {...secondBeat, columnCount},
        noteCount,
        Dynamic.Normal,
      );

      expect(
        starts.map((_columnStarts: number[], column: number) =>
          splitHitsInColumn(split, 4 + column).map(
            (hit: ColumnHit) => hit.startInColumn,
          ),
        ),
      ).toStrictEqual(starts);
    },
  );

  it('gives the sound of each hit, and nothing for a rest', () => {
    const split: Split = aSplit({...secondBeat, columnCount: 1}, [
      rest,
      accent,
    ]);

    expect(splitHitsInColumn(split, 4)).toStrictEqual([
      {key: snare, dynamic: 'accent', velocity: 120, startInColumn: 0.5},
    ]);
  });
});

describe('withSplit', () => {
  it('replaces the splits that share a column of its line, and keeps the others', () => {
    const splits: Split[] = [
      {...secondBeat, position: 3, columnCount: 1},
      {...secondBeat, position: 4, columnCount: 1},
      {...secondBeat, position: 6, columnCount: 2},
      {...secondBeat, position: 8, columnCount: 1},
      {...secondBeat, key: 36},
      {...secondBeat, bar: 0},
    ].map((piece: LinePiece) => aFilledSplit(piece, 3, Dynamic.Normal));

    expect(
      itemsOf(
        withSplit(
          sliceStateOf(splits),
          aFilledSplit(secondBeat, 5, Dynamic.Normal),
        ),
      ).map(({id, notes}: Split) => [id, notes.length]),
    ).toStrictEqual([
      ['38-1-3', 3],
      ['38-1-8', 3],
      ['36-1-4', 3],
      ['38-0-4', 3],
      ['38-1-4', 5],
    ]);
  });
});

describe('withNoteToggled', () => {
  it.each([
    {change: 'removes a hit of the same dynamic', before: accent, after: rest},
    {change: 'places a hit on a rest', before: rest, after: accent},
    {
      change: 'changes a hit of another dynamic',
      before: {
        kind: SplitNoteKind.Hit,
        dynamic: Dynamic.Ghost,
        velocity: 40,
      },
      after: accent,
    },
  ])('$change, and keeps the other notes', ({before, after}) => {
    expect(
      withNoteToggled(
        aSplit(secondBeat, [accent, before, rest]),
        1,
        Dynamic.Accent,
      ).notes,
    ).toStrictEqual([accent, after, rest]);
  });
});

describe('withNoteVelocity', () => {
  it.each([
    {velocity: 101, storedVelocity: 101},
    {velocity: 130, storedVelocity: 127},
    {velocity: 0, storedVelocity: 1},
  ])(
    'stores the velocity $velocity of one note as $storedVelocity',
    ({velocity, storedVelocity}) => {
      expect(
        withNoteVelocity(aSplit(secondBeat, [accent, accent]), 1, velocity)
          .notes,
      ).toStrictEqual([accent, {...accent, velocity: storedVelocity}]);
    },
  );

  it.each([
    {note: 'a rest', noteIndex: 0, velocity: 50},
    {note: 'a hit that has it already', noteIndex: 1, velocity: 120},
  ])('gives the same split for $note', ({noteIndex, velocity}) => {
    const split: Split = aSplit(secondBeat, [rest, accent]);

    expect(withNoteVelocity(split, noteIndex, velocity)).toBe(split);
  });
});
