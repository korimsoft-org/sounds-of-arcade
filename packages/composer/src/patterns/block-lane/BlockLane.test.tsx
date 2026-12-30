import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {selectBlocks} from '../../song/selectors.ts';
import {barCountSet} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {fakeScrollIntoView} from '../../fixtures/fake-scroll-into-view.ts';
import {fakePointerCapture} from '../../fixtures/fake-pointer-capture.ts';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import type {SongColumn} from '../../track/track.ts';
import type {Block} from '../block.ts';
import {type Pattern, PatternUnit} from '../pattern.ts';
import {
  type MarkedBeats,
  beatsMarked,
  patternPicked,
} from '../placementSlice.ts';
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
let lane: HTMLElement;

async function moveTo(clientX: number): Promise<void> {
  await userEvent.pointer({target: lane, coords: {clientX}});
}

async function clickAt(clientX: number): Promise<void> {
  await userEvent.pointer({
    keys: '[MouseLeft]',
    target: lane,
    coords: {clientX},
  });
}

describe('BlockLane', () => {
  fakePointerCapture();
  fakeScrollIntoView();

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
    renderWithStore(
      <BlockLane bar={1} columnsPerBar={columnsPerBar} columnsPerBeat={4} />,
      store,
    );
    lane = screen.getByRole('button', {name: 'Mark beats in bar 2'});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('places the picked pattern on the beat under the pointer', async () => {
    store.dispatch(patternPicked('fill'));

    await clickAt(middleOfColumn(9));

    expect(selectBlocks(store.getState())).toMatchObject([
      {patternId: 'fill', bar: 1, position: 8},
    ]);
  });

  it('tells which column the pointer is on while a pattern is picked', async () => {
    store.dispatch(patternPicked('fill'));

    await moveTo(middleOfColumn(9));

    expect(selectPointedColumn(store.getState())).toStrictEqual({
      bar: 1,
      position: 9,
    });
  });

  it('marks the clicked beat while no pattern is picked', async () => {
    await clickAt(middleOfColumn(9));

    expect(store.getState().placement.markedBeats).toStrictEqual({
      from: 6,
      to: 6,
    });
  });

  it('marks the beats of a drag into the bar before: from beat 3 of bar 2 back to beat 3 of bar 1', async () => {
    await userEvent.pointer([
      {
        keys: '[MouseLeft>]',
        target: lane,
        coords: {clientX: middleOfColumn(9)},
      },
      {target: lane, coords: {clientX: middleOfColumn(-6)}},
      {keys: '[/MouseLeft]', target: lane},
    ]);

    expect(store.getState().placement.markedBeats).toStrictEqual({
      from: 6,
      to: 2,
    });
  });

  it('places nothing while no pattern is picked', async () => {
    await moveTo(middleOfColumn(9));
    await clickAt(middleOfColumn(9));

    expect([
      selectPointedColumn(store.getState()),
      selectBlocks(store.getState()),
    ]).toStrictEqual([null, []]);
  });

  it('marks nothing when the Tab key reaches it', async () => {
    await userEvent.tab();

    expect([
      document.activeElement,
      store.getState().placement.markedBeats,
    ]).toStrictEqual([lane, null]);
  });

  it.each([
    {keyName: 'Enter', keys: '{Enter}'},
    {keyName: 'Space', keys: ' '},
    {keyName: 'the first Right', keys: '{ArrowRight}'},
    {keyName: 'the first Left', keys: '{ArrowLeft}'},
  ])('marks the first beat of the bar on $keyName', async ({keys}) => {
    await userEvent.tab();
    await userEvent.keyboard(keys);

    expect(store.getState().placement.markedBeats).toStrictEqual({
      from: 4,
      to: 4,
    });
  });

  it('starts at its first beat when another bar has the mark', async () => {
    store.dispatch(beatsMarked({from: 2, to: 2}));

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');

    expect(store.getState().placement.markedBeats).toStrictEqual({
      from: 4,
      to: 4,
    });
  });

  it('carries on from a clicked beat: Shift+Left adds the beat before it', async () => {
    await clickAt(middleOfColumn(9));
    await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}');

    expect(store.getState().placement.markedBeats).toStrictEqual({
      from: 6,
      to: 5,
    });
  });

  it('ends a drag past the end of the song at its last beat', async () => {
    await userEvent.pointer([
      {
        keys: '[MouseLeft>]',
        target: lane,
        coords: {clientX: middleOfColumn(9)},
      },
      {target: lane, coords: {clientX: middleOfColumn(40)}},
      {keys: '[/MouseLeft]', target: lane},
    ]);

    expect(store.getState().placement.markedBeats).toStrictEqual({
      from: 6,
      to: 7,
    });
  });

  it('carries on from a mark that began in the bar before and reaches this one', async () => {
    store.dispatch(beatsMarked({from: 1, to: 4}));

    await userEvent.tab();
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');

    expect(store.getState().placement.markedBeats).toStrictEqual({
      from: 1,
      to: 5,
    });
  });

  it('leaves Alt+Left, which goes back a page, to the browser', async () => {
    await userEvent.tab();
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');

    expect(store.getState().placement.markedBeats).toBeNull();
  });

  it('scrolls its whole bar into view when the Tab key reaches it', async () => {
    await userEvent.tab();

    expect(jest.mocked(lane.scrollIntoView).mock.contexts).toStrictEqual([
      lane,
    ]);
  });

  it('scrolls back to its own bar and keeps the mark when the bar to go to is not drawn', async () => {
    store.dispatch(beatsMarked({from: 4, to: 4}));
    await userEvent.tab();
    jest.mocked(lane.scrollIntoView).mockClear();

    await userEvent.keyboard('{ArrowLeft}');

    expect([
      jest.mocked(lane.scrollIntoView).mock.contexts,
      store.getState().placement.markedBeats,
    ]).toStrictEqual([[lane], {from: 4, to: 4}]);
  });

  it.each<{keyName: string; keys: string; expected: MarkedBeats}>([
    {
      keyName: 'Shift+Left takes one beat off its far end',
      keys: '{Shift>}{ArrowLeft}{/Shift}',
      expected: {from: 4, to: 79},
    },
    {
      keyName: 'Right starts again at the first beat of this bar',
      keys: '{ArrowRight}',
      expected: {from: 4, to: 4},
    },
  ])(
    'with a mark from this bar to bar 21, which is not drawn: $keyName',
    async ({keys, expected}) => {
      store.dispatch(barCountSet(30));
      store.dispatch(beatsMarked({from: 4, to: 80}));

      await userEvent.tab();
      await userEvent.keyboard(keys);

      expect([
        document.activeElement,
        store.getState().placement.markedBeats,
      ]).toStrictEqual([lane, expected]);
    },
  );

  it('takes the focus on a click in a browser that does not focus a clicked button, as Safari', async () => {
    lane.addEventListener('mousedown', (event: MouseEvent) =>
      event.preventDefault(),
    );

    await clickAt(middleOfColumn(9));

    expect(document.activeElement).toBe(lane);
  });

  it('lights up the start of the bar for a picked pattern when the Tab key reaches it, and Enter places it there', async () => {
    store.dispatch(patternPicked('fill'));

    await userEvent.tab();
    const pointedColumn: SongColumn | null = selectPointedColumn(
      store.getState(),
    );
    await userEvent.keyboard('{Enter}');

    expect([pointedColumn, selectBlocks(store.getState())]).toMatchObject([
      {bar: 1, position: 0},
      [{patternId: 'fill', bar: 1, position: 0}],
    ]);
  });

  it('marks nothing by the arrow keys while a pattern is picked', async () => {
    store.dispatch(patternPicked('fill'));

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');

    expect(store.getState().placement).toMatchObject({
      pickedPatternId: 'fill',
      markedBeats: null,
    });
  });
});
