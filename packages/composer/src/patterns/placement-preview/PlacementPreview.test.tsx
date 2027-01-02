import {beforeEach, describe, expect, it} from '@jest/globals';
import {act} from '@testing-library/react';
import {blockPlaced} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import type {SongColumn} from '../../track/track.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {type Pattern} from '../pattern.ts';
import {selectBlocks} from '../../song/selectors.ts';
import {
  blockDragged,
  columnPointedAt,
  patternPicked,
} from '../placementSlice.ts';
import PlacementPreview from './PlacementPreview.tsx';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

const twoBeatFill: Pattern = aPattern({
  id: 'long-fill',
  beatCount: 2,
  timeSignature: fourFour,
});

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
      timeSignature: fourFour,
      bars: 2,
      drumPatterns: sliceStateOf([twoBeatFill]),
    });
    page = renderWithStore(<PlacementPreview />, store).container;
  });

  it('shows nothing while no pattern is picked', () => {
    pointAt({bar: 0, position: 0});

    expect(preview()).toBeNull();
  });

  it('covers the beats the picked pattern would take', () => {
    store.dispatch(patternPicked(twoBeatFill.id));
    pointAt({bar: 1, position: 6});

    expect([
      preview()?.style.left,
      preview()?.style.width,
      preview()?.className,
    ]).toStrictEqual([
      'calc(20 * var(--column-width))',
      'calc(8 * var(--column-width))',
      'placement-preview',
    ]);
  });

  it('marks a place where the pattern would cross the end of the song as refused', () => {
    store.dispatch(patternPicked(twoBeatFill.id));
    pointAt({bar: 1, position: 12});

    expect(preview()?.className).toBe('placement-preview is-refused');
  });

  it.each([
    {
      place: 'half over a block of the same pattern',
      position: 4,
      className: 'placement-preview is-refused',
    },
    {
      place: 'right after a block of the same pattern',
      position: 8,
      className: 'placement-preview',
    },
  ])('has the class "$className" $place', ({position, className}) => {
    store.dispatch(
      blockPlaced({
        patternId: twoBeatFill.id,
        column: {bar: 0, position: 0},
      }),
    );
    store.dispatch(patternPicked(twoBeatFill.id));
    pointAt({bar: 0, position});

    expect(preview()?.className).toBe(className);
  });

  it('accepts a place half over the block that is dragged itself', () => {
    store.dispatch(
      blockPlaced({
        patternId: twoBeatFill.id,
        column: {bar: 0, position: 0},
      }),
    );
    store.dispatch(
      blockDragged({
        blockId: selectBlocks(store.getState())[0].id,
        patternId: twoBeatFill.id,
      }),
    );
    pointAt({bar: 0, position: 4});

    expect(preview()?.className).toBe('placement-preview');
  });
});
