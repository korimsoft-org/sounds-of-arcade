import {describe, expect, it} from '@jest/globals';
import {type BarRange, type ScrollView, barsInView} from './bars-in-view.ts';

type ViewCase = {
  name: string;
  view: ScrollView;
  range: BarRange;
};

const barCount: number = 10;

describe('barsInView', () => {
  it.each<ViewCase>([
    {
      name: 'at the start, the bars in view and one more',
      view: {scrollLeft: 0, viewWidth: 250, barsWidth: 1000},
      range: {first: 0, last: 3},
    },
    {
      name: 'in the middle, one more on each side',
      view: {scrollLeft: 450, viewWidth: 100, barsWidth: 1000},
      range: {first: 3, last: 6},
    },
    {
      name: 'at the end, up to the last bar',
      view: {scrollLeft: 750, viewWidth: 250, barsWidth: 1000},
      range: {first: 6, last: 9},
    },
    {
      name: 'without a layout, every bar',
      view: {scrollLeft: 0, viewWidth: 0, barsWidth: 0},
      range: {first: 0, last: 9},
    },
  ])('gives $name', ({view, range}: ViewCase) => {
    expect(barsInView(view, barCount)).toStrictEqual(range);
  });
});
