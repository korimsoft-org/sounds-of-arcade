import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import Channels from './Channels.tsx';

function renderChannels(store: AppStore): void {
  render(
    <Provider store={store}>
      <Channels />
    </Provider>,
  );
}

describe('Channels', () => {
  it('adds a row of small boxes and a line in the mixer on +, and takes both away on ×', () => {
    renderChannels(createAppStore({rows: rowsOf([openingRow('first')])}));

    fireEvent.click(screen.getByRole('button', {name: 'Add row'}));
    const added: number[] = [
      screen.getAllByRole('button', {name: /^Oscillator/}).length,
      screen.getAllByRole('group', {name: /^Row/}).length,
    ];
    fireEvent.click(screen.getByRole('button', {name: 'Remove row 1'}));

    expect({
      added,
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
