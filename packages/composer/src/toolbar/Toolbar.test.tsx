import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {renderWithPlayer} from '../playback/player-provider/render-with-player.tsx';
import {createAppStore} from '../store/store.ts';
import Toolbar from './Toolbar.tsx';

describe('Toolbar', () => {
  it('holds the play controls, the song settings, the choice of new hits and undo', () => {
    renderWithPlayer(<Toolbar />, createAppStore());

    expect([
      screen.queryByRole('button', {name: 'Play'}),
      screen.queryByLabelText('Tempo (BPM)'),
      screen.queryByRole('group', {name: 'New hits'}),
      screen.queryByRole('button', {name: 'Undo'}),
    ]).not.toContain(null);
  });
});
