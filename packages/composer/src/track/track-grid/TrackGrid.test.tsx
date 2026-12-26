import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {act, fireEvent, screen} from '@testing-library/react';
import {renderWithPlayer} from '../../playback/player-provider/render-with-player.tsx';
import {
  barCountSet,
  denominatorPicked,
  numeratorSet,
} from '../../song/songSlice.ts';
import {BeatUnit} from '../../song/time-signature.ts';
import {starterPatterns} from '../../patterns/starter-patterns.ts';
import {patternPicked} from '../../patterns/placementSlice.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import TrackGrid from './TrackGrid.tsx';

let store: AppStore;

function renderGrid(): HTMLElement {
  return renderWithPlayer(
    <TrackGrid
      lines={[
        {key: 36, name: 'Kick'},
        {key: 38, name: 'Snare'},
      ]}
    />,
    store,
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

  it('redraws its bars for another time signature: beat 4 has a cell in 4/4 and none in 3/4, which has 12 columns', () => {
    store.dispatch(numeratorSet(4));
    store.dispatch(denominatorPicked(BeatUnit.Quarter));
    renderGrid();
    const beatFour: string = 'Kick, bar 1, sixteenth 13';
    const hasBeatFourInFourFour: boolean = cellNames().includes(beatFour);

    act(() => {
      store.dispatch(numeratorSet(3));
    });

    expect([
      hasBeatFourInFourFour,
      cellNames().includes(beatFour),
      cellNames().includes('Kick, bar 1, sixteenth 12'),
    ]).toStrictEqual([true, false, true]);
  });

  it('lights up the place of a picked pattern until the pointer leaves the grid', () => {
    store.dispatch(patternPicked(starterPatterns[0].id));
    const grid: HTMLElement = renderGrid();
    const cell: HTMLElement = screen.getByRole('button', {
      name: 'Kick, bar 1, sixteenth 1',
    });

    fireEvent.pointerEnter(cell);
    const litPlaceCount: number =
      grid.querySelectorAll('.placement-preview').length;
    fireEvent.pointerLeave(grid.querySelector('.track-bars') ?? grid);

    expect([
      litPlaceCount,
      grid.querySelectorAll('.placement-preview').length,
    ]).toStrictEqual([1, 0]);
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
    const scroller: Element | null = renderGrid().querySelector('.virtual-row');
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
