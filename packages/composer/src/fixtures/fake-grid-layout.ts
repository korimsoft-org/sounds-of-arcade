import {jest} from '@jest/globals';

export type GridLayout = {
  left: number;
  top: number;
  viewWidth: number;
  rowWidth: number;
  height: number;
};

// Undo it with jest.restoreAllMocks(), or it stays for the next tests.
export function fakeGridLayout(layout: GridLayout): void {
  const {left, top, viewWidth, rowWidth, height}: GridLayout = layout;
  jest
    .spyOn(Element.prototype, 'getBoundingClientRect')
    .mockImplementation(function (this: Element): DOMRect {
      if (this.matches('.track-grid .virtual-row')) {
        return new DOMRect(left, top, viewWidth, height);
      }
      if (this.matches('.track-grid .virtual-row-items')) {
        const scrollLeft: number = this.parentElement?.scrollLeft ?? 0;
        return new DOMRect(left - scrollLeft, top, rowWidth, height);
      }
      return new DOMRect();
    });
}
