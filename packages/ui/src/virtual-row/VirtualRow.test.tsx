import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import VirtualRow from './VirtualRow.tsx';

let rowWidth: number;
let viewWidth: number;

function aRow(itemCount: number, itemWidth: string) {
  return (
    <VirtualRow
      itemCount={itemCount}
      itemWidth={itemWidth}
      renderItem={(index: number) => <p>{`Item ${index}`}</p>}
    />
  );
}

function drawnItems(): (string | null)[] {
  return screen
    .getAllByText(/^Item/)
    .map((item: HTMLElement) => item.textContent);
}

describe('VirtualRow', () => {
  beforeEach(() => {
    jest
      .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockImplementation(() => rowWidth);
    jest
      .spyOn(Element.prototype, 'clientWidth', 'get')
      .mockImplementation(() => viewWidth);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('draws the items in view and one more on each side, and others once it is scrolled', () => {
    rowWidth = 2000;
    viewWidth = 150;
    const {container} = render(aRow(20, '100px'));
    const itemsOnOpening: (string | null)[] = drawnItems();

    fireEvent.scroll(container.firstElementChild as Element, {
      target: {scrollLeft: 1000},
    });

    expect([itemsOnOpening, drawnItems()]).toStrictEqual([
      ['Item 0', 'Item 1', 'Item 2'],
      ['Item 9', 'Item 10', 'Item 11', 'Item 12'],
    ]);
  });

  it('draws more items when the window grows', () => {
    rowWidth = 2000;
    viewWidth = 150;
    render(aRow(20, '100px'));

    viewWidth = 350;
    fireEvent(window, new Event('resize'));

    expect(drawnItems()).toStrictEqual([
      'Item 0',
      'Item 1',
      'Item 2',
      'Item 3',
      'Item 4',
    ]);
  });

  it('draws more items when they become narrower', () => {
    rowWidth = 2000;
    viewWidth = 150;
    const {rerender} = render(aRow(20, '100px'));

    rowWidth = 1000;
    rerender(aRow(20, '50px'));

    expect(drawnItems()).toStrictEqual([
      'Item 0',
      'Item 1',
      'Item 2',
      'Item 3',
      'Item 4',
    ]);
  });

  it('follows the number of items', () => {
    rowWidth = 200;
    viewWidth = 1000;
    const {rerender} = render(aRow(2, '100px'));

    rowWidth = 300;
    rerender(aRow(3, '100px'));

    expect(drawnItems()).toStrictEqual(['Item 0', 'Item 1', 'Item 2']);
  });
});
