import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {Dynamic} from '../../dynamics/dynamic.ts';
import {dynamicPicked} from '../../dynamics/dynamicSlice.ts';
import {selectHitAt} from '../../song/selectors.ts';
import {hitToggled} from '../../song/songSlice.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {undone} from '../../undo/undoable.ts';
import type {Place} from '../track.ts';
import HitCell from './HitCell.tsx';

const place: Place = {key: 38, bar: 1, position: 4};

const normalVelocity: number = 90;

let store: AppStore;

function cell(): HTMLElement {
  return screen.getByRole('button', {name: 'Snare, bar 2, sixteenth 5'});
}

function velocity(): number | undefined {
  return selectHitAt(store.getState(), place)?.velocity;
}

function placeNormalHit(): void {
  act(() => {
    store.dispatch(hitToggled({place, dynamic: Dynamic.Normal}));
  });
}

function undo(): void {
  act(() => {
    store.dispatch(undone());
  });
}

function drag(...heights: number[]): void {
  fireEvent.pointerDown(cell(), {button: 0, clientY: 100});
  for (const clientY of heights) {
    fireEvent.pointerMove(cell(), {clientY});
  }
  fireEvent.pointerUp(cell());
  fireEvent.click(cell());
}

describe('HitCell', () => {
  beforeEach(() => {
    // jsdom has no pointer capture.
    Element.prototype.setPointerCapture = (): void => {};
    store = createAppStore();
    render(
      <Provider store={store}>
        <HitCell
          line={{key: 38, name: 'Snare'}}
          bar={1}
          position={4}
          columnsPerBeat={4}
        />
      </Provider>,
    );
  });

  it('places a hit of the picked dynamic on a click, and removes it on a second', () => {
    act(() => {
      store.dispatch(dynamicPicked(Dynamic.Ghost));
    });

    fireEvent.click(cell());
    const placed: (string | null)[] = [
      cell().getAttribute('aria-pressed'),
      cell().getAttribute('title'),
    ];
    fireEvent.click(cell());

    expect([placed, cell().getAttribute('aria-pressed')]).toStrictEqual([
      ['true', 'Ghost, velocity 40'],
      'false',
    ]);
  });

  it('is filled as high as its hit is loud', () => {
    placeNormalHit();

    expect(
      Number.parseFloat(
        cell().querySelector<HTMLElement>('.hit-level')?.style.height ?? '',
      ),
    ).toBeCloseTo((normalVelocity / 127) * 100);
  });

  it.each([
    {direction: 'up', clientY: 80, dragged: 110},
    {direction: 'down', clientY: 120, dragged: 70},
  ])(
    'changes the velocity by one per pixel dragged $direction, and keeps the hit',
    ({clientY, dragged}) => {
      placeNormalHit();

      drag(clientY);

      expect(velocity()).toBe(dragged);
    },
  );

  it('changes the velocity by whole steps when dragged by a fraction of a pixel', () => {
    placeNormalHit();

    drag(89.6);

    expect(velocity()).toBe(100);
  });

  it('takes a move of 2 pixels as a click, which removes the hit', () => {
    placeNormalHit();

    drag(98);

    expect(velocity()).toBeUndefined();
  });

  it('removes the hit on a click after a drag', () => {
    placeNormalHit();

    drag(80);
    drag();

    expect(velocity()).toBeUndefined();
  });

  it('follows no pointer after a drag', () => {
    placeNormalHit();

    drag(80);
    fireEvent.pointerMove(cell(), {clientY: 50});

    expect(velocity()).toBe(110);
  });

  it('makes one change to undo of each drag', () => {
    placeNormalHit();

    drag(90, 80);
    drag(95, 90);
    undo();

    expect(velocity()).toBe(110);
  });

  it.each([
    {key: 'ArrowUp', stepped: 91},
    {key: 'ArrowDown', stepped: 89},
  ])('steps the velocity to $stepped on $key', ({key, stepped}) => {
    placeNormalHit();

    fireEvent.keyDown(cell(), {key});

    expect(velocity()).toBe(stepped);
  });

  it('makes one change to undo of an arrow key held down', () => {
    placeNormalHit();

    fireEvent.keyDown(cell(), {key: 'ArrowUp'});
    fireEvent.keyUp(cell(), {key: 'ArrowUp'});
    fireEvent.keyDown(cell(), {key: 'ArrowUp'});
    fireEvent.keyDown(cell(), {key: 'ArrowUp'});
    fireEvent.keyUp(cell(), {key: 'ArrowUp'});
    undo();

    expect(velocity()).toBe(91);
  });
});
