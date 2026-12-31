import {beforeEach, describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {type UserEvent, userEvent} from '@testing-library/user-event';
import {fakePointerCapture} from '../../fixtures/fake-pointer-capture.ts';
import {type DragHandlers, useDrag} from './use-drag.ts';

const immovableX: number = 500;

type PointerStep = {
  keys?: string;
  target: Element;
  coords?: {clientX: number};
};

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

function CancellableDragButton() {
  const dragHandlers: DragHandlers = useDrag<number>({
    isCancelledByEscape: true,
    dragStart: event => event.clientX,
    isDragged: (event, startX: number) => event.clientX !== startX,
    onDragStart: () => {
      calls.push('start');
    },
    onDrag: event => {
      calls.push(`drag to ${event.clientX}`);
    },
    onDrop: event => {
      calls.push(`drop at ${event.clientX}`);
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

function pressAt(clientX: number, mouseButton: string): PointerStep {
  return {keys: `[${mouseButton}>]`, target: button(), coords: {clientX}};
}

function moveTo(clientX: number): PointerStep {
  return {target: button(), coords: {clientX}};
}

function release(): PointerStep {
  return {keys: '[/MouseLeft]', target: button()};
}

describe('useDrag', () => {
  fakePointerCapture();

  beforeEach(() => {
    calls = [];
    render(<DragButton />);
  });

  it('drags from the first move that is far enough, also back again, and leaves out the click that ends it', async () => {
    await userEvent.pointer([
      pressAt(100, 'MouseLeft'),
      moveTo(105),
      moveTo(120),
      moveTo(101),
      release(),
    ]);

    expect(calls).toStrictEqual([
      'drag from 100 to 120',
      'drag from 100 to 101',
      'end',
    ]);
  });

  it('takes a press that hardly moves for a click', async () => {
    await userEvent.pointer([
      pressAt(100, 'MouseLeft'),
      moveTo(105),
      release(),
    ]);

    expect(calls).toStrictEqual(['click']);
  });

  it('takes the click after a drag for a click again', async () => {
    await userEvent.pointer([
      pressAt(100, 'MouseLeft'),
      moveTo(120),
      release(),
    ]);
    await userEvent.click(button());

    expect(calls).toStrictEqual(['drag from 100 to 120', 'end', 'click']);
  });

  it.each([
    {
      title: 'where none can start',
      clientX: immovableX,
      mouseButton: 'MouseLeft',
    },
    {title: 'with the right button', clientX: 100, mouseButton: 'MouseRight'},
  ])('does not drag on a press $title', async ({clientX, mouseButton}) => {
    await userEvent.pointer([
      pressAt(clientX, mouseButton),
      moveTo(clientX + 50),
    ]);

    expect(calls).toStrictEqual([]);
  });

  it('ends a drag the browser cancels', async () => {
    await userEvent.pointer([pressAt(100, 'MouseLeft'), moveTo(120)]);
    fireEvent.pointerCancel(button());
    await userEvent.pointer(moveTo(140));

    expect(calls).toStrictEqual(['drag from 100 to 120', 'end']);
  });

  it('does not end a drag on Escape unless it is asked to', async () => {
    await userEvent.pointer([pressAt(100, 'MouseLeft'), moveTo(120)]);
    await userEvent.keyboard('{Escape}');

    expect(calls).toStrictEqual(['drag from 100 to 120']);
  });
});

describe('useDrag that Escape cancels', () => {
  fakePointerCapture();

  beforeEach(() => {
    calls = [];
    render(<CancellableDragButton />);
  });

  it('tells the start once, and a drop before the end', async () => {
    await userEvent.pointer([
      pressAt(100, 'MouseLeft'),
      moveTo(110),
      moveTo(120),
      {...release(), coords: {clientX: 120}},
    ]);

    expect(calls).toStrictEqual([
      'start',
      'drag to 110',
      'drag to 120',
      'drop at 120',
      'end',
    ]);
  });

  it('ends without a drop on Escape, and leaves out the click that follows', async () => {
    const user: UserEvent = userEvent.setup();
    await user.pointer([pressAt(100, 'MouseLeft'), moveTo(120)]);
    await user.keyboard('{Escape}');
    await user.pointer([moveTo(140), release()]);

    expect(calls).toStrictEqual(['start', 'drag to 120', 'end']);
  });

  it('ends without a drop when the browser cancels it', async () => {
    await userEvent.pointer([pressAt(100, 'MouseLeft'), moveTo(120)]);
    fireEvent.pointerCancel(button());

    expect(calls).toStrictEqual(['start', 'drag to 120', 'end']);
  });
});
