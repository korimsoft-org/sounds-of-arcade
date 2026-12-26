import {clamp} from 'korimsoft-korimath';

export type ScrollView = {
  scrollLeft: number;
  viewWidth: number;
  rowWidth: number;
};

export type ItemRange = {
  first: number;
  last: number;
};

// One item more on each side, so the Tab key and a quick scroll find it drawn.
const spareItems: number = 1;

export function itemsInView(view: ScrollView, itemCount: number): ItemRange {
  const lastItem: number = itemCount - 1;

  // Without a layout, as in jsdom, nothing has a width.
  if (view.rowWidth === 0) {
    return {first: 0, last: lastItem};
  }

  const itemWidth: number = view.rowWidth / itemCount;
  const firstInView: number = Math.floor(view.scrollLeft / itemWidth);
  const lastInView: number = Math.floor(
    (view.scrollLeft + view.viewWidth) / itemWidth,
  );
  return {
    first: clamp(firstInView - spareItems, 0, lastItem),
    last: clamp(lastInView + spareItems, 0, lastItem),
  };
}
