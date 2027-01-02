import {describe, expect, it, jest} from '@jest/globals';
import {scrollBeatIntoView} from './scroll-beat-into-view.ts';

const viewWidth: number = 700;
const beatWidth: number = 400;
const beatsPerBar: number = 4;

function scrollAfterShowing(beatInBar: number, scrollLeft: number): number {
  const scroller: HTMLElement = document.createElement('div');
  const lane: HTMLElement = document.createElement('button');
  scroller.className = 'virtual-row';
  scroller.append(lane);
  scroller.scrollLeft = scrollLeft;
  jest
    .spyOn(scroller, 'getBoundingClientRect')
    .mockReturnValue(new DOMRect(100, 0, viewWidth, 10));
  jest
    .spyOn(lane, 'getBoundingClientRect')
    .mockReturnValue(
      new DOMRect(100 - scrollLeft, 0, beatsPerBar * beatWidth, 10),
    );

  scrollBeatIntoView(lane, {beatInBar, beatsPerBar});

  return scroller.scrollLeft;
}

describe('scrollBeatIntoView', () => {
  it.each([
    {beatInBar: 3, scrollLeft: 0, shownAt: 900, place: 'right of the view'},
    {beatInBar: 0, scrollLeft: 900, shownAt: 0, place: 'left of the view'},
    {beatInBar: 1, scrollLeft: 300, shownAt: 300, place: 'in view'},
  ])(
    'scrolls from $scrollLeft to $shownAt for a beat $place',
    ({beatInBar, scrollLeft, shownAt}) => {
      expect(scrollAfterShowing(beatInBar, scrollLeft)).toBe(shownAt);
    },
  );
});
