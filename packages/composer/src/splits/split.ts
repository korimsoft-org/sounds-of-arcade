import {clamp} from 'korimsoft-korimath';
import type {SliceState} from 'korimsoft-slizz';
import {byId} from 'korimsoft-tyfun';
import {
  type Dynamic,
  dynamicVelocities,
  velocityLimits,
} from '../dynamics/dynamic.ts';
import type {BeatSize} from '../patterns/block.ts';
import {itemsOf, sliceStateOf, withoutItems} from '../store/slice-state.ts';
import {
  type ColumnHit,
  type HitSound,
  type Place,
  hitIdAt,
  soundAfterToggle,
} from '../track/track.ts';
import {SplitLength} from './split-length.ts';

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

export function aSplit(piece: LinePiece, notes: SplitNote[]): Split {
  return {...piece, id: hitIdAt(piece), notes};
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

function columnCountOfLength(
  length: SplitLength,
  columnsPerBeat: number,
): number {
  switch (length) {
    case SplitLength.OneCell:
      return 1;
    case SplitLength.TwoCells:
      return 2;
    case SplitLength.OneBeat:
      return columnsPerBeat;
  }
}

export function splitPieceAt(
  {key, bar, position}: Place,
  length: SplitLength,
  {columnsPerBar, columnsPerBeat}: BeatSize,
): LinePiece {
  const columnCount: number = columnCountOfLength(length, columnsPerBeat);
  return {
    key,
    bar,
    position: Math.min(position, columnsPerBar - columnCount),
    columnCount,
  };
}

export function isInBar(
  {position, columnCount}: LinePiece,
  columnsPerBar: number,
): boolean {
  return position + columnCount <= columnsPerBar;
}

function hasHit({notes}: Split): boolean {
  return notes.some(({kind}: SplitNote) => kind === SplitNoteKind.Hit);
}

export function soundOfNote(
  {key, notes}: Split,
  noteIndex: number,
): HitSound | undefined {
  const note: SplitNote | undefined = notes[noteIndex];
  return note?.kind === SplitNoteKind.Hit
    ? {key, dynamic: note.dynamic, velocity: note.velocity}
    : undefined;
}

export function columnOfNote(
  {position, columnCount, notes}: Split,
  noteIndex: number,
): number {
  // Divided last: a note that starts with a column must not land just before it by a rounding error.
  return position + Math.floor((noteIndex * columnCount) / notes.length);
}

export function columnInNote(
  {position, columnCount, notes}: Split,
  noteIndex: number,
  shareOfNote: number,
): number {
  const columnInSplit: number = Math.floor(
    ((noteIndex + shareOfNote) * columnCount) / notes.length,
  );
  return position + clamp(columnInSplit, 0, columnCount - 1);
}

export function splitHitsInColumn(split: Split, position: number): ColumnHit[] {
  const {columnCount, notes}: Split = split;
  return notes.flatMap((_note: SplitNote, noteIndex: number): ColumnHit[] => {
    const sound: HitSound | undefined = soundOfNote(split, noteIndex);
    const startInColumn: number =
      ((noteIndex * columnCount) % notes.length) / notes.length;
    return sound !== undefined && columnOfNote(split, noteIndex) === position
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

export function withSplitChanged(
  splits: SliceState<Split>,
  splitId: string,
  change: (split: Split) => Split,
): SliceState<Split> {
  const split: Split | undefined = splits.byId[splitId];
  const changedSplit: Split | undefined = split && change(split);
  if (changedSplit === undefined || changedSplit === split) {
    return splits;
  }

  return hasHit(changedSplit)
    ? {...splits, byId: {...splits.byId, [splitId]: changedSplit}}
    : withoutItems(splits, byId(splitId));
}
