import {beforeEach, describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {fakePointerCapture} from '../../fixtures/fake-pointer-capture.ts';
import {type DragHandlers, useDrag} from './use-drag.ts';

const immovableX: number = 500;

let calls: string[];

// A press at 500 cannot become a drag, and 10 pixels make one.
function DragButton() {
  const dragHandlers: DragHandlers = useDrag<number>({
    dragStart: event => (event.clientX === immovableX ? null : event.clientX),
    isDragged: (event, startX: number) =>
      Math.abs(event.clientX - startX) >= 10,
    onDrag: (event, startX: number) => {
      calls.push(`drag from ${startX} to ${event.clientX}`);
    },
    onDragEnd: () => {
      calls.push('end');
    },
    onClick: () => {
      calls.push('click');
    },
  });

  return <button type="button" {...dragHandlers} />;
}

function button(): HTMLElement {
  return screen.getByRole('button');
}

function press(clientX: number, mouseButton: number): void {
  fireEvent.pointerDown(button(), {button: mouseButton, clientX});
}

function moveTo(clientX: number): void {
  fireEvent.pointerMove(button(), {clientX});
}

function release(): void {
  fireEvent.pointerUp(button());
  fireEvent.click(button());
}

describe('useDrag', () => {
  fakePointerCapture();

  beforeEach(() => {
    calls = [];
    render(<DragButton />);
  });

  it('drags from the first move that is far enough, also back again, and leaves out the click that ends it', () => {
    press(100, 0);
    moveTo(105);
    moveTo(120);
    moveTo(101);
    release();

    expect(calls).toStrictEqual([
      'drag from 100 to 120',
      'drag from 100 to 101',
      'end',
    ]);
  });

  it('takes a press that hardly moves for a click', () => {
    press(100, 0);
    moveTo(105);
    release();

    expect(calls).toStrictEqual(['click']);
  });

  it('takes the click after a drag for a click again', () => {
    press(100, 0);
    moveTo(120);
    release();
    fireEvent.click(button());

    expect(calls).toStrictEqual(['drag from 100 to 120', 'end', 'click']);
  });

  it.each([
    {title: 'where none can start', clientX: immovableX, mouseButton: 0},
    {title: 'with the right button', clientX: 100, mouseButton: 2},
  ])('does not drag on a press $title', ({clientX, mouseButton}) => {
    press(clientX, mouseButton);
    moveTo(clientX + 50);

    expect(calls).toStrictEqual([]);
  });

  it('ends a drag the browser cancels', () => {
    press(100, 0);
    moveTo(120);
    fireEvent.pointerCancel(button());
    moveTo(140);

    expect(calls).toStrictEqual(['drag from 100 to 120', 'end']);
  });
});
