import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {barClicked, barsDragged} from '../../playback/playbackSlice.ts';
import {selectBlocks} from '../../song/selectors.ts';
import {denominatorPicked, numeratorSet} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import type {Block} from '../block.ts';
import {type Pattern} from '../pattern.ts';
import {beatsMarked} from '../placementSlice.ts';
import {selectOpenPattern} from '../selectors.ts';
import PatternPicker from './PatternPicker.tsx';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

const barVerse: Pattern = aPattern({
  id: 'verse',
  name: 'Verse',
  beatCount: 4,
  timeSignature: fourFour,
});

const beatFill: Pattern = aPattern({
  id: 'fill',
  name: 'Fill',
  beatCount: 1,
  timeSignature: fourFour,
});

const shuffle: Pattern = aPattern({
  id: 'shuffle',
  name: 'Shuffle',
  beatCount: 2,
  timeSignature: {numerator: 6, denominator: BeatUnit.Eighth},
});

const nextPatternNumber = 4;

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
      drumPatterns: sliceStateOf([barVerse, beatFill, shuffle]),
      nextPatternNumber,
    });
    renderWithStore(<PatternPicker />, store);
  });

  it('picks one pattern at a time', async () => {
    await userEvent.click(patternButton('Verse'));
    await userEvent.click(patternButton('Fill'));

    expect([isPicked('Verse'), isPicked('Fill')]).toStrictEqual([false, true]);
  });

  it.each([
    {
      name: 'a second click',
      unpick: () => userEvent.click(patternButton('Fill')),
    },
    {
      name: 'Escape',
      unpick: () => userEvent.keyboard('{Escape}'),
    },
  ])('unpicks a pattern on $name', async ({unpick}) => {
    await userEvent.click(patternButton('Fill'));
    const isPickedAfterClick: boolean = isPicked('Fill');

    await unpick();

    expect([isPickedAfterClick, isPicked('Fill')]).toStrictEqual([true, false]);
  });

  it('greys out the patterns whose beats have another length: in 3/4 one from 6/8, but not one from 4/4', () => {
    act(() => {
      store.dispatch(numeratorSet(3));
    });

    expect([
      patternButton('Verse').disabled,
      patternButton('Shuffle').disabled,
    ]).toStrictEqual([false, true]);
  });

  it('opens a pattern to edit, also one that does not fit the time signature', async () => {
    await userEvent.click(screen.getByRole('button', {name: 'Edit Shuffle'}));

    expect(selectOpenPattern(store.getState())?.id).toBe('shuffle');
  });

  it.each([
    {from: 9, to: 9, hint: 'Save as pattern makes one of beat 2 of bar 3'},
    {
      from: 10,
      to: 9,
      hint: 'Save as pattern makes one of beats 2 to 3 of bar 3',
    },
    {
      from: 1,
      to: 6,
      hint: 'Save as pattern makes one of beat 2 of bar 1 to beat 3 of bar 2',
    },
  ])(
    'says "$hint" for the marked beats $from to $to, counted from 0',
    ({from, to, hint}) => {
      act(() => {
        store.dispatch(beatsMarked({from, to}));
      });

      expect(screen.getByRole('status').textContent).toBe(hint);
    },
  );

  it.each([
    {numerator: 4, denominator: BeatUnit.Quarter, beatCount: 4},
    {numerator: 6, denominator: BeatUnit.Eighth, beatCount: 2},
  ])(
    'makes and opens an empty pattern of $beatCount beats, one bar of $numerator/$denominator, on +',
    async ({numerator, denominator, beatCount}) => {
      act(() => {
        store.dispatch(numeratorSet(numerator));
        store.dispatch(denominatorPicked(denominator));
      });

      await userEvent.click(screen.getByRole('button', {name: 'New pattern'}));

      expect(selectOpenPattern(store.getState())).toMatchObject({
        name: `Pattern ${nextPatternNumber}`,
        beatCount,
        hits: [],
      });
    },
  );

  it('puts a clicked pattern into the bars chosen before it, and picks nothing', async () => {
    act(() => {
      store.dispatch(barsDragged({from: 3, to: 1}));
    });

    await userEvent.click(patternButton('Verse'));

    expect([
      selectBlocks(store.getState()).map((block: Block) => block.bar),
      isPicked('Verse'),
    ]).toStrictEqual([[1, 2, 3], false]);
  });

  it('puts a clicked pattern into the marked bars while the picked one does not fit the time signature', async () => {
    await userEvent.click(patternButton('Verse'));
    act(() => {
      store.dispatch(numeratorSet(6));
      store.dispatch(denominatorPicked(BeatUnit.Eighth));
      store.dispatch(barsDragged({from: 1, to: 2}));
    });

    await userEvent.click(patternButton('Shuffle'));

    expect(selectBlocks(store.getState())).toMatchObject([
      {patternId: 'shuffle', bar: 1, position: 0},
      {patternId: 'shuffle', bar: 2, position: 0},
    ]);
  });

  it('says where the next click puts a pattern', async () => {
    function hint(): string | null {
      return screen.getByRole('status').textContent;
    }
    const openingHint: string | null = hint();
    await userEvent.click(patternButton('Fill'));
    const pickedHint: string | null = hint();
    await userEvent.keyboard('{Escape}');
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
