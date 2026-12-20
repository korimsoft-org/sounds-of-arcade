import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {createAppStore} from '../store/store.ts';
import App from './App.tsx';

function renderApp(): void {
  render(
    <Provider store={createAppStore()}>
      <App />
    </Provider>,
  );
}

describe('App', () => {
  it('shows the title soundmaker as its heading', () => {
    renderApp();

    expect(screen.getByRole('heading', {level: 1}).textContent).toBe(
      'soundmaker',
    );
  });

  it('shows the oscillator box, the pitch box, then the envelope box and the result plot', () => {
    renderApp();

    expect(
      screen
        .getAllByRole('region')
        .map((region: HTMLElement) => region.getAttribute('aria-label')),
    ).toStrictEqual(['Oscillator', 'Pitch', 'Envelope', 'Result']);
  });
});
