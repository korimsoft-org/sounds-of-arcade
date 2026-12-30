import {describe, expect, it} from '@jest/globals';
import {fireEvent, screen, waitFor} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {summaryLines} from '../fixtures/summary-lines.ts';
import {renderWithStore} from '../fixtures/render-with-store.tsx';
import {BoxName} from '../compact-box/openBoxSlice.ts';
import {type Row, openingRow, rowsOf, withTool} from '../row/settings.ts';
import {Tool} from '../toolbox/tool.ts';
import {aSoundFile} from '../fixtures/a-sound-file.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import App from './App.tsx';

const fullRow: Row = withTool(
  withTool(openingRow('first'), Tool.Pitch),
  Tool.Envelope,
);

function renderApp(store: AppStore): void {
  renderWithStore(<App />, store);
}

function smallBoxLines(): (string | null)[][] {
  return screen.getAllByRole('button', {expanded: false}).map(summaryLines);
}

describe('App', () => {
  it('shows the title soundmaker as its heading', () => {
    renderApp(createAppStore());

    expect(screen.getByRole('heading', {level: 1}).textContent).toBe(
      'soundmaker',
    );
  });

  it('shows the toolbox, one row with only the oscillator box, small with its values, and the mixer, compressor and result boxes full, in the order the signal flows', () => {
    renderApp(createAppStore());

    expect({
      smallBoxes: smallBoxLines(),
      regions: screen
        .getAllByRole('region')
        .map((region: HTMLElement) => region.getAttribute('aria-label')),
    }).toStrictEqual({
      smallBoxes: [
        ['Wave: Sine', 'Freq: 440 Hz', 'Amp: 1', 'Phase: 0', 'Length: 0.5 s'],
      ],
      regions: ['Toolbox', 'Mixer', 'Compressor', 'Result'],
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
    async (title: string) => {
      renderApp(createAppStore({rows: rowsOf([fullRow])}));

      await userEvent.click(
        screen.getByRole('button', {name: new RegExp(`^${title}`)}),
      );

      expect(
        screen.getByRole('dialog', {name: title}).querySelector('h2')
          ?.textContent,
      ).toBe(title);
    },
  );

  it('updates the small box with a value changed in the open box', async () => {
    renderApp(
      createAppStore({
        rows: rowsOf([
          {
            ...fullRow,
            oscillator: {
              ...fullRow.oscillator,
              frequency: 440,
              slide: {frequency: 110, seconds: 0.1, bend: 1},
            },
          },
        ]),
        openBox: {openBox: {rowId: 'first', box: BoxName.Pitch}},
      }),
    );

    await userEvent.clear(screen.getByLabelText('Slide to (Hz)'));
    await userEvent.type(screen.getByLabelText('Slide to (Hz)'), '220');

    expect(
      summaryLines(screen.getByRole('button', {name: /^Pitch/})),
    ).toStrictEqual(['Slide: 440 → 220 Hz', 'Time: 0.1 s', 'Bend: 1']);
  });

  it('asks before a dropped file replaces a changed design, and opens it on Replace', async () => {
    const store: AppStore = createAppStore({masterLevel: 0.9});
    renderApp(store);

    fireEvent.drop(document.body, {
      dataTransfer: {types: ['Files'], files: [aSoundFile({masterLevel: 0.3})]},
    });
    await waitFor(() =>
      screen.getByRole('dialog', {name: 'Replace the current sound?'}),
    );
    await userEvent.click(screen.getByRole('button', {name: 'Replace'}));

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
