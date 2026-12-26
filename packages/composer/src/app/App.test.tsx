import {beforeEach, describe, expect, it} from '@jest/globals';
import {fireEvent, screen} from '@testing-library/react';
import {renderWithPlayer} from '../playback/player-provider/render-with-player.tsx';
import {createAppStore} from '../store/store.ts';
import App from './App.tsx';

describe('App', () => {
  beforeEach(() => {
    renderWithPlayer(<App />, createAppStore());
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

  it('places a picked starter pattern as a block', () => {
    fireEvent.click(screen.getByRole('button', {name: 'Basic beat'}));
    fireEvent.click(
      screen.getByRole('button', {name: 'Kick, bar 2, sixteenth 3'}),
    );

    expect(
      screen.queryByRole('button', {name: 'Basic beat, bar 2'}),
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
