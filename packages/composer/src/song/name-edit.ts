import type {UnknownAction} from '@reduxjs/toolkit';
import {hitIdAt} from '../track/track.ts';
import {barCountSet, numeratorSet, tempoSet, velocitySet} from './songSlice.ts';

// Typing "16" sets 1 and then 16, and a drag sets a velocity at every pixel: each is one edit to undo.
export function nameSongEdit(action: UnknownAction): string | null {
  if (velocitySet.match(action)) {
    return `${action.type} ${hitIdAt(action.payload.place)}`;
  }
  if (
    numeratorSet.match(action) ||
    tempoSet.match(action) ||
    barCountSet.match(action)
  ) {
    return action.type;
  }
  return null;
}
