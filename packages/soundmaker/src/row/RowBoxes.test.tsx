import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {initialSettings} from '../envelope-box/settings.ts';
import PreviewPlayerProvider from '../preview-player/PreviewPlayerProvider.tsx';
import {type AppStore, createAppStore} from '../store/store.ts';
import RowBoxes from './RowBoxes.tsx';
import {type Row, openingRow, rowsOf, withTool} from './settings.ts';
import {Tool} from '../toolbox/tool.ts';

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

const pitched: Row = withTool(openingRow('first'), Tool.Pitch);
const full: Row = withTool(pitched, Tool.Envelope);

describe('RowBoxes', () => {
  it.each([
    {row: openingRow('first'), titles: ['Oscillator']},
    {row: pitched, titles: ['Oscillator', 'Pitch']},
    {row: full, titles: ['Oscillator', 'Pitch', 'Envelope']},
  ])(
    'shows the boxes its row holds small, in the order the signal flows: $titles',
    ({row, titles}: {row: Row; titles: string[]}) => {
      renderRow(createAppStore({rows: rowsOf([row])}), 'first');

      expect(smallBoxTitles()).toStrictEqual(titles);
    },
  );

  it('shows the values of its own row: the second row with a sustain of 0.2', () => {
    renderRow(
      createAppStore({
        rows: rowsOf([
          full,
          {
            ...openingRow('second'),
            envelope: {...initialSettings, sustain: 0.2},
          },
        ]),
      }),
      'second',
    );

    expect(
      screen.getByRole('button', {name: /^Envelope/}).textContent,
    ).toContain('S: 0.2');
  });

  it('changes its own row in the open box: a slide time set in the second row leaves the first', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([pitched, {...pitched, id: 'second'}]),
    });
    renderRow(store, 'second');
    fireEvent.click(screen.getByRole('button', {name: /^Pitch/}));

    fireEvent.change(screen.getByLabelText('Slide time (s)'), {
      target: {value: '2'},
    });

    expect([
      store.getState().rows.byId.first,
      store.getState().rows.byId.second.oscillator.slide?.seconds,
    ]).toStrictEqual([pitched, 2]);
  });

  it.each([
    {title: 'Pitch', left: ['Oscillator', 'Envelope']},
    {title: 'Envelope', left: ['Oscillator', 'Pitch']},
  ])(
    'takes the $title box away on its ×',
    ({title, left}: {title: string; left: string[]}) => {
      renderRow(createAppStore({rows: rowsOf([full])}), 'first');

      fireEvent.click(screen.getByRole('button', {name: `Remove ${title}`}));

      expect(smallBoxTitles()).toStrictEqual(left);
    },
  );

  it('has no × on the oscillator box', () => {
    renderRow(createAppStore({rows: rowsOf([full])}), 'first');

    expect(
      screen.queryByRole('button', {name: 'Remove Oscillator'}),
    ).toBeNull();
  });
});
