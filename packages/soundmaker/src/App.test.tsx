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
});
