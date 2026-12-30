import {describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {typeAndLeave} from '../../fixtures/type-into.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {rowRemoved} from '../../row/rowsSlice.ts';
import {type Row, openingRow, rowsOf} from '../../row/settings.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import MixerLine from './MixerLine.tsx';

function renderLine(store: AppStore, rowId: string): void {
  renderWithStore(<MixerLine rowId={rowId} />, store);
}

function storeOfRows(rows: Row[]): AppStore {
  return createAppStore({rows: rowsOf(rows)});
}

function lineName(): string | null {
  return screen.getByRole('group').querySelector('legend')?.textContent ?? null;
}

function field(label: string): HTMLInputElement {
  return screen.getByLabelText<HTMLInputElement>(label);
}

function muteSwitch(): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>('switch', {name: 'Mute'});
}

describe('MixerLine', () => {
  it('is named by the number of its row and shows its level, delay and mute: row 2 at level 0.7, delay 0.25 s, muted', () => {
    renderLine(
      storeOfRows([
        openingRow('first'),
        {...openingRow('second'), level: 0.7, delay: 0.25, muted: true},
      ]),
      'second',
    );

    expect([
      lineName(),
      field('Level').value,
      field('Delay (s)').value,
      muteSwitch().checked,
    ]).toStrictEqual(['Row 2', '0.7', '0.25', true]);
  });

  it.each([
    {label: 'Level', typedText: '0.4', property: 'level', storedValue: 0.4},
    {label: 'Level', typedText: '3', property: 'level', storedValue: 1},
    {
      label: 'Delay (s)',
      typedText: '0.25',
      property: 'delay',
      storedValue: 0.25,
    },
    {label: 'Delay (s)', typedText: '9', property: 'delay', storedValue: 5},
  ] as const)(
    'sets the $property of its own row: $typedText typed in row 2 gives $storedValue, row 1 stays at 0.5',
    async ({label, typedText, property, storedValue}) => {
      const store: AppStore = storeOfRows([
        {...openingRow('first'), level: 0.5, delay: 0.5},
        openingRow('second'),
      ]);
      renderLine(store, 'second');

      await typeAndLeave(label, typedText);

      expect([
        store.getState().rows.byId.first[property],
        store.getState().rows.byId.second[property],
      ]).toStrictEqual([0.5, storedValue]);
    },
  );

  it('mutes its own row and keeps its level: row 2 at 0.7', async () => {
    const store: AppStore = storeOfRows([
      {...openingRow('first'), muted: false},
      {...openingRow('second'), level: 0.7, muted: false},
    ]);
    renderLine(store, 'second');

    await userEvent.click(muteSwitch());

    expect([
      store.getState().rows.byId.first.muted,
      store.getState().rows.byId.second.muted,
      field('Level').value,
    ]).toStrictEqual([false, true, '0.7']);
  });

  it.each([
    {ids: ['first'], removeButtons: 0},
    {ids: ['first', 'second'], removeButtons: 1},
  ])(
    'shows $removeButtons × for the first of $ids.length rows',
    ({ids, removeButtons}) => {
      renderLine(
        storeOfRows(ids.map((id: string): Row => openingRow(id))),
        'first',
      );

      expect(
        screen.queryAllByRole('button', {name: 'Remove row 1'}).length,
      ).toBe(removeButtons);
    },
  );

  it('removes its own row on ×', async () => {
    const store: AppStore = storeOfRows([
      openingRow('first'),
      openingRow('second'),
    ]);
    renderLine(store, 'second');

    await userEvent.click(screen.getByRole('button', {name: 'Remove row 2'}));

    expect(store.getState().rows.allIds).toStrictEqual(['first']);
  });

  it('takes the next lower number when a row above it is removed: row 3 becomes row 2', () => {
    const store: AppStore = storeOfRows([
      openingRow('first'),
      openingRow('second'),
      openingRow('third'),
    ]);
    renderLine(store, 'third');

    act(() => {
      store.dispatch(rowRemoved('second'));
    });

    expect([
      lineName(),
      screen
        .getByRole('button', {name: /^Remove row/})
        .getAttribute('aria-label'),
    ]).toStrictEqual(['Row 2', 'Remove row 2']);
  });
});
