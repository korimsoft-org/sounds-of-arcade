import {describe, expect, it} from '@jest/globals';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {muteSwitched} from '../../row/rowsSlice.ts';
import {openingRow, rowsOf} from '../../row/settings.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {AudioOutputContext} from '../audio-output/AudioOutputContext.ts';
import {
  FakeOutput,
  type ScheduledRound,
} from '../audio-output/fake-audio-output.ts';
import PreviewPlayerProvider from '../PreviewPlayerProvider.tsx';
import PlayControls, {PlayControlsLayout} from './PlayControls.tsx';
import type {AudioOutput} from '../preview-player.ts';

function renderControls(
  output: FakeOutput,
  store: AppStore = createAppStore(),
): void {
  render(
    <Provider store={store}>
      <AudioOutputContext value={(): AudioOutput => output}>
        <PreviewPlayerProvider>
          <PlayControls />
        </PreviewPlayerProvider>
      </AudioOutputContext>
    </Provider>,
  );
}

function playButton(): HTMLButtonElement {
  return screen.getByRole<HTMLButtonElement>('button');
}

type ButtonFace = {
  name: string | null;
  icon: string | undefined;
};

function playButtonFace(): ButtonFace {
  return {
    name: playButton().getAttribute('aria-label'),
    icon: playButton().querySelector('svg')?.dataset.icon,
  };
}

const playFace: ButtonFace = {name: 'Play', icon: 'play'};
const stopFace: ButtonFace = {name: 'Stop', icon: 'stop'};

function pauseField(): HTMLInputElement {
  return screen.getByLabelText('Pause (s)');
}

function loopSwitch(): HTMLInputElement {
  return screen.getByRole('switch', {name: 'Loop'});
}

describe('PlayControls', () => {
  it('opens with the Play button (the play icon), the Loop switch off and a pause of 0.25 s', () => {
    renderControls(new FakeOutput());

    expect([
      playButtonFace(),
      loopSwitch().checked,
      pauseField().value,
    ]).toStrictEqual([playFace, false, '0.25']);
  });

  it('plays the sound on Play, and the button turns into Stop (the stop icon)', () => {
    const output: FakeOutput = new FakeOutput();
    renderControls(output);

    fireEvent.click(playButton());

    expect([playButtonFace(), output.rounds.length]).toStrictEqual([
      stopFace,
      1,
    ]);
  });

  it('silences the sound on Stop, and the button turns back into Play', () => {
    const output: FakeOutput = new FakeOutput();
    renderControls(output);
    fireEvent.click(playButton());

    fireEvent.click(playButton());

    expect([playButtonFace(), output.rounds[0]?.isStopped]).toStrictEqual([
      playFace,
      true,
    ]);
  });

  it('greys out Play while every row is muted, as the sound has no samples', () => {
    renderControls(
      new FakeOutput(),
      createAppStore({rows: rowsOf([{...openingRow('first'), muted: true}])}),
    );

    expect(playButton().disabled).toBe(true);
  });

  it('keeps Stop usable when every row is muted while the sound plays', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([openingRow('first')]),
    });
    renderControls(new FakeOutput(), store);
    fireEvent.click(playButton());

    act(() => {
      store.dispatch(muteSwitched({rowId: 'first', value: true}));
    });

    expect([playButtonFace(), playButton().disabled]).toStrictEqual([
      stopFace,
      false,
    ]);
  });

  it('turns back into Play when the sound ends', () => {
    const output: FakeOutput = new FakeOutput();
    renderControls(output);
    fireEvent.click(playButton());

    act(() => output.rounds[0]?.end());

    expect(playButtonFace()).toStrictEqual(playFace);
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

  it('shows the Play button and the Loop switch, without the pause, in the small layout', () => {
    render(
      <Provider store={createAppStore()}>
        <PreviewPlayerProvider>
          <PlayControls layout={PlayControlsLayout.Small} />
        </PreviewPlayerProvider>
      </Provider>,
    );

    expect([
      playButtonFace(),
      loopSwitch().checked,
      screen.queryByLabelText('Pause (s)'),
    ]).toStrictEqual([playFace, false, null]);
  });

  it('plays one sound for every set of controls: Stop in the small ones silences what Play in the full ones started', () => {
    const output: FakeOutput = new FakeOutput();
    render(
      <Provider store={createAppStore()}>
        <AudioOutputContext value={(): AudioOutput => output}>
          <PreviewPlayerProvider>
            <PlayControls />
            <PlayControls layout={PlayControlsLayout.Small} />
          </PreviewPlayerProvider>
        </AudioOutputContext>
      </Provider>,
    );
    const [fullButton, smallButton]: HTMLElement[] =
      screen.getAllByRole('button');

    fireEvent.click(fullButton as HTMLElement);
    fireEvent.click(smallButton as HTMLElement);

    expect(
      output.rounds.map((round: ScheduledRound) => round.isStopped),
    ).toStrictEqual([true]);
  });
});
