import {describe, expect, it} from '@jest/globals';
import {type RenderResult, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {extractAProperty} from 'korimsoft-tyfun';
import {FakeOutput} from '../fixtures/fake-audio-output.ts';
import {renderWithStore} from '../fixtures/render-with-store.tsx';
import {createAppStore} from '../store/store.ts';
import {AudioOutputContext} from './audio-output/AudioOutputContext.ts';
import type {AudioOutput} from './preview-player.ts';
import {usePreviewPlayerActions} from './PreviewPlayerContext.ts';
import PreviewPlayerProvider from './PreviewPlayerProvider.tsx';
import type {PreviewPlayerActions} from './usePreviewPlayer.ts';

function PlayButton() {
  const actions: PreviewPlayerActions = usePreviewPlayerActions();

  return (
    <button type="button" onClick={actions.play}>
      Play
    </button>
  );
}

function renderPlayButton(output: FakeOutput): RenderResult {
  return renderWithStore(
    <AudioOutputContext value={(): AudioOutput => output}>
      <PreviewPlayerProvider>
        <PlayButton />
      </PreviewPlayerProvider>
    </AudioOutputContext>,
    createAppStore(),
  );
}

describe('PreviewPlayerProvider', () => {
  it('gives the components below it a player on its audio output', async () => {
    const output: FakeOutput = new FakeOutput();
    renderPlayButton(output);

    await userEvent.click(screen.getByText('Play'));

    expect(output.rounds.map(extractAProperty('isStopped'))).toStrictEqual([
      false,
    ]);
  });

  it('stops the sound when it is taken off the page', async () => {
    const output: FakeOutput = new FakeOutput();
    const {unmount}: RenderResult = renderPlayButton(output);
    await userEvent.click(screen.getByText('Play'));

    unmount();

    expect(output.rounds.map(extractAProperty('isStopped'))).toStrictEqual([
      true,
    ]);
  });
});
