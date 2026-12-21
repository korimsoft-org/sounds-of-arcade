import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {initialSettings} from '../envelope-box/settings.ts';
import PreviewPlayerProvider from '../preview-player/PreviewPlayerProvider.tsx';
import {type AppStore, createAppStore} from '../store/store.ts';
import RowBoxes from './RowBoxes.tsx';
import {openingRow, rowsOf} from './settings.ts';

function renderRow(store: AppStore, rowId: string): void {
  render(
    <Provider store={store}>
      <PreviewPlayerProvider>
        <RowBoxes rowId={rowId} />
      </PreviewPlayerProvider>
    </Provider>,
  );
}

function smallBoxTitles(): (string | null | undefined)[] {
  return screen
    .getAllByRole('button', {expanded: false})
    .map((box: HTMLElement) => box.querySelector('.panel-title')?.textContent);
}

describe('RowBoxes', () => {
  it('shows the oscillator, pitch and envelope boxes small, in the order the signal flows', () => {
    renderRow(createAppStore({rows: rowsOf([openingRow('first')])}), 'first');

    expect(smallBoxTitles()).toStrictEqual(['Oscillator', 'Pitch', 'Envelope']);
  });

  it('shows the values of its own row: the second row with a gate of 2 s', () => {
    renderRow(
      createAppStore({
        rows: rowsOf([
          openingRow('first'),
          {...openingRow('second'), envelope: {...initialSettings, gate: 2}},
        ]),
      }),
      'second',
    );

    expect(
      screen.getByRole('button', {name: /^Envelope/}).textContent,
    ).toContain('Gate: 2 s');
  });

  it('changes its own row in the open box: a slide switched on in the second row leaves the first off', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([openingRow('first'), openingRow('second')]),
    });
    renderRow(store, 'second');
    fireEvent.click(screen.getByRole('button', {name: /^Pitch/}));

    fireEvent.click(screen.getByRole('switch', {name: 'Slide'}));

    expect([
      store.getState().rows.byId.first.oscillator.slide.active,
      store.getState().rows.byId.second.oscillator.slide.active,
    ]).toStrictEqual([false, true]);
  });
});
