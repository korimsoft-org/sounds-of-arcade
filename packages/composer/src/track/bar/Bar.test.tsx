import {describe, expect, it} from '@jest/globals';
import {screen, within} from '@testing-library/react';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import {createAppStore} from '../../store/store.ts';
import Bar from './Bar.tsx';

describe('Bar', () => {
  it('shows its number and a cell per line and column, with the beats marked', () => {
    renderWithPlayer(
      <Bar
        bar={2}
        lines={[
          {key: 36, name: 'Kick'},
          {key: 38, name: 'Snare'},
        ]}
        columnsPerBar={6}
        columnsPerBeat={2}
      />,
      createAppStore(),
    );
    const bar: HTMLElement = screen.getByRole('group', {name: 'Bar 3'});
    const kickCells: HTMLElement[] = within(bar).getAllByRole('button', {
      name: /^Kick/,
    });

    expect([
      within(bar).queryByText('3') === null,
      within(bar).getAllByRole('button', {name: /sixteenth/}).length,
      kickCells.map((cell: HTMLElement) => cell.className),
    ]).toStrictEqual([
      false,
      12,
      [
        'hit-button is-bar-start',
        'hit-button',
        'hit-button is-beat-start',
        'hit-button',
        'hit-button is-beat-start',
        'hit-button',
      ],
    ]);
  });
});
