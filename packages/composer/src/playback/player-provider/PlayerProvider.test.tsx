import {describe, expect, it} from '@jest/globals';
import {act, fireEvent, screen} from '@testing-library/react';
import {type AppStore, createAppStore} from '../../store/store.ts';
import type {Player} from '../player.ts';
import {selectIsPlaying} from '../selectors.ts';
import {usePlayer} from './PlayerContext.ts';
import {
  type RenderWithPlayerResult,
  renderWithPlayer,
} from '../../fixtures/render-with-player.tsx';

function SnareButton() {
  const player: Player = usePlayer();

  return (
    <>
      <button type="button" onClick={() => player.playDrum(38, 127)}>
        Snare
      </button>
      <button type="button" onClick={player.play}>
        Play
      </button>
    </>
  );
}

describe('PlayerProvider', () => {
  it('gives the components below it a player on its audio output', async () => {
    const {output}: RenderWithPlayerResult = renderWithPlayer(
      <SnareButton />,
      createAppStore(),
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Snare'));
    });

    expect(output.notes).toMatchObject([{key: 38, gain: 1}]);
  });

  it('stops the song when it is taken off the page', async () => {
    const store: AppStore = createAppStore();
    const {unmount}: RenderWithPlayerResult = renderWithPlayer(
      <SnareButton />,
      store,
    );
    await act(async () => {
      fireEvent.click(screen.getByText('Play'));
    });
    const wasPlaying: boolean = selectIsPlaying(store.getState());

    unmount();

    expect([wasPlaying, selectIsPlaying(store.getState())]).toStrictEqual([
      true,
      false,
    ]);
  });
});
