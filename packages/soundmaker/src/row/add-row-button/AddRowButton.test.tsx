import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {type Row, openingRow, rowsOf} from '../settings.ts';
import AddRowButton from './AddRowButton.tsx';

function renderButton(store: AppStore): void {
  renderWithStore(<AddRowButton />, store);
}

function rowsWithIds(ids: string[]): AppStore {
  return createAppStore({
    rows: rowsOf(ids.map((id: string): Row => openingRow(id))),
  });
}

describe('AddRowButton', () => {
  it('adds a row at the opening values, level 1, delay 0 and not muted, at the end', async () => {
    const store: AppStore = rowsWithIds(['first']);
    renderButton(store);

    await userEvent.click(screen.getByRole('button', {name: 'Add row'}));

    const [, addedId]: string[] = store.getState().rows.allIds;
    expect(store.getState().rows).toStrictEqual(
      rowsOf([openingRow('first'), openingRow(addedId)]),
    );
  });

  it('is gone with four rows', () => {
    renderButton(rowsWithIds(['a', 'b', 'c', 'd']));

    expect(screen.queryByRole('button', {name: 'Add row'})).toBeNull();
  });
});
