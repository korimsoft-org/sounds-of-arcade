import {describe, expect, it} from '@jest/globals';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {AudioOutputContext} from '../audio-output/AudioOutputContext.ts';
import {FakeOutput} from '../audio-output/fake-audio-output.ts';
import PlayControls from './PlayControls.tsx';
import type {AudioOutput} from '../preview-player.ts';

function renderControls(
  output: FakeOutput,
  store: AppStore = createAppStore(),
): void {
  render(
    <Provider store={store}>
      <AudioOutputContext value={(): AudioOutput => output}>
        <PlayControls />
      </AudioOutputContext>
    </Provider>,
  );
}

function playButton(): HTMLElement {
  return screen.getByRole('button');
}

function pauseField(): HTMLInputElement {
  return screen.getByLabelText('Pause (s)');
}

function loopSwitch(): HTMLInputElement {
  return screen.getByRole('switch', {name: 'Loop'});
}

describe('PlayControls', () => {
  it('opens with the Play button, the Loop switch off and a pause of 0.25 s', () => {
    renderControls(new FakeOutput());

    expect([
      playButton().textContent,
      loopSwitch().checked,
      pauseField().value,
    ]).toStrictEqual(['Play', false, '0.25']);
  });

  it('plays the sound on Play, and the button says Stop', () => {
    const output: FakeOutput = new FakeOutput();
    renderControls(output);

    fireEvent.click(playButton());

    expect([playButton().textContent, output.rounds.length]).toStrictEqual([
      'Stop',
      1,
    ]);
  });

  it('silences the sound on Stop, and the button says Play again', () => {
    const output: FakeOutput = new FakeOutput();
    renderControls(output);
    fireEvent.click(playButton());

    fireEvent.click(playButton());

    expect([
      playButton().textContent,
      output.rounds[0]?.isStopped,
    ]).toStrictEqual(['Play', true]);
  });

  it('says Play again when the sound ends', () => {
    const output: FakeOutput = new FakeOutput();
    renderControls(output);
    fireEvent.click(playButton());

    act(() => output.rounds[0]?.end());

    expect(playButton().textContent).toBe('Play');
  });

  it('switches the loop on', () => {
    const store: AppStore = createAppStore();
    renderControls(new FakeOutput(), store);

    fireEvent.click(loopSwitch());

    expect([
      loopSwitch().checked,
      store.getState().playback.isLooping,
    ]).toStrictEqual([true, true]);
  });

  it('greys out the pause while the loop is off, and lets it be set once the loop is on', () => {
    renderControls(new FakeOutput());
    const greyedWhileOff: boolean = pauseField().disabled;

    fireEvent.click(loopSwitch());

    expect([greyedWhileOff, pauseField().disabled]).toStrictEqual([
      true,
      false,
    ]);
  });

  it('sets the loop pause as it is typed', () => {
    const store: AppStore = createAppStore();
    renderControls(new FakeOutput(), store);
    fireEvent.click(loopSwitch());

    fireEvent.change(pauseField(), {target: {value: '0.5'}});

    expect(store.getState().playback.loopPause).toBe(0.5);
  });

  it('plays nothing on a key outside the button: Space on the page', () => {
    const output: FakeOutput = new FakeOutput();
    renderControls(output);

    fireEvent.keyDown(document.body, {key: ' '});

    expect(output.rounds.length).toBe(0);
  });
});
