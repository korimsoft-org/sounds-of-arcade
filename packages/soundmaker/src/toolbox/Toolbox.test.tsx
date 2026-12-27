import {describe, expect, it} from '@jest/globals';
import {fireEvent, screen, within} from '@testing-library/react';
import {renderWithStore} from '../fixtures/render-with-store.tsx';
import {type AppStore, createAppStore} from '../store/store.ts';
import {Tool} from './tool.ts';
import Toolbox from './Toolbox.tsx';

function renderToolbox(store: AppStore): void {
  renderWithStore(<Toolbox />, store);
}

describe('Toolbox', () => {
  it('offers the pitch and the envelope', () => {
    renderToolbox(createAppStore());

    expect(
      within(screen.getByRole('region', {name: 'Toolbox'}))
        .getAllByRole('button')
        .map((tile: HTMLElement) => tile.textContent),
    ).toStrictEqual(['Pitch', 'Envelope']);
  });

  it('releases the held tool on Escape, wherever the focus is', () => {
    const store: AppStore = createAppStore({toolbox: {heldTool: Tool.Pitch}});
    renderToolbox(store);

    fireEvent.keyDown(document.body, {key: 'Escape'});

    expect(store.getState().toolbox.heldTool).toBeNull();
  });
});
