import {describe, expect, it} from '@jest/globals';
import {type ItemRange, type ScrollView, itemsInView} from './items-in-view.ts';

type ViewCase = {
  name: string;
  view: ScrollView;
  range: ItemRange;
};

const itemCount: number = 10;

describe('itemsInView', () => {
  it.each<ViewCase>([
    {
      name: 'at the start, the items in view and one more',
      view: {scrollLeft: 0, viewWidth: 250, rowWidth: 1000},
      range: {first: 0, last: 3},
    },
    {
      name: 'in the middle, one more on each side',
      view: {scrollLeft: 450, viewWidth: 100, rowWidth: 1000},
      range: {first: 3, last: 6},
    },
    {
      name: 'at the end, up to the last item',
      view: {scrollLeft: 750, viewWidth: 250, rowWidth: 1000},
      range: {first: 6, last: 9},
    },
    {
      name: 'without a layout, every item',
      view: {scrollLeft: 0, viewWidth: 0, rowWidth: 0},
      range: {first: 0, last: 9},
    },
  ])('gives $name', ({view, range}: ViewCase) => {
    expect(itemsInView(view, itemCount)).toStrictEqual(range);
  });
});
