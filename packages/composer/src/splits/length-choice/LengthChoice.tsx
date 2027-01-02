import {useId} from 'react';
import {RadioChoice} from 'sounds-of-arcade-ui';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import type {NoteKind} from '../note-kind.ts';
import {selectPickedNoteKind, selectPickedSplitLength} from '../selectors.ts';
import {
  type SplitLength,
  disabledLengths,
  splitLengthNames,
  splitLengths,
} from '../split-length.ts';
import {splitLengthPicked} from '../splitChoiceSlice.ts';

type LengthChoiceProps = {
  columnsPerBeat: number;
};

function LengthChoice(props: LengthChoiceProps) {
  const groupName: string = useId();
  const pickedNoteKind: NoteKind = useAppSelector(selectPickedNoteKind);
  const pickedLength: SplitLength = useAppSelector((state: AppState) =>
    selectPickedSplitLength(state, props.columnsPerBeat),
  );
  const dispatch: AppDispatch = useAppDispatch();

  function pick(length: SplitLength): void {
    dispatch(splitLengthPicked(length));
  }

  return (
    <RadioChoice
      legend="Length"
      name={groupName}
      options={splitLengths}
      optionNames={splitLengthNames}
      disabledOptions={disabledLengths(pickedNoteKind, props.columnsPerBeat)}
      picked={pickedLength}
      onPick={pick}
    />
  );
}

export default LengthChoice;
