import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {barCountSet, blockPlaced} from '../../song/songSlice.ts';
import {BeatUnit} from '../../song/time-signature.ts';
import type {AppStore} from '../../store/store.ts';
import {aPattern} from '../a-pattern.ts';
import {aSongStore} from '../a-song-store.ts';
import {PatternUnit} from '../pattern.ts';
import TrackBlocks from './TrackBlocks.tsx';

let store: AppStore;

function blockNames(): (string | null)[] {
  return screen
    .queryAllByRole('button')
    .map((block: HTMLElement) => block.getAttribute('aria-label'));
}

describe('TrackBlocks', () => {
  beforeEach(() => {
    store = aSongStore({
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
      bars: 2,
      drumPatterns: [
        aPattern({
          id: 'verse',
          name: 'Verse',
          unit: PatternUnit.Bar,
          unitCount: 1,
          timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
        }),
      ],
      drumBlocks: [],
    });
    store.dispatch(
      blockPlaced({patternId: 'verse', column: {bar: 0, position: 0}}),
    );
    store.dispatch(
      blockPlaced({patternId: 'verse', column: {bar: 1, position: 0}}),
    );
    render(
      <Provider store={store}>
        <TrackBlocks />
        <input type="number" aria-label="A number" />
      </Provider>,
    );
  });

  it('names each block after its pattern and its bar', () => {
    expect(blockNames()).toStrictEqual(['Verse, bar 1', 'Verse, bar 2']);
  });

  it('hides a block past the end of a shortened song', () => {
    act(() => {
      store.dispatch(barCountSet(1));
    });

    expect(blockNames()).toStrictEqual(['Verse, bar 1']);
  });

  it.each(['Delete', 'Backspace'])(
    'removes only the clicked block on %s',
    (key: string) => {
      fireEvent.click(screen.getByRole('button', {name: 'Verse, bar 1'}));
      fireEvent.keyDown(document.body, {key});

      expect(blockNames()).toStrictEqual(['Verse, bar 2']);
    },
  );

  it('keeps the clicked block on Delete in a number field', () => {
    fireEvent.click(screen.getByRole('button', {name: 'Verse, bar 1'}));
    fireEvent.keyDown(screen.getByLabelText('A number'), {key: 'Delete'});

    expect(blockNames()).toStrictEqual(['Verse, bar 1', 'Verse, bar 2']);
  });
});
