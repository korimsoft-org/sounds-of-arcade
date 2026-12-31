import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {barCountSet} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {type Block, snappedBlock} from '../block.ts';
import {type Pattern} from '../pattern.ts';
import PatternBlocks from './PatternBlocks.tsx';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

const verse: Pattern = aPattern({
  id: 'verse',
  name: 'Verse',
  beatCount: 4,
  timeSignature: fourFour,
});

const verseInBothBars: Block[] = [
  snappedBlock(verse, {bar: 0, position: 0}),
  snappedBlock(verse, {bar: 1, position: 0}),
];

let store: AppStore;

function blockNames(): (string | null)[] {
  return screen
    .queryAllByRole('button')
    .map((block: HTMLElement) => block.getAttribute('aria-label'));
}

describe('PatternBlocks', () => {
  beforeEach(() => {
    store = aSongStore({
      timeSignature: fourFour,
      bars: 2,
      drumPatterns: sliceStateOf([verse]),
      drumBlocks: sliceStateOf(verseInBothBars),
    });
    renderWithStore(
      <>
        <PatternBlocks />
        <input type="number" aria-label="A number" />
      </>,
      store,
    );
  });

  it('names each block after its pattern, its bar and its beat', () => {
    expect(blockNames()).toStrictEqual([
      'Verse, bar 1, beat 1',
      'Verse, bar 2, beat 1',
    ]);
  });

  it('hides a block past the end of a shortened song', () => {
    act(() => {
      store.dispatch(barCountSet(1));
    });

    expect(blockNames()).toStrictEqual(['Verse, bar 1, beat 1']);
  });

  it.each(['Delete', 'Backspace'])(
    'removes only the clicked block on %s',
    async (key: string) => {
      await userEvent.click(
        screen.getByRole('button', {name: 'Verse, bar 1, beat 1'}),
      );
      await userEvent.keyboard(`{${key}}`);

      expect(blockNames()).toStrictEqual(['Verse, bar 2, beat 1']);
    },
  );

  it('keeps the clicked block on Delete in a number field', async () => {
    await userEvent.click(
      screen.getByRole('button', {name: 'Verse, bar 1, beat 1'}),
    );
    await userEvent.click(screen.getByLabelText('A number'));
    await userEvent.keyboard('{Delete}');

    expect(blockNames()).toStrictEqual([
      'Verse, bar 1, beat 1',
      'Verse, bar 2, beat 1',
    ]);
  });
});
