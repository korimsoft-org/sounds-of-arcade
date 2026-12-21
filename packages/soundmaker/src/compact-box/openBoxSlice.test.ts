import {describe, expect, it} from '@jest/globals';
import {
  BoxName,
  type OpenBox,
  boxClosed,
  boxOpened,
  openBoxSlice,
} from './openBoxSlice.ts';

describe('openBoxSlice', () => {
  it('opens with no box open', () => {
    expect(openBoxSlice.reducer(undefined, {type: 'init'})).toStrictEqual({
      openBox: null,
    });
  });

  it('keeps only the box opened last open, naming its row', () => {
    const oscillatorOpen: OpenBox = openBoxSlice.reducer(
      {openBox: null},
      boxOpened({rowId: 'first', box: BoxName.Oscillator}),
    );

    expect(
      openBoxSlice.reducer(
        oscillatorOpen,
        boxOpened({rowId: 'second', box: BoxName.Envelope}),
      ),
    ).toStrictEqual({openBox: {rowId: 'second', box: BoxName.Envelope}});
  });

  it('closes the open box', () => {
    expect(
      openBoxSlice.reducer(
        {openBox: {rowId: 'first', box: BoxName.Pitch}},
        boxClosed(),
      ),
    ).toStrictEqual({openBox: null});
  });
});
