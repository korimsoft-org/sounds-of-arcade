import {describe, expect, it} from '@jest/globals';
import {aPoint} from 'korimsoft-korimath';
import type {SongSize} from '../../patterns/block.ts';
import {
  type GridView,
  ScrollDirection,
  columnAt,
  edgeScrollDirection,
  edgeWidthInPixels,
} from './grid-view.ts';

const size: SongSize = {columnsPerBar: 16, barCount: 10};
const scrolledView: GridView = {
  scroller: {left: 100, right: 500, top: 200, bottom: 280},
  row: {left: -60, right: 1540, top: 200, bottom: 270},
};

const shortSong: SongSize = {columnsPerBar: 16, barCount: 1};
const shortSongView: GridView = {
  scroller: {left: 100, right: 500, top: 200, bottom: 280},
  row: {left: 100, right: 260, top: 200, bottom: 270},
};

describe('columnAt', () => {
  it.each([
    {
      place: 'at the left edge of the view',
      x: 100,
      column: {bar: 1, position: 0},
    },
    {
      place: 'at the end of a bar',
      x: 259.9,
      column: {bar: 1, position: 15},
    },
    {
      place: 'at the start of the next bar',
      x: 260,
      column: {bar: 2, position: 0},
    },
  ])('gives the column $place', ({x, column}) => {
    expect(columnAt(aPoint(x, 200), scrolledView, size)).toStrictEqual(column);
  });

  it.each([
    {place: 'left of the view', x: 99, y: 210},
    {place: 'right of the view', x: 500, y: 210},
    {place: 'above the grid', x: 300, y: 199},
    {place: 'on the scrollbar below the grid', x: 300, y: 270},
  ])('gives none $place', ({x, y}) => {
    expect(columnAt(aPoint(x, y), scrolledView, size)).toBeNull();
  });

  it('gives none behind the end of a song narrower than the view', () => {
    expect(columnAt(aPoint(260, 210), shortSongView, shortSong)).toBeNull();
  });
});

describe('edgeScrollDirection', () => {
  it.each([
    {
      place: 'just inside the left edge',
      x: 100 + edgeWidthInPixels - 1,
      y: 210,
      direction: ScrollDirection.Left,
    },
    {
      place: 'just outside the left edge',
      x: 100 - edgeWidthInPixels + 1,
      y: 210,
      direction: ScrollDirection.Left,
    },
    {
      place: 'just inside the right edge',
      x: 500 - edgeWidthInPixels + 1,
      y: 210,
      direction: ScrollDirection.Right,
    },
    {
      place: 'in the middle',
      x: 300,
      y: 210,
      direction: ScrollDirection.None,
    },
    {
      place: 'far outside the right edge',
      x: 500 + edgeWidthInPixels,
      y: 210,
      direction: ScrollDirection.None,
    },
    {
      place: 'above the grid',
      x: 101,
      y: 199,
      direction: ScrollDirection.None,
    },
  ])('is $direction $place', ({x, y, direction}) => {
    expect(edgeScrollDirection(aPoint(x, y), scrolledView)).toBe(direction);
  });
});
