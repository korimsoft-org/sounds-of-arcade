import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {NoteKind} from '../note-kind.ts';
import {SplitLength} from '../split-length.ts';
import {noteKindPicked} from '../splitChoiceSlice.ts';
import LengthChoice from './LengthChoice.tsx';

type OptionLook = {
  name: string | null | undefined;
  isChecked: boolean;
  isDisabled: boolean;
};

function optionLooks(): OptionLook[] {
  return screen
    .getAllByRole<HTMLInputElement>('radio')
    .map((input: HTMLInputElement) => ({
      name: input.closest('label')?.textContent,
      isChecked: input.checked,
      isDisabled: input.disabled,
    }));
}

describe('LengthChoice', () => {
  it('is greyed out on opening, with single notes and 1 beat picked', () => {
    renderWithStore(<LengthChoice columnsPerBeat={4} />, createAppStore());

    expect(optionLooks()).toStrictEqual([
      {name: '1 cell', isChecked: false, isDisabled: true},
      {name: '2 cells', isChecked: false, isDisabled: true},
      {name: '1 beat', isChecked: true, isDisabled: true},
    ]);
  });

  it('picks another length for a triplet', async () => {
    const store: AppStore = createAppStore();
    store.dispatch(noteKindPicked(NoteKind.Triplet));
    renderWithStore(<LengthChoice columnsPerBeat={4} />, store);

    await userEvent.click(screen.getByLabelText('2 cells'));

    expect([
      store.getState().splitChoice.length,
      screen.getByLabelText<HTMLInputElement>('2 cells').checked,
    ]).toStrictEqual([SplitLength.TwoCells, true]);
  });

  it('greys out 2 cells in a beat of one cell, and shows 1 beat in its place', () => {
    const store: AppStore = createAppStore({
      splitChoice: {
        noteKind: NoteKind.Triplet,
        length: SplitLength.TwoCells,
      },
    });
    renderWithStore(<LengthChoice columnsPerBeat={1} />, store);

    expect(optionLooks()).toStrictEqual([
      {name: '1 cell', isChecked: false, isDisabled: false},
      {name: '2 cells', isChecked: false, isDisabled: true},
      {name: '1 beat', isChecked: true, isDisabled: false},
    ]);
  });
});
