import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {createAppStore} from '../store/store.ts';
import Toolbar from './Toolbar.tsx';

describe('Toolbar', () => {
  it('holds the song settings, the choice of new hits and undo', () => {
    render(
      <Provider store={createAppStore()}>
        <Toolbar />
      </Provider>,
    );

    expect([
      screen.queryByLabelText('Tempo (BPM)'),
      screen.queryByRole('group', {name: 'New hits'}),
      screen.queryByRole('button', {name: 'Undo'}),
    ]).not.toContain(null);
  });
});
