import {describe, expect, it} from '@jest/globals';
import {type AppState, createAppStore} from '../store/store.ts';
import {NoteKind} from './note-kind.ts';
import {selectPickedNoteKind, selectPickedSplitLength} from './selectors.ts';
import {SplitLength} from './split-length.ts';

const state: AppState = createAppStore({
  splitChoice: {noteKind: NoteKind.Triplet, length: SplitLength.TwoCells},
}).getState();

describe('selectPickedNoteKind', () => {
  it('gives the picked notes', () => {
    expect(selectPickedNoteKind(state)).toBe(NoteKind.Triplet);
  });
});

describe('selectPickedSplitLength', () => {
  it('gives the picked length where the beat has room for it', () => {
    expect(selectPickedSplitLength(state, 4)).toBe(SplitLength.TwoCells);
  });

  it('gives the whole beat where the picked length is longer than the beat', () => {
    expect(selectPickedSplitLength(state, 1)).toBe(SplitLength.OneBeat);
  });
});
