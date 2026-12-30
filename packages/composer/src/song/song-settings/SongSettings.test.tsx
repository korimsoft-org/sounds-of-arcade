import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {editEnded, undone} from '../../undo/undoable.ts';
import {
  selectBarCount,
  selectBeatsPerMinute,
  selectTimeSignature,
} from '../selectors.ts';
import {barCountSet} from '../songSlice.ts';
import SongSettings from './SongSettings.tsx';

let store: AppStore;

function field(label: string): HTMLInputElement {
  return screen.getByLabelText(label);
}

async function type(label: string, text: string): Promise<void> {
  await userEvent.clear(field(label));
  await userEvent.type(field(label), text);
}

describe('SongSettings', () => {
  beforeEach(() => {
    store = createAppStore();
    renderWithStore(<SongSettings />, store);
  });

  it('sets the time signature', async () => {
    await type('Time signature', '7');
    await userEvent.selectOptions(field('Time signature, bottom number'), '8');

    expect(selectTimeSignature(store.getState())).toStrictEqual({
      numerator: 7,
      denominator: 8,
    });
  });

  it('offers 2, 4, 8 and 16 as the bottom number', () => {
    expect(
      screen
        .getAllByRole('option')
        .map((option: HTMLElement) => option.textContent),
    ).toStrictEqual(['2', '4', '8', '16']);
  });

  it('sets the tempo and the length', async () => {
    await type('Tempo (BPM)', '90');
    await type('Length (bars)', '16');

    expect([
      selectBeatsPerMinute(store.getState()),
      selectBarCount(store.getState()),
    ]).toStrictEqual([90, 16]);
  });

  it('makes one change to undo of a number typed digit by digit, and another after leaving the field', async () => {
    act(() => {
      store.dispatch(barCountSet(4));
      store.dispatch(editEnded());
    });
    await type('Length (bars)', '16');
    await userEvent.tab();
    await type('Length (bars)', '32');

    act(() => {
      store.dispatch(undone());
    });
    const barCountAfterOneUndo: number = selectBarCount(store.getState());
    act(() => {
      store.dispatch(undone());
    });

    expect([
      barCountAfterOneUndo,
      selectBarCount(store.getState()),
    ]).toStrictEqual([16, 4]);
  });
});
