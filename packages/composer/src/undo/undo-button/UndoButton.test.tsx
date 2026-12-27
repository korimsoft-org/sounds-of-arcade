import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, fireEvent, screen} from '@testing-library/react';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {selectBarCount} from '../../song/selectors.ts';
import {barCountSet} from '../../song/songSlice.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import UndoButton from './UndoButton.tsx';

const openingBarCount: number = 2;

let store: AppStore;

function button(): HTMLButtonElement {
  return screen.getByRole('button', {name: 'Undo'});
}

function changeBarCount(): void {
  act(() => {
    store.dispatch(barCountSet(8));
  });
}

describe('UndoButton', () => {
  beforeEach(() => {
    store = createAppStore();
    renderWithStore(
      <>
        <UndoButton />
        <input type="number" aria-label="A number" />
      </>,
      store,
    );
  });

  it('is greyed out until there is a change to undo', () => {
    const disabledOnOpening: boolean = button().disabled;
    changeBarCount();

    expect([disabledOnOpening, button().disabled]).toStrictEqual([true, false]);
  });

  it.each([
    {name: 'a click', undo: () => fireEvent.click(button())},
    {
      name: 'Ctrl+Z',
      undo: () => fireEvent.keyDown(document.body, {key: 'z', ctrlKey: true}),
    },
    {
      name: 'Cmd+Z',
      undo: () => fireEvent.keyDown(document.body, {key: 'z', metaKey: true}),
    },
  ])('takes back the last change on $name', ({undo}) => {
    changeBarCount();

    undo();

    expect(selectBarCount(store.getState())).toBe(openingBarCount);
  });

  it('leaves Ctrl+Z in a number field to the field', () => {
    changeBarCount();

    fireEvent.keyDown(screen.getByLabelText('A number'), {
      key: 'z',
      ctrlKey: true,
    });

    expect(selectBarCount(store.getState())).toBe(8);
  });
});
