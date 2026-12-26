import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {barCountSet, numeratorSet} from '../../song/songSlice.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import TrackGrid from './TrackGrid.tsx';

let store: AppStore;

function renderGrid(): HTMLElement {
  return render(
    <Provider store={store}>
      <TrackGrid
        lines={[
          {key: 36, name: 'Kick'},
          {key: 38, name: 'Snare'},
        ]}
      />
    </Provider>,
  ).container;
}

function barNames(): (string | null)[] {
  return screen
    .getAllByRole('group')
    .map((bar: HTMLElement) => bar.getAttribute('aria-label'));
}

function cellNames(): (string | null)[] {
  return screen
    .getAllByRole('button')
    .map((cell: HTMLElement) => cell.getAttribute('aria-label'));
}

describe('TrackGrid', () => {
  beforeEach(() => {
    store = createAppStore();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('names its lines', () => {
    renderGrid();

    expect([
      screen.queryByText('Kick'),
      screen.queryByText('Snare'),
    ]).not.toContain(null);
  });

  it('redraws its bars for another time signature: 12 columns in 3/4, so a hit on beat 4 has no cell', () => {
    renderGrid();
    const beatFour: string = 'Kick, bar 1, sixteenth 13';
    const hasBeatFourOnOpening: boolean = cellNames().includes(beatFour);

    act(() => {
      store.dispatch(numeratorSet(3));
    });

    expect([
      hasBeatFourOnOpening,
      cellNames().includes(beatFour),
      cellNames().includes('Kick, bar 1, sixteenth 12'),
    ]).toStrictEqual([true, false, true]);
  });

  it('follows the length of the song', () => {
    renderGrid();

    act(() => {
      store.dispatch(barCountSet(3));
    });

    expect(barNames()).toStrictEqual(['Bar 1', 'Bar 2', 'Bar 3']);
  });

  it('draws only the bars around the view, and others once it is scrolled', () => {
    jest
      .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockReturnValue(2000);
    jest.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(150);
    store.dispatch(barCountSet(20));
    const scroller: Element | null =
      renderGrid().querySelector('.bars-scroller');
    const barsOnOpening: (string | null)[] = barNames();

    if (scroller !== null) {
      fireEvent.scroll(scroller, {target: {scrollLeft: 1000}});
    }

    expect([barsOnOpening, barNames()]).toStrictEqual([
      ['Bar 1', 'Bar 2', 'Bar 3'],
      ['Bar 10', 'Bar 11', 'Bar 12', 'Bar 13'],
    ]);
  });
});
