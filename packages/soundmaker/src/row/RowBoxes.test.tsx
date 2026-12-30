import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../fixtures/render-with-store.tsx';
import {initialSettings} from '../envelope-box/settings.ts';
import PreviewPlayerProvider from '../preview-player/PreviewPlayerProvider.tsx';
import {type AppStore, createAppStore} from '../store/store.ts';
import RowBoxes from './RowBoxes.tsx';
import {type Row, openingRow, rowsOf, withTool} from './settings.ts';
import {Tool} from '../toolbox/tool.ts';

function renderRow(store: AppStore, rowId: string): void {
  renderWithStore(
    <PreviewPlayerProvider>
      <RowBoxes rowId={rowId} />
    </PreviewPlayerProvider>,
    store,
  );
}

function smallBoxTitles(): (string | null | undefined)[] {
  return screen
    .getAllByRole('button', {expanded: false})
    .map((box: HTMLElement) => box.querySelector('.panel-title')?.textContent);
}

const rowWithPitch: Row = withTool(openingRow('first'), Tool.Pitch);
const rowWithEveryTool: Row = withTool(rowWithPitch, Tool.Envelope);

describe('RowBoxes', () => {
  it.each([
    {row: openingRow('first'), titles: ['Oscillator']},
    {row: rowWithPitch, titles: ['Oscillator', 'Pitch']},
    {row: rowWithEveryTool, titles: ['Oscillator', 'Pitch', 'Envelope']},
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
          rowWithEveryTool,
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

  it('changes its own row in the open box: a slide time set in the second row leaves the first', async () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([rowWithPitch, {...rowWithPitch, id: 'second'}]),
    });
    renderRow(store, 'second');
    await userEvent.click(screen.getByRole('button', {name: /^Pitch/}));

    await userEvent.clear(screen.getByLabelText('Slide time (s)'));
    await userEvent.type(screen.getByLabelText('Slide time (s)'), '2');

    expect([
      store.getState().rows.byId.first,
      store.getState().rows.byId.second.oscillator.slide?.seconds,
    ]).toStrictEqual([rowWithPitch, 2]);
  });

  it.each([
    {title: 'Pitch', left: ['Oscillator', 'Envelope']},
    {title: 'Envelope', left: ['Oscillator', 'Pitch']},
  ])(
    'takes the $title box away on its ×',
    async ({title, left}: {title: string; left: string[]}) => {
      renderRow(createAppStore({rows: rowsOf([rowWithEveryTool])}), 'first');

      await userEvent.click(
        screen.getByRole('button', {name: `Remove ${title}`}),
      );

      expect(smallBoxTitles()).toStrictEqual(left);
    },
  );

  it('has no × on the oscillator box', () => {
    renderRow(createAppStore({rows: rowsOf([rowWithEveryTool])}), 'first');

    expect(
      screen.queryByRole('button', {name: 'Remove Oscillator'}),
    ).toBeNull();
  });
});
