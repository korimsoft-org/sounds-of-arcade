import type {UnknownAction} from '@reduxjs/toolkit';
import {hitIdAt} from '../track/track.ts';
import {
  barCountSet,
  numeratorSet,
  patternLengthSet,
  patternVelocitySet,
  splitNoteVelocitySet,
  tempoSet,
  velocitySet,
} from './songSlice.ts';

// Typing "16" sets 1 and then 16, and a drag sets a velocity at every pixel: each is one edit to undo.
export function nameSongEdit(action: UnknownAction): string | null {
  if (velocitySet.match(action)) {
    return `${action.type} ${hitIdAt(action.payload.place)}`;
  }
  if (splitNoteVelocitySet.match(action)) {
    const {splitId, noteIndex}: typeof action.payload = action.payload;
    return `${action.type} ${splitId} ${noteIndex}`;
  }
  if (patternVelocitySet.match(action)) {
    const {patternId, place}: typeof action.payload = action.payload;
    return `${action.type} ${patternId} ${place.key}-${place.column}`;
  }
  if (patternLengthSet.match(action)) {
    return `${action.type} ${action.payload.patternId}`;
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
