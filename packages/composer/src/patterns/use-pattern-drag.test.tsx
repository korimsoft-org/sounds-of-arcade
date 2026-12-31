import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {screen} from '@testing-library/react';
import {type UserEvent, userEvent} from '@testing-library/user-event';
import {aPattern} from '../fixtures/a-pattern.ts';
import {aSongStore} from '../fixtures/a-song-store.ts';
import {fakeGridLayout} from '../fixtures/fake-grid-layout.ts';
import {fakePointerCapture} from '../fixtures/fake-pointer-capture.ts';
import {renderWithStore} from '../fixtures/render-with-store.tsx';
import {BeatUnit} from '../song/time-signature.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import type {AppStore} from '../store/store.ts';
import type {SongColumn} from '../track/track.ts';
import {patternDragged} from './placementSlice.ts';
import {selectPointedColumn} from './selectors.ts';
import {type PatternDrag, usePatternDrag} from './use-pattern-drag.ts';

const cellWidth: number = 10;
// Far enough from the edges of the view that the grid does not scroll.
const onColumnEight: {clientX: number; clientY: number} = {
  clientX: 8.5 * cellWidth,
  clientY: 10,
};

let user: UserEvent;
let store: AppStore;
let pressedColumns: (SongColumn | null)[];
let droppedColumns: SongColumn[];
let clickCount: number;

function DragSource(props: {canDrag: boolean}) {
  const {pointer, handlers}: PatternDrag = usePatternDrag({
    canDrag: props.canDrag,
    onPress: (column: SongColumn | null) => pressedColumns.push(column),
    onDragStart: () => store.dispatch(patternDragged('fill')),
    startFor: ({bar, position}: SongColumn) => ({bar, position: position + 1}),
    onDrop: (column: SongColumn) => droppedColumns.push(column),
    onClick: () => {
      clickCount += 1;
    },
  });
  return (
    <button type="button" {...handlers}>
      {pointer === null ? 'at rest' : `at ${pointer.x}, ${pointer.y}`}
    </button>
  );
}

function renderSource({canDrag}: {canDrag: boolean}): void {
  renderWithStore(
    <>
      <DragSource canDrag={canDrag} />
      <div className="track-grid">
        <div className="virtual-row">
          <div className="virtual-row-items" />
        </div>
      </div>
    </>,
    store,
  );
}

async function pressAndMove(): Promise<void> {
  const target: HTMLElement = screen.getByRole('button');
  await user.pointer([
    {keys: '[MouseLeft>]', target, coords: {clientX: 5, clientY: 10}},
    {target, coords: onColumnEight},
  ]);
}

async function letGo(): Promise<void> {
  await user.pointer({
    keys: '[/MouseLeft]',
    target: screen.getByRole('button'),
    coords: onColumnEight,
  });
}

describe('usePatternDrag', () => {
  fakePointerCapture();

  beforeEach(() => {
    user = userEvent.setup();
    pressedColumns = [];
    droppedColumns = [];
    clickCount = 0;
    fakeGridLayout({
      left: 0,
      top: 0,
      viewWidth: 320,
      rowWidth: 32 * cellWidth,
      height: 80,
    });
    store = aSongStore({
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
      bars: 2,
      drumPatterns: sliceStateOf([aPattern({id: 'fill'})]),
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('tells the pressed column, follows the pointer and points at the start it is given for it', async () => {
    renderSource({canDrag: true});

    await pressAndMove();

    expect([
      pressedColumns,
      screen.getByRole('button').textContent,
      selectPointedColumn(store.getState()),
    ]).toStrictEqual([
      [{bar: 0, position: 0}],
      'at 85, 10',
      {bar: 0, position: 9},
    ]);
  });

  it('drops at that start, and the release does not count as a click', async () => {
    renderSource({canDrag: true});

    await pressAndMove();
    await letGo();

    expect([
      droppedColumns,
      clickCount,
      screen.getByRole('button').textContent,
    ]).toStrictEqual([[{bar: 0, position: 9}], 0, 'at rest']);
  });

  it('only takes clicks when it cannot drag', async () => {
    renderSource({canDrag: false});

    await pressAndMove();
    await letGo();

    expect([pressedColumns, droppedColumns, clickCount]).toStrictEqual([
      [],
      [],
      1,
    ]);
  });
});
