import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {editEnded, undone} from '../../undo/undoable.ts';
import {
  selectBarCount,
  selectBeatsPerMinute,
  selectTimeSignature,
} from '../selectors.ts';
import {barCountSet} from '../songSlice.ts';
import SongSettings from './SongSettings.tsx';

let store: AppStore;

function field(label: string): HTMLInputElement {
  return screen.getByLabelText(label);
}

function type(label: string, text: string): void {
  fireEvent.change(field(label), {target: {value: text}});
}

describe('SongSettings', () => {
  beforeEach(() => {
    store = createAppStore();
    render(
      <Provider store={store}>
        <SongSettings />
      </Provider>,
    );
  });

  it('sets the time signature', () => {
    type('Time signature', '7');
    type('Time signature, bottom number', '8');

    expect(selectTimeSignature(store.getState())).toStrictEqual({
      numerator: 7,
      denominator: 8,
    });
  });

  it('offers 2, 4, 8 and 16 as the bottom number', () => {
    expect(
      screen
        .getAllByRole('option')
        .map((option: HTMLElement) => option.textContent),
    ).toStrictEqual(['2', '4', '8', '16']);
  });

  it('sets the tempo and the length', () => {
    type('Tempo (BPM)', '90');
    type('Length (bars)', '16');

    expect([
      selectBeatsPerMinute(store.getState()),
      selectBarCount(store.getState()),
    ]).toStrictEqual([90, 16]);
  });

  it('makes one change to undo of a number typed digit by digit, and another after leaving the field', () => {
    act(() => {
      store.dispatch(barCountSet(4));
      store.dispatch(editEnded());
    });
    type('Length (bars)', '1');
    type('Length (bars)', '16');
    fireEvent.blur(field('Length (bars)'));
    type('Length (bars)', '32');

    act(() => {
      store.dispatch(undone());
    });
    const barCountAfterOneUndo: number = selectBarCount(store.getState());
    act(() => {
      store.dispatch(undone());
    });

    expect([
      barCountAfterOneUndo,
      selectBarCount(store.getState()),
    ]).toStrictEqual([16, 4]);
  });
});
