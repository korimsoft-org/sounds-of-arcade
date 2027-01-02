export const NoteKind = {
  Single: 'single',
  Triplet: 'triplet',
  Quintuplet: 'quintuplet',
} as const;

export type NoteKind = (typeof NoteKind)[keyof typeof NoteKind];

export const noteCounts: Record<NoteKind, number> = {
  [NoteKind.Single]: 1,
  [NoteKind.Triplet]: 3,
  [NoteKind.Quintuplet]: 5,
};

export const noteKindNames: Record<NoteKind, string> = {
  [NoteKind.Single]: 'Single',
  [NoteKind.Triplet]: 'Triplet',
  [NoteKind.Quintuplet]: 'Quintuplet',
};
