import {beforeEach, describe, expect, it} from '@jest/globals';
import {act} from '@testing-library/react';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {barCountSet} from '../../song/songSlice.ts';
import {BeatUnit} from '../../song/time-signature.ts';
import type {AppStore} from '../../store/store.ts';
import {beatsMarked} from '../placementSlice.ts';
import MarkedBeats from './MarkedBeats.tsx';

let store: AppStore;
let page: HTMLElement;

function mark(): HTMLElement | null {
  return page.querySelector<HTMLElement>('.marked-beats');
}

describe('MarkedBeats', () => {
  beforeEach(() => {
    store = aSongStore({
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
      bars: 2,
    });
    page = renderWithStore(<MarkedBeats />, store).container;
  });

  it('covers the marked beats, whichever way they were dragged', () => {
    act(() => {
      store.dispatch(beatsMarked({bar: 1, from: 2, to: 1}));
    });

    expect([mark()?.style.left, mark()?.style.width]).toStrictEqual([
      'calc(20 * var(--cell-size))',
      'calc(8 * var(--cell-size))',
    ]);
  });

  it('shows nothing before beats are marked, or once a shorter song hides them', () => {
    const markOnOpening: HTMLElement | null = mark();
    act(() => {
      store.dispatch(beatsMarked({bar: 1, from: 0, to: 0}));
      store.dispatch(barCountSet(1));
    });

    expect([markOnOpening, mark()]).toStrictEqual([null, null]);
  });
});
