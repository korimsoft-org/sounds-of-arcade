import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {NoteKind} from '../note-kind.ts';
import NotesChoice from './NotesChoice.tsx';

describe('NotesChoice', () => {
  it('offers single notes, triplets and quintuplets, with single picked on opening', () => {
    renderWithStore(<NotesChoice />, createAppStore());

    expect(
      screen
        .getAllByRole<HTMLInputElement>('radio')
        .map((input: HTMLInputElement) => [
          input.closest('label')?.textContent,
          input.checked,
        ]),
    ).toStrictEqual([
      ['Single', true],
      ['Triplet', false],
      ['Quintuplet', false],
    ]);
  });

  it('picks other notes', async () => {
    const store: AppStore = createAppStore();
    renderWithStore(<NotesChoice />, store);

    await userEvent.click(screen.getByLabelText('Triplet'));

    expect([
      store.getState().splitChoice.noteKind,
      screen.getByLabelText<HTMLInputElement>('Triplet').checked,
    ]).toStrictEqual([NoteKind.Triplet, true]);
  });
});
