import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {renderWithPlayer} from '../fixtures/render-with-player.tsx';
import {createAppStore} from '../store/store.ts';
import Toolbar from './Toolbar.tsx';

describe('Toolbar', () => {
  it('holds the play controls, the song settings, the choices of new hits, the zoom and undo', () => {
    renderWithPlayer(<Toolbar />, createAppStore());

    expect([
      screen.queryByRole('button', {name: 'Play'}),
      screen.queryByLabelText('Tempo (BPM)'),
      screen.queryByRole('group', {name: 'Velocity'}),
      screen.queryByRole('group', {name: 'Notes'}),
      screen.queryByRole('group', {name: 'Length'}),
      screen.queryByRole('group', {name: 'Zoom'}),
      screen.queryByRole('button', {name: 'Undo'}),
    ]).not.toContain(null);
  });
});
