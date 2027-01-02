import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {type UserEvent, userEvent} from '@testing-library/user-event';
import {selectBlocks, selectCanUndo} from '../../song/selectors.ts';
import {
  barCountSet,
  denominatorPicked,
  numeratorSet,
} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {fakeGridLayout} from '../../fixtures/fake-grid-layout.ts';
import {fakePointerCapture} from '../../fixtures/fake-pointer-capture.ts';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import TrackGrid from '../../track/track-grid/TrackGrid.tsx';
import {undone} from '../../undo/undoable.ts';
import type {Block} from '../block.ts';
import {type Pattern, PatternTint} from '../pattern.ts';
import {patternPicked} from '../placementSlice.ts';
import {selectOpenPattern} from '../selectors.ts';
import PatternBlock from './PatternBlock.tsx';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

const chorus: Pattern = aPattern({
  id: 'chorus',
  name: 'Chorus',
  tint: PatternTint.Sun,
  beatCount: 8,
  timeSignature: fourFour,
});

const bridge: Pattern = aPattern({
  id: 'bridge',
  name: 'Bridge',
  beatCount: 8,
  timeSignature: fourFour,
});

const block: Block = {
  id: 'chorus-block',
  patternId: 'chorus',
  bar: 1,
  position: 0,
};

let store: AppStore;
let page: HTMLElement;

function pieces(): HTMLElement[] {
  return [...page.querySelectorAll<HTMLElement>('.pattern-block')];
}

describe('PatternBlock', () => {
  fakePointerCapture();
  beforeEach(() => {
    store = aSongStore({
      timeSignature: fourFour,
      bars: 3,
      drumPatterns: sliceStateOf([chorus, bridge]),
      drumBlocks: sliceStateOf([block]),
    });
    page = renderWithStore(<PatternBlock block={block} />, store).container;
  });

  it("covers its beats in its pattern's colour", () => {
    expect(
      pieces().map((piece: HTMLElement) => [
        piece.style.left,
        piece.style.width,
        piece.className,
      ]),
    ).toStrictEqual([
      [
        'calc(16 * var(--column-width))',
        'calc(32 * var(--column-width))',
        'pattern-block pattern-tint-sun',
      ],
    ]);
  });

  it('stays in one piece of the same length when the bars get longer', () => {
    act(() => {
      store.dispatch(numeratorSet(5));
    });

    expect(
      pieces().map((piece: HTMLElement) => [
        piece.style.left,
        piece.style.width,
      ]),
    ).toStrictEqual([
      ['calc(20 * var(--column-width))', 'calc(32 * var(--column-width))'],
    ]);
  });

  it('is not drawn while the song has lost its bar', () => {
    act(() => {
      store.dispatch(barCountSet(1));
    });

    expect(pieces()).toStrictEqual([]);
  });

  it('is named after its pattern and the beat it starts on', () => {
    const blockOnBeatThree: Block = {
      id: 'bridge-block',
      patternId: 'bridge',
      bar: 0,
      position: 8,
    };
    renderWithStore(
      <PatternBlock block={blockOnBeatThree} />,
      aSongStore({
        timeSignature: fourFour,
        bars: 3,
        drumPatterns: sliceStateOf([bridge]),
        drumBlocks: sliceStateOf([blockOnBeatThree]),
      }),
    );

    expect(
      screen.queryByRole('button', {name: 'Bridge, bar 1, beat 3'}),
    ).not.toBeNull();
  });

  it('is marked as selected after a click on its name', async () => {
    const nameButton: HTMLElement = screen.getByRole('button', {
      name: 'Chorus, bar 2, beat 1',
    });

    await userEvent.click(nameButton);

    expect(nameButton.getAttribute('aria-pressed')).toBe('true');
  });

  it.each([
    {situation: 'opens its pattern', pickedId: null, openId: 'chorus'},
    {
      situation: 'opens nothing while a pattern is picked',
      pickedId: 'bridge',
      openId: undefined,
    },
  ])('$situation on a double-click', async ({pickedId, openId}) => {
    act(() => {
      if (pickedId !== null) {
        store.dispatch(patternPicked(pickedId));
      }
    });

    await userEvent.dblClick(
      screen.getByRole('button', {name: 'Chorus, bar 2, beat 1'}),
    );

    expect(selectOpenPattern(store.getState())?.id).toBe(openId);
  });

  it('gives its place to the picked pattern when its name is pressed', async () => {
    act(() => {
      store.dispatch(patternPicked('bridge'));
    });

    await userEvent.click(
      screen.getByRole('button', {name: 'Chorus, bar 2, beat 1'}),
    );

    expect(selectBlocks(store.getState())).toMatchObject([
      {patternId: 'bridge', bar: 1, position: 0},
    ]);
  });

  describe('dragged by its name over a song of 3 bars', () => {
    const gridLeft: number = 100;
    const gridTop: number = 200;
    const cellWidth: number = 10;
    const barWidth: number = 16 * cellWidth;
    const verse: Pattern = aPattern({
      id: 'verse',
      name: 'Verse',
      beatCount: 4,
      timeSignature: fourFour,
    });
    let user: UserEvent;
    let grid: HTMLElement;

    type Coords = {clientX: number; clientY: number};

    function onBeat(bar: number, beat: number): Coords {
      const beatsBefore: number = (bar - 1) * 4 + beat - 1;
      return {
        clientX: gridLeft + (beatsBefore * 4 + 2) * cellWidth,
        clientY: gridTop + 10,
      };
    }

    const aboveGrid: Coords = {...onBeat(1, 3), clientY: gridTop - 20};

    function nameButton(): HTMLElement {
      return screen.getByRole('button', {name: 'Verse, bar 2, beat 1'});
    }

    async function drag(from: Coords, to: Coords): Promise<void> {
      await user.pointer([
        {keys: '[MouseLeft>]', target: nameButton(), coords: from},
        {target: nameButton(), coords: to},
      ]);
    }

    async function letGo(coords: Coords): Promise<void> {
      await user.pointer({
        keys: '[/MouseLeft]',
        target: nameButton(),
        coords,
      });
    }

    function places(): number[][] {
      return selectBlocks(store.getState()).map(({bar, position}: Block) => [
        bar,
        position,
      ]);
    }

    function dragMarks(): number {
      return document.querySelectorAll(
        '.pattern-drag-label, .placement-preview',
      ).length;
    }

    beforeEach(() => {
      page.remove();
      user = userEvent.setup();
      fakeGridLayout({
        left: gridLeft,
        top: gridTop,
        viewWidth: 1000,
        rowWidth: 3 * barWidth,
        height: 80,
      });
      store = aSongStore({
        timeSignature: fourFour,
        bars: 3,
        drumPatterns: sliceStateOf([verse]),
        drumBlocks: sliceStateOf([
          {id: 'verse-block', patternId: 'verse', bar: 1, position: 0},
        ]),
      });
      grid = renderWithPlayer(
        <TrackGrid lines={[{key: 36, name: 'Kick'}]} />,
        store,
      ).container;
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('lights up its new place, counted from the beat it is held by', async () => {
      await drag(onBeat(2, 3), onBeat(2, 4));

      expect(
        grid.querySelector<HTMLElement>('.placement-preview')?.style.left,
      ).toBe('calc(20 * var(--column-width))');
      expect(document.querySelector('.pattern-drag-label')?.textContent).toBe(
        'Verse',
      );
    });

    it.each([
      {
        move: 'one beat on, over the bar line',
        from: onBeat(2, 1),
        to: onBeat(2, 2),
        place: [1, 4],
      },
      {
        move: 'back by as many beats as the pointer, held by its third beat',
        from: onBeat(2, 3),
        to: onBeat(1, 4),
        place: [0, 4],
      },
      {
        move: 'no further back than the start of the song',
        from: onBeat(2, 4),
        to: onBeat(1, 2),
        place: [0, 0],
      },
    ])('moves $move, and one undo takes it back', async ({from, to, place}) => {
      await drag(from, to);
      await letGo(to);
      const placesAfterDrop: number[][] = places();
      const dragMarksAfterDrop: number = dragMarks();
      act(() => {
        store.dispatch(undone());
      });

      expect([placesAfterDrop, dragMarksAfterDrop, places()]).toStrictEqual([
        [place],
        0,
        [[1, 0]],
      ]);
    });

    it.each([
      {place: 'outside the grid', to: aboveGrid},
      {place: 'where it would run past the end', to: onBeat(3, 2)},
    ])('stays where it is when dropped $place', async ({to}) => {
      await drag(onBeat(2, 1), to);
      await letGo(to);

      expect([
        places(),
        selectCanUndo(store.getState()),
        dragMarks(),
      ]).toStrictEqual([[[1, 0]], false, 0]);
    });

    it('stays where it is after Escape', async () => {
      await drag(onBeat(2, 1), onBeat(2, 2));
      await user.keyboard('{Escape}');
      await letGo(onBeat(2, 2));

      expect([places(), dragMarks()]).toStrictEqual([[[1, 0]], 0]);
    });

    it('cannot be dragged in a time signature its pattern does not fit', async () => {
      act(() => {
        store.dispatch(denominatorPicked(BeatUnit.Eighth));
      });
      const blockName: HTMLElement = screen.getByRole('button', {
        name: /^Verse, bar 2/,
      });

      await user.pointer([
        {keys: '[MouseLeft>]', target: blockName, coords: onBeat(2, 1)},
        {target: blockName, coords: onBeat(1, 1)},
      ]);

      expect(dragMarks()).toBe(0);
    });

    it('offers the drag in its tooltip only when its pattern fits the time signature', () => {
      const fittingTooltip: string = nameButton().title;
      act(() => {
        store.dispatch(denominatorPicked(BeatUnit.Eighth));
      });
      const misfitTooltip: string = screen.getByRole('button', {
        name: /^Verse, bar 2/,
      }).title;

      expect([fittingTooltip, misfitTooltip]).toStrictEqual([
        'Verse. Drag it to move it. Click to select it, then press Delete to remove it. Double-click to edit the pattern.',
        'Verse. It does not fit this time signature, so it cannot be moved. Click to select it, then press Delete to remove it. Double-click to edit the pattern.',
      ]);
    });
  });
});
