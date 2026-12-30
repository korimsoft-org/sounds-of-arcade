import {describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {aBuilder} from 'korimsoft-tyfun';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {barsDragged} from '../../playback/playbackSlice.ts';
import {selectBlocks} from '../../song/selectors.ts';
import {BeatUnit} from '../../song/time-signature.ts';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import type {Block} from '../block.ts';
import {beatsMarked, blockSelected} from '../placementSlice.ts';
import {selectOpenPattern} from '../selectors.ts';
import PatternActions from './PatternActions.tsx';

const verseBlock: Block = aBuilder<Block>()
  .withId('verse-block')
  .withPatternId('verse')
  .withBar(0)
  .withPosition(0)
  .build();

function renderActions(): AppStore {
  const store: AppStore = aSongStore({
    timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
    bars: 8,
    drumPatterns: sliceStateOf([aPattern({id: 'verse'})]),
    drumBlocks: sliceStateOf([verseBlock]),
  });
  renderWithStore(<PatternActions />, store);
  return store;
}

function button(name: string): HTMLButtonElement {
  return screen.getByRole('button', {name});
}

function dispatch(
  store: AppStore,
  action: Parameters<AppStore['dispatch']>[0],
): void {
  act(() => {
    store.dispatch(action);
  });
}

describe('PatternActions', () => {
  it.each([
    {
      piece: 'bars 5 to 7',
      mark: barsDragged({from: 6, to: 4}),
      length: ['bar', 3],
      start: {bar: 4, position: 0},
    },
    {
      piece: 'beats 2 to 4 of bar 2',
      mark: beatsMarked({from: 5, to: 7}),
      length: ['beat', 3],
      start: {bar: 1, position: 4},
    },
    {
      piece: 'beat 2 of bar 1 to beat 3 of bar 3',
      mark: beatsMarked({from: 1, to: 10}),
      length: ['beat', 10],
      start: {bar: 0, position: 4},
    },
  ])(
    'saves $piece as a pattern and opens it',
    async ({mark, length, start}) => {
      const store: AppStore = renderActions();
      dispatch(store, mark);

      await userEvent.click(button('Save as pattern'));

      expect([
        selectOpenPattern(store.getState())?.unit,
        selectOpenPattern(store.getState())?.unitCount,
        selectBlocks(store.getState()).at(-1),
      ]).toMatchObject([...length, start]);
    },
  );

  it('unlinks the selected block, and only then', async () => {
    const store: AppStore = renderActions();
    const isDisabledWithoutBlock: boolean = button('Unlink').disabled;
    dispatch(store, blockSelected('verse-block'));

    await userEvent.click(button('Unlink'));

    expect([
      isDisabledWithoutBlock,
      selectBlocks(store.getState()),
      button('Unlink').disabled,
    ]).toStrictEqual([true, [], true]);
  });
});
