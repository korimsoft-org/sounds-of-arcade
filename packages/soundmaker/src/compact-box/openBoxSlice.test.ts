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

  it('keeps only the box opened last open', () => {
    const oscillatorOpen: OpenBox = openBoxSlice.reducer(
      {openBox: null},
      boxOpened(BoxName.Oscillator),
    );

    expect(
      openBoxSlice.reducer(oscillatorOpen, boxOpened(BoxName.Envelope)),
    ).toStrictEqual({openBox: BoxName.Envelope});
  });

  it('closes the open box', () => {
    expect(
      openBoxSlice.reducer({openBox: BoxName.Pitch}, boxClosed()),
    ).toStrictEqual({openBox: null});
  });
});
