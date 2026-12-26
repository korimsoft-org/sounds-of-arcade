import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {fireEvent} from '@testing-library/react';
import {selectBlocks} from '../../song/selectors.ts';
import {BeatUnit} from '../../song/time-signature.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import type {AppStore} from '../../store/store.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {PatternUnit} from '../pattern.ts';
import {patternPicked} from '../placementSlice.ts';
import {selectPointedColumn} from '../selectors.ts';
import BlockLane from './BlockLane.tsx';

let store: AppStore;
let lane: Element;

describe('BlockLane', () => {
  beforeEach(() => {
    // 16 columns of 10 pixels each.
    jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(100, 0, 160, 10));
    store = aSongStore({
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
      bars: 2,
      drumPatterns: [
        aPattern({
          id: 'fill',
          unit: PatternUnit.Beat,
          unitCount: 1,
          timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
        }),
      ],
      drumBlocks: [],
    });
    const page: HTMLElement = renderWithStore(
      <BlockLane bar={1} columnsPerBar={16} />,
      store,
    ).container;
    lane = page.querySelector('.block-lane') ?? page;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('places the picked pattern on the beat under the pointer', () => {
    store.dispatch(patternPicked('fill'));

    fireEvent.click(lane, {clientX: 195});

    expect(selectBlocks(store.getState())).toMatchObject([
      {patternId: 'fill', bar: 1, position: 8},
    ]);
  });

  it('tells which column the pointer is on while a pattern is picked', () => {
    store.dispatch(patternPicked('fill'));

    fireEvent.pointerMove(lane, {clientX: 195});

    expect(selectPointedColumn(store.getState())).toStrictEqual({
      bar: 1,
      position: 9,
    });
  });

  it('does nothing while no pattern is picked', () => {
    fireEvent.pointerMove(lane, {clientX: 195});
    fireEvent.click(lane, {clientX: 195});

    expect([
      selectPointedColumn(store.getState()),
      selectBlocks(store.getState()),
    ]).toStrictEqual([null, []]);
  });
});
