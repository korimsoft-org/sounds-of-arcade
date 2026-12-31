import {describe, expect, it} from '@jest/globals';
import {aPattern} from '../fixtures/a-pattern.ts';
import {
  patternCreated,
  patternDeleted,
  stretchSaved,
} from '../song/songSlice.ts';
import {
  type PatternEditorState,
  editorClosed,
  editorSlice,
  patternOpened,
} from './editorSlice.ts';
import type {Pattern} from './pattern.ts';
import {blockDragged, patternDragged} from './placementSlice.ts';

const verse: Pattern = aPattern({id: 'verse'});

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
    {dragged: 'a pattern', action: patternDragged('fill')},
    {
      dragged: 'a block',
      action: blockDragged({blockId: 'fill-block', patternId: 'fill'}),
    },
  ])(
    'closes when $dragged is dragged, as it lies over the grid',
    ({action}) => {
      expect(
        editorSlice.reducer({openPatternId: 'verse'}, action),
      ).toStrictEqual({openPatternId: null});
    },
  );

  it.each([
    {origin: 'a created pattern', action: patternCreated(verse)},
    {
      origin: 'a pattern saved from the track',
      action: stretchSaved({pattern: verse, start: {bar: 0, position: 0}}),
    },
  ])('opens $origin', ({action}) => {
    expect(
      editorSlice.reducer({openPatternId: 'fill'}, action).openPatternId,
    ).toBe('verse');
  });

  it.each([
    {
      outcome: 'forgets the open pattern when it is deleted',
      deletedId: 'verse',
      openPatternId: null,
    },
    {
      outcome: 'keeps the open pattern when another one is deleted',
      deletedId: 'fill',
      openPatternId: 'verse',
    },
  ])('$outcome', ({deletedId, openPatternId}) => {
    expect(
      editorSlice.reducer({openPatternId: 'verse'}, patternDeleted(deletedId)),
    ).toStrictEqual({openPatternId});
  });
});
