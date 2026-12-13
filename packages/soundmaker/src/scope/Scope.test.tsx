import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import Scope from './Scope.tsx';

describe('Scope', () => {
  it('shows an empty screen until the waveform plot is built', () => {
    render(<Scope />);

    expect(screen.getByRole('region', {name: 'Scope'}).textContent).toContain(
      'No signal yet',
    );
  });
});
