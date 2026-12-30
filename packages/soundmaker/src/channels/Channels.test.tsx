import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../fixtures/render-with-store.tsx';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import Channels from './Channels.tsx';

function renderChannels(store: AppStore): void {
  renderWithStore(<Channels />, store);
}

describe('Channels', () => {
  it('adds a row of small boxes and a line in the mixer on +, and takes both away on ×', async () => {
    renderChannels(createAppStore({rows: rowsOf([openingRow('first')])}));

    await userEvent.click(screen.getByRole('button', {name: 'Add row'}));
    const countsAfterAdding: number[] = [
      screen.getAllByRole('button', {name: /^Oscillator/}).length,
      screen.getAllByRole('group', {name: /^Row/}).length,
    ];
    await userEvent.click(screen.getByRole('button', {name: 'Remove row 1'}));

    expect({
      added: countsAfterAdding,
      removed: [
        screen.getAllByRole('button', {name: /^Oscillator/}).length,
        screen.getAllByRole('group', {name: /^Row/}).length,
      ],
    }).toStrictEqual({added: [2, 2], removed: [1, 1]});
  });

  it('shows a row of small boxes for each row of the state: two rows give two oscillator boxes', () => {
    renderChannels(
      createAppStore({
        rows: rowsOf([openingRow('first'), openingRow('second')]),
      }),
    );

    expect(screen.getAllByRole('button', {name: /^Oscillator/}).length).toBe(2);
  });
});
