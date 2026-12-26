import {beforeEach, describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {createAppStore} from '../store/store.ts';
import App from './App.tsx';

describe('App', () => {
  beforeEach(() => {
    render(
      <Provider store={createAppStore()}>
        <App />
      </Provider>,
    );
  });

  it('shows the title composer as its heading', () => {
    expect(screen.getByRole('heading', {level: 1}).textContent).toBe(
      'composer',
    );
  });

  it.each([
    'Kick',
    'Snare',
    'Closed hi-hat',
    'Open hi-hat',
    'Low tom',
    'Crash',
  ])('has a line for the drum %s', (drum: string) => {
    expect(
      screen.queryByRole('button', {name: `${drum}, bar 1, sixteenth 1`}),
    ).not.toBeNull();
  });

  it('places an accent and takes it back with undo', () => {
    const cell: HTMLElement = screen.getByRole('button', {
      name: 'Snare, bar 1, sixteenth 5',
    });

    fireEvent.click(screen.getByLabelText('Accent'));
    fireEvent.click(cell);
    const placedTitle: string | null = cell.getAttribute('title');
    fireEvent.click(screen.getByRole('button', {name: 'Undo'}));

    expect([placedTitle, cell.getAttribute('aria-pressed')]).toStrictEqual([
      'Accent, velocity 120',
      'false',
    ]);
  });
});
