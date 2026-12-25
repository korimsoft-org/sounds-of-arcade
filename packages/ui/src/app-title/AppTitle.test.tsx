import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import AppTitle from './AppTitle.tsx';

describe('AppTitle', () => {
  it('shows the given title as the main heading of the page', () => {
    render(<AppTitle title="drum machine" />);

    expect(screen.getByRole('heading', {level: 1}).textContent).toBe(
      'drum machine',
    );
  });
});
