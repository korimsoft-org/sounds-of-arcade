import {clamp} from 'korimsoft-korimath';
import type {SliceState} from 'korimsoft-slizz';
import {
  type Dynamic,
  dynamicVelocities,
  velocityLimits,
} from '../dynamics/dynamic.ts';
import {itemsOf, sliceStateOf} from '../store/slice-state.ts';
import {
  type ColumnHit,
  type HitSound,
  type Place,
  hitIdAt,
  soundAfterToggle,
} from '../track/track.ts';

export const SplitNoteKind = {
  Hit: 'hit',
  Rest: 'rest',
} as const;

export type SplitNoteKind = (typeof SplitNoteKind)[keyof typeof SplitNoteKind];

export type SplitNote =
  | {
      kind: typeof SplitNoteKind.Hit;
      dynamic: Dynamic;
      velocity: number;
    }
  | {kind: typeof SplitNoteKind.Rest};

export type LinePiece = Place & {
  columnCount: number;
};

export type Split = LinePiece & {
  id: string;
  notes: SplitNote[];
};

export function aSplit(
  {key, bar, position, columnCount}: LinePiece,
  notes: SplitNote[],
): Split {
  return {
    id: hitIdAt({key, bar, position}),
    key,
    bar,
    position,
    columnCount,
    notes,
  };
}

function aNote(sound: HitSound | undefined): SplitNote {
  return sound === undefined
    ? {kind: SplitNoteKind.Rest}
    : {
        kind: SplitNoteKind.Hit,
        dynamic: sound.dynamic,
        velocity: sound.velocity,
      };
}

export function aFilledSplit(
  piece: LinePiece,
  noteCount: number,
  dynamic: Dynamic,
): Split {
  return aSplit(
    piece,
    Array.from({length: noteCount}, () =>
      aNote({key: piece.key, dynamic, velocity: dynamicVelocities[dynamic]}),
    ),
  );
}

export function placesOf({
  key,
  bar,
  position,
  columnCount,
}: LinePiece): Place[] {
  return Array.from(
    {length: columnCount},
    (_empty: unknown, column: number) => ({
      key,
      bar,
      position: position + column,
    }),
  );
}

export function isInOneBeat(
  {position, columnCount}: LinePiece,
  columnsPerBeat: number,
): boolean {
  return (position % columnsPerBeat) + columnCount <= columnsPerBeat;
}

function soundOfNote(
  {key, notes}: Split,
  noteIndex: number,
): HitSound | undefined {
  const note: SplitNote | undefined = notes[noteIndex];
  return note?.kind === SplitNoteKind.Hit
    ? {key, dynamic: note.dynamic, velocity: note.velocity}
    : undefined;
}

export function splitHitsInColumn(split: Split, position: number): ColumnHit[] {
  const {columnCount, notes}: Split = split;
  return notes.flatMap((_note: SplitNote, noteIndex: number): ColumnHit[] => {
    const sound: HitSound | undefined = soundOfNote(split, noteIndex);
    // Divided last: a note that starts with a column must not land just before it by a rounding error.
    const column: number = Math.floor((noteIndex * columnCount) / notes.length);
    const startInColumn: number =
      ((noteIndex * columnCount) % notes.length) / notes.length;
    return sound !== undefined && split.position + column === position
      ? [{...sound, startInColumn}]
      : [];
  });
}

function doPiecesOverlap(first: LinePiece, second: LinePiece): boolean {
  return (
    first.key === second.key &&
    first.bar === second.bar &&
    first.position < second.position + second.columnCount &&
    second.position < first.position + first.columnCount
  );
}

export function withSplit(
  splits: SliceState<Split>,
  addedSplit: Split,
): SliceState<Split> {
  return sliceStateOf([
    ...itemsOf(splits).filter(
      (split: Split) => !doPiecesOverlap(split, addedSplit),
    ),
    addedSplit,
  ]);
}

function withNote(
  split: Split,
  changedIndex: number,
  changedNote: SplitNote,
): Split {
  return {
    ...split,
    notes: split.notes.map((note: SplitNote, noteIndex: number) =>
      noteIndex === changedIndex ? changedNote : note,
    ),
  };
}

export function withNoteToggled(
  split: Split,
  noteIndex: number,
  dynamic: Dynamic,
): Split {
  return withNote(
    split,
    noteIndex,
    aNote(soundAfterToggle(soundOfNote(split, noteIndex), split.key, dynamic)),
  );
}

export function withNoteVelocity(
  split: Split,
  noteIndex: number,
  velocity: number,
): Split {
  const sound: HitSound | undefined = soundOfNote(split, noteIndex);
  const limitedVelocity: number = clamp(velocity, velocityLimits);

  if (sound === undefined || sound.velocity === limitedVelocity) {
    return split;
  }

  return withNote(
    split,
    noteIndex,
    aNote({...sound, velocity: limitedVelocity}),
  );
}
