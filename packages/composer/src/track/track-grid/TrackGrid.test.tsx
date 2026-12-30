import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {act, fireEvent, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {fakeScrollIntoView} from '../../fixtures/fake-scroll-into-view.ts';
import {getCell, queryCell} from '../../fixtures/hit-cells.ts';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import {
  barCountSet,
  denominatorPicked,
  numeratorSet,
} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {PatternUnit} from '../../patterns/pattern.ts';
import {sliceStateOf} from '../../store/slice-state.ts';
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

describe('TrackGrid', () => {
  fakeScrollIntoView();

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
    const hasBeatFourInFourFour: boolean = queryCell('Kick', 1, 13) !== null;

    act(() => {
      store.dispatch(numeratorSet(3));
    });

    expect([
      hasBeatFourInFourFour,
      queryCell('Kick', 1, 13) !== null,
      queryCell('Kick', 1, 12) !== null,
    ]).toStrictEqual([true, false, true]);
  });

  it('lights up the place of a picked pattern until the pointer leaves the grid', async () => {
    const fourFour: TimeSignature = {
      numerator: 4,
      denominator: BeatUnit.Quarter,
    };
    store = aSongStore({
      timeSignature: fourFour,
      bars: 2,
      drumPatterns: sliceStateOf([
        aPattern({
          id: 'verse',
          unit: PatternUnit.Bar,
          unitCount: 1,
          timeSignature: fourFour,
        }),
      ]),
    });
    store.dispatch(patternPicked('verse'));
    const grid: HTMLElement = renderGrid();
    const cell: HTMLElement = getCell('Kick', 1, 1);

    await userEvent.hover(cell);
    const litPlaceCount: number =
      grid.querySelectorAll('.placement-preview').length;
    await userEvent.unhover(cell);

    expect([
      litPlaceCount,
      grid.querySelectorAll('.placement-preview').length,
    ]).toStrictEqual([1, 0]);
  });

  it('takes the focus along when the arrow keys mark a beat of the next bar: in 7/8 the eighth beat of the song is in bar 2', async () => {
    store = aSongStore({
      timeSignature: {numerator: 7, denominator: BeatUnit.Eighth},
      bars: 2,
    });
    renderGrid();
    screen.getByRole('button', {name: 'Mark beats in bar 1'}).focus();

    await userEvent.keyboard('{Enter}{ArrowRight>7/}');

    expect([
      document.activeElement?.getAttribute('aria-label'),
      store.getState().placement.markedBeats,
    ]).toStrictEqual(['Mark beats in bar 2', {from: 7, to: 7}]);
  });

  it('takes the focus along when Shift+Right marks beats of the next bar too', async () => {
    store = aSongStore({
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
      bars: 2,
    });
    renderGrid();
    screen.getByRole('button', {name: 'Mark beats in bar 1'}).focus();

    await userEvent.keyboard(
      '{Enter}{ArrowRight}{Shift>}{ArrowRight>4/}{/Shift}',
    );

    expect([
      document.activeElement?.getAttribute('aria-label'),
      store.getState().placement.markedBeats,
    ]).toStrictEqual(['Mark beats in bar 2', {from: 1, to: 5}]);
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
