import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, fireEvent, screen} from '@testing-library/react';
import {barClicked, barsDragged} from '../../playback/playbackSlice.ts';
import {selectBlocks} from '../../song/selectors.ts';
import {numeratorSet} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import type {Block} from '../block.ts';
import {type Pattern, PatternUnit} from '../pattern.ts';
import PatternPicker from './PatternPicker.tsx';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

const barVerse: Pattern = aPattern({
  id: 'verse',
  name: 'Verse',
  unit: PatternUnit.Bar,
  unitCount: 1,
  timeSignature: fourFour,
});

const beatFill: Pattern = aPattern({
  id: 'fill',
  name: 'Fill',
  unit: PatternUnit.Beat,
  unitCount: 1,
  timeSignature: fourFour,
});

let store: AppStore;

function patternButton(name: string): HTMLButtonElement {
  return screen.getByRole('button', {name});
}

function isPicked(name: string): boolean {
  return patternButton(name).getAttribute('aria-pressed') === 'true';
}

describe('PatternPicker', () => {
  beforeEach(() => {
    store = aSongStore({
      timeSignature: fourFour,
      bars: 4,
      drumBlocks: sliceStateOf<Block>([]),
      drumPatterns: sliceStateOf([barVerse, beatFill]),
    });
    renderWithStore(<PatternPicker />, store);
  });

  it('picks one pattern at a time', () => {
    fireEvent.click(patternButton('Verse'));
    fireEvent.click(patternButton('Fill'));

    expect([isPicked('Verse'), isPicked('Fill')]).toStrictEqual([false, true]);
  });

  it.each([
    {
      name: 'a second click',
      unpick: () => fireEvent.click(patternButton('Fill')),
    },
    {
      name: 'Escape',
      unpick: () => fireEvent.keyDown(document.body, {key: 'Escape'}),
    },
  ])('unpicks a pattern on $name', ({unpick}) => {
    fireEvent.click(patternButton('Fill'));
    const isPickedAfterClick: boolean = isPicked('Fill');

    unpick();

    expect([isPickedAfterClick, isPicked('Fill')]).toStrictEqual([true, false]);
  });

  it('greys out the patterns that do not fit the time signature', () => {
    act(() => {
      store.dispatch(numeratorSet(3));
    });

    expect([
      patternButton('Verse').disabled,
      patternButton('Fill').disabled,
    ]).toStrictEqual([true, false]);
  });

  it('puts a clicked pattern into the bars chosen before it, and picks nothing', () => {
    act(() => {
      store.dispatch(barsDragged({from: 3, to: 1}));
    });

    fireEvent.click(patternButton('Verse'));

    expect([
      selectBlocks(store.getState()).map((block: Block) => block.bar),
      isPicked('Verse'),
    ]).toStrictEqual([[1, 2, 3], false]);
  });

  it('puts a clicked pattern into the marked bars while the picked one does not fit the time signature', () => {
    fireEvent.click(patternButton('Verse'));
    act(() => {
      store.dispatch(numeratorSet(3));
      store.dispatch(barsDragged({from: 1, to: 2}));
    });

    fireEvent.click(patternButton('Fill'));

    expect(selectBlocks(store.getState())).toMatchObject([
      {patternId: 'fill', bar: 1, position: 0},
    ]);
  });

  it('says where the next click puts a pattern', () => {
    function hint(): string | null {
      return screen.getByRole('status').textContent;
    }
    const openingHint: string | null = hint();
    fireEvent.click(patternButton('Fill'));
    const pickedHint: string | null = hint();
    fireEvent.keyDown(document.body, {key: 'Escape'});
    act(() => {
      store.dispatch(barClicked(1));
    });
    const oneBarHint: string | null = hint();
    act(() => {
      store.dispatch(barsDragged({from: 0, to: 2}));
    });

    expect([openingHint, pickedHint, oneBarHint, hint()]).toStrictEqual([
      'Click a pattern, then its place on the grid',
      'Click the grid to place Fill',
      'Click a pattern to put it into bar 2',
      'Click a pattern to put it into bars 1 to 3',
    ]);
  });
});
