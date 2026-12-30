import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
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
    {name: 'a click', undo: () => userEvent.click(button())},
    {
      name: 'Ctrl+Z',
      undo: () => userEvent.keyboard('{Control>}z{/Control}'),
    },
    {
      name: 'Cmd+Z',
      undo: () => userEvent.keyboard('{Meta>}z{/Meta}'),
    },
  ])('takes back the last change on $name', async ({undo}) => {
    changeBarCount();

    await undo();

    expect(selectBarCount(store.getState())).toBe(openingBarCount);
  });

  it('leaves Ctrl+Z in a number field to the field', async () => {
    changeBarCount();

    await userEvent.click(screen.getByLabelText('A number'));
    await userEvent.keyboard('{Control>}z{/Control}');

    expect(selectBarCount(store.getState())).toBe(8);
  });
});
