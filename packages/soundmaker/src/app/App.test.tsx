import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import App from './App.tsx';

describe('App', () => {
  it('shows the title soundmaker as its heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', {level: 1}).textContent).toBe(
      'soundmaker',
    );
  });

  it('shows the oscillator box', () => {
    render(<App />);

    expect(screen.getByRole('region', {name: 'Oscillator'})).toBeTruthy();
  });

  it('shows the scope below the oscillator box', () => {
    render(<App />);

    expect(
      screen
        .getAllByRole('region')
        .map((region: HTMLElement) => region.getAttribute('aria-label')),
    ).toStrictEqual(['Oscillator', 'Scope']);
  });
});
