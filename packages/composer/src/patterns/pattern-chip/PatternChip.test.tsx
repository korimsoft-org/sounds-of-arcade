import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {act, fireEvent, screen} from '@testing-library/react';
import {type UserEvent, userEvent} from '@testing-library/user-event';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {fakeGridLayout} from '../../fixtures/fake-grid-layout.ts';
import {fakePointerCapture} from '../../fixtures/fake-pointer-capture.ts';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import {barsDragged} from '../../playback/playbackSlice.ts';
import {selectBlocks, selectCanUndo} from '../../song/selectors.ts';
import {
  barCountSet,
  blockPlaced,
  blockRemoved,
  numeratorSet,
  patternRenamed,
} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import TrackGrid from '../../track/track-grid/TrackGrid.tsx';
import {undone} from '../../undo/undoable.ts';
import type {Block} from '../block.ts';
import {patternOpened} from '../editorSlice.ts';
import {type Pattern, PatternUnit} from '../pattern.ts';
import PatternPicker from '../pattern-picker/PatternPicker.tsx';
import {selectOpenPattern, selectPickedPattern} from '../selectors.ts';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

const barVerse: Pattern = aPattern({
  id: 'verse',
  name: 'Verse',
  unit: PatternUnit.Bar,
  unitCount: 1,
  timeSignature: fourFour,
});

const beatFill: Pattern = aPattern({
  id: 'fill',
  name: 'Fill',
  unit: PatternUnit.Beat,
  unitCount: 1,
  timeSignature: fourFour,
});

const twoBarBridge: Pattern = aPattern({
  id: 'bridge',
  name: 'Bridge',
  unit: PatternUnit.Bar,
  unitCount: 2,
  timeSignature: fourFour,
});

const barCount: number = 2;
const gridLeft: number = 100;
const gridTop: number = 200;
const viewWidth: number = 1000;
const cellWidth: number = 10;
const barWidth: number = 16 * cellWidth;

type Coords = {clientX: number; clientY: number};

const onBeatFourOfBarOne: Coords = {
  clientX: gridLeft + 14.5 * cellWidth,
  clientY: gridTop + 50,
};
const inBarTwo: Coords = {
  clientX: gridLeft + barWidth + 9.5 * cellWidth,
  clientY: gridTop + 50,
};
const aboveGrid: Coords = {clientX: gridLeft + 50, clientY: gridTop - 20};

let user: UserEvent;
let store: AppStore;
let container: HTMLElement;

function patternButton(name: string): HTMLButtonElement {
  return screen.getByRole('button', {name});
}

async function dragTo(name: string, coords: Coords): Promise<void> {
  await user.pointer([
    {
      keys: '[MouseLeft>]',
      target: patternButton(name),
      coords: {clientX: 0, clientY: 0},
    },
    {target: patternButton(name), coords},
  ]);
}

async function letGo(name: string, coords: Coords): Promise<void> {
  await user.pointer({
    keys: '[/MouseLeft]',
    target: patternButton(name),
    coords,
  });
}

async function dragAndDrop(name: string, coords: Coords): Promise<void> {
  await dragTo(name, coords);
  await letGo(name, coords);
}

function blocks(): Block[] {
  return selectBlocks(store.getState());
}

function pickedId(): string | undefined {
  return selectPickedPattern(store.getState())?.id;
}

function label(): Element | null {
  return document.querySelector('.pattern-drag-label');
}

function previewCount(): number {
  return container.querySelectorAll('.placement-preview').length;
}

describe('PatternChip', () => {
  fakePointerCapture();

  beforeEach(() => {
    user = userEvent.setup();
    fakeGridLayout({
      left: gridLeft,
      top: gridTop,
      viewWidth,
      rowWidth: barCount * barWidth,
      height: 80,
    });
    store = aSongStore({
      timeSignature: fourFour,
      bars: barCount,
      drumPatterns: sliceStateOf([barVerse, beatFill, twoBarBridge]),
      drumBlocks: sliceStateOf<Block>([]),
    });
    container = renderWithPlayer(
      <>
        <PatternPicker />
        <TrackGrid lines={[{key: 36, name: 'Kick'}]} />
      </>,
      store,
    ).container;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('shows its name at the pointer and lights up the place while it is dragged', async () => {
    await dragTo('Fill', onBeatFourOfBarOne);

    expect([
      label()?.textContent,
      previewCount(),
      screen.getByRole('status').textContent,
    ]).toStrictEqual(['Fill', 1, 'Drop Fill on the grid']);
  });

  it.each([
    {
      name: 'Fill',
      place: 'the beat under the pointer',
      coords: onBeatFourOfBarOne,
      block: {patternId: 'fill', bar: 0, position: 12},
    },
    {
      name: 'Verse',
      place: 'the bar under the pointer',
      coords: inBarTwo,
      block: {patternId: 'verse', bar: 1, position: 0},
    },
  ])(
    'dropped, goes to $place ($name), and nothing stays picked',
    async ({name, coords, block}) => {
      await dragAndDrop(name, coords);

      expect(blocks()).toMatchObject([block]);
      expect([pickedId(), label(), previewCount()]).toStrictEqual([
        undefined,
        null,
        0,
      ]);
    },
  );

  it('takes one undo to take back a drop', async () => {
    await dragAndDrop('Fill', onBeatFourOfBarOne);
    const blockCountAfterDrop: number = blocks().length;

    act(() => {
      store.dispatch(undone());
    });

    expect([
      blockCountAfterDrop,
      blocks().length,
      selectCanUndo(store.getState()),
    ]).toStrictEqual([1, 0, false]);
  });

  it.each([
    {place: 'outside the grid', name: 'Fill', coords: aboveGrid},
    {
      place: `where it runs past the end of the ${barCount}-bar song`,
      name: 'Bridge',
      coords: inBarTwo,
    },
  ])('changes nothing when dropped $place', async ({name, coords}) => {
    await dragTo(name, inBarTwo);
    await letGo(name, coords);

    expect([
      blocks(),
      selectCanUndo(store.getState()),
      pickedId(),
    ]).toStrictEqual([[], false, undefined]);
  });

  it('is not dropped after Escape, and the click that follows does not pick it', async () => {
    await dragTo('Fill', onBeatFourOfBarOne);
    await user.keyboard('{Escape}');
    const labelAfterEscape: Element | null = label();
    await letGo('Fill', onBeatFourOfBarOne);

    expect([labelAfterEscape, blocks(), pickedId()]).toStrictEqual([
      null,
      [],
      undefined,
    ]);
  });

  it('is not dropped when the browser cancels the drag', async () => {
    await dragTo('Fill', onBeatFourOfBarOne);
    fireEvent.pointerCancel(patternButton('Fill'));

    expect([label(), blocks(), pickedId()]).toStrictEqual([
      null,
      [],
      undefined,
    ]);
  });

  it('is not dropped after an undo during the drag', async () => {
    act(() => {
      store.dispatch(patternRenamed({patternId: 'verse', name: 'Chorus'}));
    });
    await dragTo('Fill', onBeatFourOfBarOne);
    act(() => {
      store.dispatch(undone());
    });
    await letGo('Fill', onBeatFourOfBarOne);

    expect([blocks(), pickedId()]).toStrictEqual([[], undefined]);
  });

  it('stops scrolling the grid on an undo during the drag, also when the pointer moves on', async () => {
    jest.useFakeTimers();
    user = userEvent.setup({advanceTimers: jest.advanceTimersByTime});
    const scroller: Element | null = container.querySelector('.virtual-row');
    const nearRightEdge: Coords = {
      clientX: gridLeft + viewWidth - 5,
      clientY: gridTop + 50,
    };
    await dragTo('Fill', nearRightEdge);
    act(() => {
      jest.advanceTimersByTime(200);
    });
    const scrollBeforeUndo: number | undefined = scroller?.scrollLeft;

    act(() => {
      store.dispatch(undone());
    });
    await user.pointer({
      target: patternButton('Fill'),
      coords: {...nearRightEdge, clientX: nearRightEdge.clientX + 1},
    });
    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(scrollBeforeUndo).toBeGreaterThan(0);
    expect(scroller?.scrollLeft).toBe(scrollBeforeUndo);
  });

  it('cannot be dragged when it does not fit the time signature', async () => {
    act(() => {
      store.dispatch(numeratorSet(3));
    });

    await dragAndDrop('Verse', onBeatFourOfBarOne);

    expect([label(), blocks()]).toStrictEqual([null, []]);
  });

  it('can be dragged while it is picked, and is not picked afterwards', async () => {
    await user.click(patternButton('Fill'));

    await dragAndDrop('Fill', onBeatFourOfBarOne);

    expect(blocks()).toMatchObject([{bar: 0, position: 12}]);
    expect(pickedId()).toBeUndefined();
  });

  it('goes only where it is dropped while bars are marked', async () => {
    act(() => {
      store.dispatch(barsDragged({from: 0, to: 1}));
    });

    await dragAndDrop('Verse', inBarTwo);

    expect(blocks().map((block: Block) => block.bar)).toStrictEqual([1]);
  });

  it('says that it has no room when clicked for marked bars half under its own block, until the block is gone', async () => {
    function hint(): string | null {
      return screen.getByRole('status').textContent;
    }
    act(() => {
      store.dispatch(barCountSet(3));
      store.dispatch(
        blockPlaced({patternId: 'bridge', column: {bar: 1, position: 0}}),
      );
      store.dispatch(barsDragged({from: 0, to: 1}));
    });

    await user.click(patternButton('Bridge'));
    const hintAfterClick: string | null = hint();
    const blockBarsAfterClick: number[] = blocks().map(({bar}: Block) => bar);
    act(() => {
      store.dispatch(blockRemoved(blocks()[0].id));
    });

    expect(blockBarsAfterClick).toStrictEqual([1]);
    expect([hintAfterClick, hint()]).toStrictEqual([
      'No room for Bridge in bars 1 to 2',
      'Click a pattern to put it into bars 1 to 2',
    ]);
  });

  it('closes the open editor once it is dragged', async () => {
    act(() => {
      store.dispatch(patternOpened('verse'));
    });

    await dragTo('Fill', aboveGrid);

    expect(selectOpenPattern(store.getState())).toBeUndefined();
  });

  it('is picked by a press that hardly moves', async () => {
    await user.pointer([
      {
        keys: '[MouseLeft>]',
        target: patternButton('Fill'),
        coords: {clientX: 10, clientY: 10},
      },
      {target: patternButton('Fill'), coords: {clientX: 11, clientY: 11}},
      {keys: '[/MouseLeft]', target: patternButton('Fill')},
    ]);

    expect([pickedId(), label()]).toStrictEqual(['fill', null]);
  });
});
