import {describe, expect, it} from '@jest/globals';
import {patternCreated, stretchSaved} from '../song/songSlice.ts';
import {
  type PatternEditorState,
  editorClosed,
  editorSlice,
  patternOpened,
} from './editorSlice.ts';
import {type PatternLength, PatternUnit} from './pattern.ts';

const oneBar: PatternLength = {unit: PatternUnit.Bar, unitCount: 1};

describe('editorSlice', () => {
  it('opens a pattern and closes it', () => {
    const openEditor: PatternEditorState = editorSlice.reducer(
      {openPatternId: null},
      patternOpened('fill'),
    );

    expect([
      openEditor,
      editorSlice.reducer(openEditor, editorClosed()),
    ]).toStrictEqual([{openPatternId: 'fill'}, {openPatternId: null}]);
  });

  it.each([
    {origin: 'a created pattern', action: patternCreated(oneBar)},
    {
      origin: 'a pattern saved from the track',
      action: stretchSaved({length: oneBar, start: {bar: 0, position: 0}}),
    },
  ])('opens $origin', ({action}) => {
    expect(
      editorSlice.reducer({openPatternId: 'fill'}, action).openPatternId,
    ).toBe(action.payload.id);
  });
});
