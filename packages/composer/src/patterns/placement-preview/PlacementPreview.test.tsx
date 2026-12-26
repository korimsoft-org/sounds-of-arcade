import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, render} from '@testing-library/react';
import {Provider} from 'react-redux';
import {BeatUnit} from '../../song/time-signature.ts';
import type {AppStore} from '../../store/store.ts';
import type {SongColumn} from '../../track/track.ts';
import {aPattern} from '../a-pattern.ts';
import {aSongStore} from '../a-song-store.ts';
import {PatternUnit} from '../pattern.ts';
import {columnPointedAt, patternPicked} from '../placementSlice.ts';
import PlacementPreview from './PlacementPreview.tsx';

let store: AppStore;
let page: HTMLElement;

function pointAt(column: SongColumn): void {
  act(() => {
    store.dispatch(columnPointedAt(column));
  });
}

function preview(): HTMLElement | null {
  return page.querySelector('.placement-preview');
}

describe('PlacementPreview', () => {
  beforeEach(() => {
    store = aSongStore({
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
      bars: 2,
      drumPatterns: [
        aPattern({
          id: 'long-fill',
          unit: PatternUnit.Beat,
          unitCount: 2,
          timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
        }),
      ],
    });
    page = render(
      <Provider store={store}>
        <PlacementPreview />
      </Provider>,
    ).container;
  });

  it('shows nothing while no pattern is picked', () => {
    pointAt({bar: 0, position: 0});

    expect(preview()).toBeNull();
  });

  it('covers the beats the picked pattern would take', () => {
    store.dispatch(patternPicked('long-fill'));
    pointAt({bar: 1, position: 6});

    expect([
      preview()?.style.left,
      preview()?.style.width,
      preview()?.className,
    ]).toStrictEqual([
      'calc(20 * var(--cell-size))',
      'calc(8 * var(--cell-size))',
      'placement-preview',
    ]);
  });

  it('marks a place where the pattern would cross the end of the bar as refused', () => {
    store.dispatch(patternPicked('long-fill'));
    pointAt({bar: 0, position: 12});

    expect(preview()?.className).toBe('placement-preview is-refused');
  });
});
