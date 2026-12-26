import {describe, expect, it} from '@jest/globals';
import {render, screen, within} from '@testing-library/react';
import {Provider} from 'react-redux';
import {createAppStore} from '../../store/store.ts';
import Bar from './Bar.tsx';

describe('Bar', () => {
  it('shows its number and a cell per line and column, with the beats marked', () => {
    render(
      <Provider store={createAppStore()}>
        <Bar
          bar={2}
          lines={[
            {key: 36, name: 'Kick'},
            {key: 38, name: 'Snare'},
          ]}
          columnsPerBar={6}
          columnsPerBeat={2}
        />
      </Provider>,
    );
    const bar: HTMLElement = screen.getByRole('group', {name: 'Bar 3'});
    const kickCells: HTMLElement[] = within(bar).getAllByRole('button', {
      name: /^Kick/,
    });

    expect([
      within(bar).queryByText('3') === null,
      within(bar).getAllByRole('button').length,
      kickCells.map((cell: HTMLElement) => cell.className),
    ]).toStrictEqual([
      false,
      12,
      [
        'hit-cell is-bar-start',
        'hit-cell',
        'hit-cell is-beat-start',
        'hit-cell',
        'hit-cell is-beat-start',
        'hit-cell',
      ],
    ]);
  });
});
