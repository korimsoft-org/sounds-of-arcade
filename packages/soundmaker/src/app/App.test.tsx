import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {BoxName} from '../compact-box/openBoxSlice.ts';
import {openingRow, rowsOf} from '../row/settings.ts';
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

  it('shows the oscillator, pitch and envelope boxes small with their values, and the mixer and result boxes full', () => {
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
      regions: ['Mixer', 'Result'],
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

  it('adds a row of small boxes and a line in the mixer on +, and takes both away on ×', () => {
    renderApp(createAppStore({rows: rowsOf([openingRow('first')])}));

    fireEvent.click(screen.getByRole('button', {name: 'Add row'}));
    const added: number[] = [
      screen.getAllByRole('button', {name: /^Oscillator/}).length,
      screen.getAllByRole('group', {name: /^Row/}).length,
    ];
    fireEvent.click(screen.getByRole('button', {name: 'Remove row 1'}));

    expect({
      added,
      removed: [
        screen.getAllByRole('button', {name: /^Oscillator/}).length,
        screen.getAllByRole('group', {name: /^Row/}).length,
      ],
    }).toStrictEqual({added: [2, 2], removed: [1, 1]});
  });

  it('shows a row of small boxes for each row of the state: two rows give two oscillator boxes', () => {
    renderApp(
      createAppStore({
        rows: rowsOf([openingRow('first'), openingRow('second')]),
      }),
    );

    expect(screen.getAllByRole('button', {name: /^Oscillator/}).length).toBe(2);
  });
});
