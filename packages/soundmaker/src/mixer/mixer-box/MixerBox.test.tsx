import {describe, expect, it} from '@jest/globals';
import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {Provider} from 'react-redux';
import {Wave} from 'sounds-of-arcade-synth';
import {initialSettings as initialOscillator} from '../../oscillator-box/settings.ts';
import {rowAdded} from '../../row/rowsSlice.ts';
import {type Row, openingRow, rowsOf} from '../../row/settings.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import MixerBox from './MixerBox.tsx';

function renderMixer(store: AppStore): void {
  render(
    <Provider store={store}>
      <MixerBox />
    </Provider>,
  );
}

function rowLine(name: string): HTMLElement {
  return screen.getByRole('group', {name});
}

function lineNames(): (string | null)[] {
  return screen
    .getAllByRole('group')
    .map(
      (line: HTMLElement) => line.querySelector('legend')?.textContent ?? null,
    );
}

function fieldIn(line: HTMLElement, label: string): HTMLInputElement {
  return within(line).getByLabelText<HTMLInputElement>(label);
}

function typeInto(field: HTMLInputElement, text: string): void {
  fireEvent.change(field, {target: {value: text}});
  fireEvent.blur(field);
}

function clippingWarning(): string | null {
  return screen.getByRole('status').textContent;
}

function storeOfTwoRows(): AppStore {
  return createAppStore({
    rows: rowsOf([openingRow('first'), openingRow('second')]),
  });
}

// A square of duty 1 stays high: two rows of it at level 0.7 peak together at 1.4.
const steadyHigh: Row['oscillator'] = {
  ...initialOscillator,
  wave: Wave.Square,
  duty: 1,
};

function storeThatClips(): AppStore {
  return createAppStore({
    rows: rowsOf([
      {...openingRow('first'), oscillator: steadyHigh, level: 0.7},
      {...openingRow('second'), oscillator: steadyHigh, level: 0.7},
    ]),
  });
}

describe('MixerBox', () => {
  it('is the Mixer panel', () => {
    renderMixer(createAppStore());

    expect(screen.getByRole('region', {name: 'Mixer'})).not.toBeNull();
  });

  it('shows a line for each row, named by its number, with level 1, delay 0 and mute off on opening', () => {
    renderMixer(storeOfTwoRows());

    expect({
      names: lineNames(),
      first: [
        fieldIn(rowLine('Row 1'), 'Level').value,
        fieldIn(rowLine('Row 1'), 'Delay (s)').value,
        within(rowLine('Row 1')).getByRole<HTMLInputElement>('switch', {
          name: 'Mute',
        }).checked,
      ],
    }).toStrictEqual({
      names: ['Row 1', 'Row 2'],
      first: ['1', '0', false],
    });
  });

  it.each([
    {label: 'Level', typed: '0.4', field: 'level', set: 0.4},
    {label: 'Level', typed: '3', field: 'level', set: 1},
    {label: 'Delay (s)', typed: '0.25', field: 'delay', set: 0.25},
    {label: 'Delay (s)', typed: '9', field: 'delay', set: 5},
  ] as const)(
    'sets the $field of its own row: $typed typed in row 2 gives $set',
    ({label, typed, field, set}) => {
      const store: AppStore = storeOfTwoRows();
      renderMixer(store);

      typeInto(fieldIn(rowLine('Row 2'), label), typed);

      expect([
        store.getState().rows.byId.first[field],
        store.getState().rows.byId.second[field],
      ]).toStrictEqual([openingRow('first')[field], set]);
    },
  );

  it('mutes its own row and keeps its level: row 2 at 0.7', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([
        openingRow('first'),
        {...openingRow('second'), level: 0.7},
      ]),
    });
    renderMixer(store);

    fireEvent.click(
      within(rowLine('Row 2')).getByRole('switch', {name: 'Mute'}),
    );

    expect([
      store.getState().rows.byId.second.muted,
      fieldIn(rowLine('Row 2'), 'Level').value,
    ]).toStrictEqual([true, '0.7']);
  });

  it('shows no × while there is one row', () => {
    renderMixer(createAppStore({rows: rowsOf([openingRow('first')])}));

    expect(screen.queryByRole('button', {name: /^Remove row/})).toBeNull();
  });

  it('shows a × on every line, the first too, while there are two rows or more', () => {
    renderMixer(storeOfTwoRows());

    expect(
      screen
        .getAllByRole('button', {name: /^Remove row/})
        .map((button: HTMLElement) => button.getAttribute('aria-label')),
    ).toStrictEqual(['Remove row 1', 'Remove row 2']);
  });

  it('removes its row on ×, and the rows below move up and take the next lower number: row 3 becomes row 2', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([
        openingRow('first'),
        openingRow('second'),
        {...openingRow('third'), level: 0.3},
      ]),
    });
    renderMixer(store);

    fireEvent.click(screen.getByRole('button', {name: 'Remove row 2'}));

    expect({
      ids: store.getState().rows.allIds,
      names: lineNames(),
      secondLevel: fieldIn(rowLine('Row 2'), 'Level').value,
    }).toStrictEqual({
      ids: ['first', 'third'],
      names: ['Row 1', 'Row 2'],
      secondLevel: '0.3',
    });
  });

  it('shows a line for a row added later', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([openingRow('first')]),
    });
    renderMixer(store);

    act(() => {
      store.dispatch(rowAdded());
    });

    expect(lineNames()).toStrictEqual(['Row 1', 'Row 2']);
  });

  it.each([
    {typed: '0.6', set: 0.6},
    {typed: '2', set: 1},
  ])('sets the master level: $typed typed gives $set', ({typed, set}) => {
    const store: AppStore = createAppStore();
    renderMixer(store);

    typeInto(screen.getByLabelText<HTMLInputElement>('Master level'), typed);

    expect(store.getState().masterLevel).toBe(set);
  });

  it('warns while the mix clips: two rows at level 0.7 peak together at 1.4', () => {
    renderMixer(storeThatClips());

    expect(clippingWarning()).toBe('⚠ The mix clips');
  });

  it('shows no warning while the mix stays within -1 to 1: one row at level 1', () => {
    renderMixer(createAppStore({rows: rowsOf([openingRow('first')])}));

    expect(clippingWarning()).toBe('');
  });

  it('takes the warning away when the master level is lowered to 0.6', () => {
    renderMixer(storeThatClips());

    typeInto(screen.getByLabelText<HTMLInputElement>('Master level'), '0.6');

    expect(clippingWarning()).toBe('');
  });

  it('takes the warning away when the level of row 2 is lowered to 0.3', () => {
    renderMixer(storeThatClips());

    typeInto(fieldIn(rowLine('Row 2'), 'Level'), '0.3');

    expect(clippingWarning()).toBe('');
  });

  it('takes the warning away when a row is muted', () => {
    renderMixer(storeThatClips());

    fireEvent.click(
      within(rowLine('Row 2')).getByRole('switch', {name: 'Mute'}),
    );

    expect(clippingWarning()).toBe('');
  });
});
