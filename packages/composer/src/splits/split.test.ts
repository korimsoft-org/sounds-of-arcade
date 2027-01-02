import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {itemsOf, sliceStateOf} from '../store/slice-state.ts';
import type {ColumnHit} from '../track/track.ts';
import {
  type LinePiece,
  type Split,
  type SplitNote,
  SplitNoteKind,
  aFilledSplit,
  aSplit,
  isInOneBeat,
  placesOf,
  splitHitsInColumn,
  withNoteToggled,
  withNoteVelocity,
  withSplit,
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

describe('isInOneBeat', () => {
  it.each([
    {position: 4, columnCount: 4, columnsPerBeat: 4, isInside: true},
    {position: 4, columnCount: 4, columnsPerBeat: 6, isInside: false},
    {position: 0, columnCount: 4, columnsPerBeat: 6, isInside: true},
    {position: 0, columnCount: 4, columnsPerBeat: 2, isInside: false},
    {position: 7, columnCount: 1, columnsPerBeat: 4, isInside: true},
  ])(
    'is $isInside for $columnCount columns from $position in beats of $columnsPerBeat',
    ({position, columnCount, columnsPerBeat, isInside}) => {
      expect(
        isInOneBeat({...secondBeat, position, columnCount}, columnsPerBeat),
      ).toBe(isInside);
    },
  );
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
