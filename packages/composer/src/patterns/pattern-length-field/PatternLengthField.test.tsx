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
import {type Pattern} from '../pattern.ts';
import PatternLengthField from './PatternLengthField.tsx';

const verse: Pattern = aPattern({
  id: 'verse',
  beatCount: 8,
  timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
});

let store: AppStore;

function storedLength(): number | undefined {
  const pattern: Pattern | undefined = selectPatternById(
    store.getState(),
    'verse',
  );
  return pattern?.beatCount;
}

async function enterLength(length: string): Promise<void> {
  const field: HTMLElement = screen.getByLabelText('Length (beats)');
  await userEvent.clear(field);
  await userEvent.type(field, length);
}

describe('PatternLengthField', () => {
  beforeEach(() => {
    store = aSongStore({drumPatterns: sliceStateOf([verse])});
    renderWithStore(<PatternLengthField pattern={verse} />, store);
  });

  it('sets the length in beats', async () => {
    await enterLength('3');

    expect(storedLength()).toBe(3);
  });

  it('makes one change to undo of a typed number, until the field is left', async () => {
    await enterLength('16');
    await userEvent.tab();
    await enterLength('5');
    act(() => {
      store.dispatch(undone());
    });
    const lengthAfterOneUndo: number | undefined = storedLength();
    act(() => {
      store.dispatch(undone());
    });

    expect([lengthAfterOneUndo, storedLength()]).toStrictEqual([16, 8]);
  });
});
