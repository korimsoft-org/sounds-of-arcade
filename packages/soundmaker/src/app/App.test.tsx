import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {Provider} from 'react-redux';
import {BoxName} from '../compact-box/openBoxSlice.ts';
import {openingRow, rowsOf} from '../row/settings.ts';
import {selectSoundConfig} from '../save-export/selectors.ts';
import {toConfigJson} from '../save-export/sound-config.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import App from './App.tsx';

function renderApp(store: AppStore): void {
  render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
}

function lines(box: HTMLElement): (string | null)[] {
  return Array.from(
    box.querySelectorAll('.small-box-line'),
    (line: Element) => line.textContent,
  );
}

function smallBoxLines(): (string | null)[][] {
  return screen.getAllByRole('button', {expanded: false}).map(lines);
}

describe('App', () => {
  it('shows the title soundmaker as its heading', () => {
    renderApp(createAppStore());

    expect(screen.getByRole('heading', {level: 1}).textContent).toBe(
      'soundmaker',
    );
  });

  it('shows the oscillator, pitch and envelope boxes small with their values, and the mixer, compressor and result boxes full, in the order the signal flows', () => {
    renderApp(createAppStore());

    expect({
      smallBoxes: smallBoxLines(),
      regions: screen
        .getAllByRole('region')
        .map((region: HTMLElement) => region.getAttribute('aria-label')),
    }).toStrictEqual({
      smallBoxes: [
        ['Wave: Sine', 'Freq: 440 Hz', 'Amp: 1', 'Phase: 0'],
        ['Slide: off'],
        [
          'A: 0.01 s',
          'D: 0.1 s (bend 1)',
          'S: 0.6',
          'R: 0.3 s (bend 1)',
          'Gate: 0.5 s',
        ],
      ],
      regions: ['Mixer', 'Compressor', 'Result'],
    });
  });

  it('shows a small waveform plot in the small oscillator box', () => {
    renderApp(createAppStore());

    expect(
      screen
        .getByRole('button', {name: /^Oscillator/})
        .querySelector('[role="img"]')
        ?.getAttribute('aria-label'),
    ).toBe('Two cycles of the oscillator wave');
  });

  it.each(['Oscillator', 'Pitch', 'Envelope'])(
    'opens the full %s box on a click',
    (title: string) => {
      renderApp(createAppStore());

      fireEvent.click(
        screen.getByRole('button', {name: new RegExp(`^${title}`)}),
      );

      expect(
        screen.getByRole('dialog', {name: title}).querySelector('h2')
          ?.textContent,
      ).toBe(title);
    },
  );

  it('updates the small box with a value changed in the open box', () => {
    renderApp(
      createAppStore({
        rows: rowsOf([openingRow('first')]),
        openBox: {openBox: {rowId: 'first', box: BoxName.Pitch}},
      }),
    );

    fireEvent.click(screen.getByRole('switch', {name: 'Slide'}));

    expect(lines(screen.getByRole('button', {name: /^Pitch/}))).toStrictEqual([
      'Slide: 440 → 110 Hz',
      'Time: 0.1 s',
      'Bend: 1',
    ]);
  });

  it('asks before a dropped file replaces a changed design, and opens it on Replace', async () => {
    const store: AppStore = createAppStore({masterLevel: 0.9});
    renderApp(store);
    const json: string = toConfigJson({
      ...selectSoundConfig(store.getState()),
      masterLevel: 0.3,
    });

    fireEvent.drop(document.body, {
      dataTransfer: {types: ['Files'], files: [new File([json], 'a.json')]},
    });
    await waitFor(() =>
      screen.getByRole('dialog', {name: 'Replace the current sound?'}),
    );
    fireEvent.click(screen.getByRole('button', {name: 'Replace'}));

    expect(store.getState().masterLevel).toBe(0.3);
  });

  it('shows why a dropped file is refused', async () => {
    renderApp(createAppStore());

    fireEvent.drop(document.body, {
      dataTransfer: {types: ['Files'], files: [new File(['RIFF'], 'a.wav')]},
    });

    expect(
      (await screen.findByText('This is not a soundmaker file')).closest(
        'dialog',
      )?.open,
    ).toBe(true);
  });
});
