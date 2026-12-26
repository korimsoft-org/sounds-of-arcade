import {clamp} from 'korimsoft-korimath';

export type ScrollView = {
  scrollLeft: number;
  viewWidth: number;
  barsWidth: number;
};

export type BarRange = {
  first: number;
  last: number;
};

// One bar more on each side, so the Tab key and a quick scroll find it drawn.
const spareBars: number = 1;

export function barsInView(view: ScrollView, barCount: number): BarRange {
  const lastBar: number = barCount - 1;

  // Without a layout, as in jsdom, nothing has a width.
  if (view.barsWidth === 0) {
    return {first: 0, last: lastBar};
  }

  const barWidth: number = view.barsWidth / barCount;
  const firstInView: number = Math.floor(view.scrollLeft / barWidth);
  const lastInView: number = Math.floor(
    (view.scrollLeft + view.viewWidth) / barWidth,
  );
  return {
    first: clamp(firstInView - spareBars, 0, lastBar),
    last: clamp(lastInView + spareBars, 0, lastBar),
  };
}
