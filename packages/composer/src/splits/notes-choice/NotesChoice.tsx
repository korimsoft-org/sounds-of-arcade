import {useId} from 'react';
import {RadioChoice} from 'sounds-of-arcade-ui';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {NoteKind, noteKindNames} from '../note-kind.ts';
import {selectPickedNoteKind} from '../selectors.ts';
import {noteKindPicked} from '../splitChoiceSlice.ts';

const noteKinds: NoteKind[] = Object.values(NoteKind);

function NotesChoice() {
  const groupName: string = useId();
  const pickedNoteKind: NoteKind = useAppSelector(selectPickedNoteKind);
  const dispatch: AppDispatch = useAppDispatch();

  function pick(noteKind: NoteKind): void {
    dispatch(noteKindPicked(noteKind));
  }

  return (
    <RadioChoice
      legend="Notes"
      name={groupName}
      options={noteKinds}
      optionNames={noteKindNames}
      picked={pickedNoteKind}
      onPick={pick}
    />
  );
}

export default NotesChoice;
