import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {selectPatternById} from '../../song/selectors.ts';
import {BeatUnit} from '../../song/time-signature.ts';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import {undone} from '../../undo/undoable.ts';
import {type Pattern, PatternUnit} from '../pattern.ts';
import PatternLengthField from './PatternLengthField.tsx';

const verse: Pattern = aPattern({
  id: 'verse',
  unit: PatternUnit.Bar,
  unitCount: 2,
  timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
});

let store: AppStore;

function storedLength(): unknown[] {
  const pattern: Pattern | undefined = selectPatternById(
    store.getState(),
    'verse',
  );
  return [pattern?.unitCount, pattern?.unit];
}

async function enterLength(length: string): Promise<void> {
  const field: HTMLElement = screen.getByLabelText('Length');
  await userEvent.clear(field);
  await userEvent.type(field, length);
}

describe('PatternLengthField', () => {
  beforeEach(() => {
    store = aSongStore({drumPatterns: sliceStateOf([verse])});
    renderWithStore(<PatternLengthField pattern={verse} />, store);
  });

  it('sets the number and keeps the unit', async () => {
    await enterLength('3');

    expect(storedLength()).toStrictEqual([3, 'bar']);
  });

  it('sets the unit and keeps the number', async () => {
    await userEvent.selectOptions(
      screen.getByLabelText('Length, unit'),
      'beat',
    );

    expect(storedLength()).toStrictEqual([2, 'beat']);
  });

  it('makes one change to undo of a typed number, until the field is left', async () => {
    await enterLength('16');
    await userEvent.tab();
    await enterLength('5');
    act(() => {
      store.dispatch(undone());
    });
    const lengthAfterOneUndo: unknown[] = storedLength();
    act(() => {
      store.dispatch(undone());
    });

    expect([lengthAfterOneUndo, storedLength()]).toStrictEqual([
      [16, 'bar'],
      [2, 'bar'],
    ]);
  });
});
