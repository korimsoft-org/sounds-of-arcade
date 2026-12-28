import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {fireEvent} from '@testing-library/react';
import {selectBlocks} from '../../song/selectors.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {fakePointerCapture} from '../../fixtures/fake-pointer-capture.ts';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import type {Block} from '../block.ts';
import {type Pattern, PatternUnit} from '../pattern.ts';
import {patternPicked} from '../placementSlice.ts';
import {selectPointedColumn} from '../selectors.ts';
import BlockLane from './BlockLane.tsx';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

const beatFill: Pattern = aPattern({
  id: 'fill',
  unit: PatternUnit.Beat,
  unitCount: 1,
  timeSignature: fourFour,
});

const columnsPerBar: number = 16;
const columnWidth: number = 10;
const laneLeft: number = 100;

function middleOfColumn(position: number): number {
  return laneLeft + (position + 0.5) * columnWidth;
}

let store: AppStore;
let lane: Element;

describe('BlockLane', () => {
  fakePointerCapture();

  beforeEach(() => {
    jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(
        new DOMRect(laneLeft, 0, columnsPerBar * columnWidth, 10),
      );
    store = aSongStore({
      timeSignature: fourFour,
      bars: 2,
      drumPatterns: sliceStateOf([beatFill]),
      drumBlocks: sliceStateOf<Block>([]),
    });
    const page: HTMLElement = renderWithStore(
      <BlockLane bar={1} columnsPerBar={columnsPerBar} columnsPerBeat={4} />,
      store,
    ).container;
    lane = page.querySelector('.block-lane') ?? page;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('places the picked pattern on the beat under the pointer', () => {
    store.dispatch(patternPicked('fill'));

    fireEvent.click(lane, {clientX: middleOfColumn(9)});

    expect(selectBlocks(store.getState())).toMatchObject([
      {patternId: 'fill', bar: 1, position: 8},
    ]);
  });

  it('tells which column the pointer is on while a pattern is picked', () => {
    store.dispatch(patternPicked('fill'));

    fireEvent.pointerMove(lane, {clientX: middleOfColumn(9)});

    expect(selectPointedColumn(store.getState())).toStrictEqual({
      bar: 1,
      position: 9,
    });
  });

  it('marks the clicked beat while no pattern is picked', () => {
    fireEvent.click(lane, {clientX: middleOfColumn(9)});

    expect(store.getState().placement.markedBeats).toStrictEqual({
      bar: 1,
      from: 2,
      to: 2,
    });
  });

  it('marks the beats of a drag, which ends at the edge of the bar', () => {
    fireEvent.pointerDown(lane, {button: 0, clientX: middleOfColumn(9)});
    fireEvent.pointerMove(lane, {clientX: middleOfColumn(40)});
    fireEvent.pointerUp(lane);
    fireEvent.click(lane, {clientX: middleOfColumn(40)});

    expect(store.getState().placement.markedBeats).toStrictEqual({
      bar: 1,
      from: 2,
      to: 3,
    });
  });

  it('places nothing while no pattern is picked', () => {
    fireEvent.pointerMove(lane, {clientX: middleOfColumn(9)});
    fireEvent.click(lane, {clientX: middleOfColumn(9)});

    expect([
      selectPointedColumn(store.getState()),
      selectBlocks(store.getState()),
    ]).toStrictEqual([null, []]);
  });
});
