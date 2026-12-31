import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {selectBlocks} from '../../song/selectors.ts';
import {barCountSet, numeratorSet} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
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
        'calc(16 * var(--cell-size))',
        'calc(32 * var(--cell-size))',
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
      ['calc(20 * var(--cell-size))', 'calc(32 * var(--cell-size))'],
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
});
