import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {type RefObject, createRef} from 'react';
import VirtualRow from './VirtualRow.tsx';

let rowWidth: number;
let viewWidth: number;
let scroller: RefObject<HTMLDivElement | null>;

function aRow(itemCount: number, itemWidth: string, zoom?: number) {
  return (
    <VirtualRow
      itemCount={itemCount}
      itemWidth={itemWidth}
      zoom={zoom}
      renderItem={(index: number) => <p>{`Item ${index}`}</p>}
      scroller={scroller}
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
    scroller = createRef<HTMLDivElement>();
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

  it('draws its overlay among the items and gives the page its scrolling element', () => {
    rowWidth = 2000;
    viewWidth = 150;
    const {container} = render(
      <VirtualRow
        itemCount={20}
        itemWidth="100px"
        renderItem={(index: number) => index}
        overlay={<p>Playhead</p>}
        scroller={scroller}
      />,
    );

    expect([
      screen.getByText('Playhead').parentElement?.className,
      scroller.current === container.firstElementChild,
    ]).toStrictEqual(['virtual-row-items', true]);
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

  it('keeps the item at the left edge there when it is zoomed in, and draws the items around it', () => {
    rowWidth = 2000;
    viewWidth = 150;
    const {container, rerender} = render(aRow(20, 'var(--width)', 1));
    fireEvent.scroll(container.firstElementChild as Element, {
      target: {scrollLeft: 1000},
    });

    rowWidth = 4000;
    rerender(aRow(20, 'var(--width)', 2));

    expect([scroller.current?.scrollLeft, drawnItems()]).toStrictEqual([
      2000,
      ['Item 9', 'Item 10', 'Item 11'],
    ]);
  });

  it('keeps its place when zoomed out, though the browser first scrolls the narrower row back', () => {
    rowWidth = 8000;
    viewWidth = 150;
    const {container, rerender} = render(aRow(20, 'var(--width)', 4));
    const scrollElement: Element = container.firstElementChild as Element;
    fireEvent.scroll(scrollElement, {target: {scrollLeft: 4000}});

    rowWidth = 2000;
    scrollElement.scrollLeft = 1850;
    rerender(aRow(20, 'var(--width)', 1));

    expect(scrollElement.scrollLeft).toBe(1000);
  });
});
