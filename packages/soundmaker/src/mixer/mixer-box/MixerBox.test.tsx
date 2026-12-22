import {describe, expect, it} from '@jest/globals';
import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {Provider} from 'react-redux';
import {rowAdded} from '../../row/rowsSlice.ts';
import {openingRow, rowsOf} from '../../row/settings.ts';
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

function storeOfTwoRows(): AppStore {
  return createAppStore({
    rows: rowsOf([openingRow('first'), openingRow('second')]),
  });
}

describe('MixerBox', () => {
  it('is the Mixer panel', () => {
    renderMixer(createAppStore());

    expect(screen.getByRole('region', {name: 'Mixer'})).not.toBeNull();
  });

  it('shows a line for each row, named by its number', () => {
    renderMixer(storeOfTwoRows());

    expect(lineNames()).toStrictEqual(['Row 1', 'Row 2']);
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
});
