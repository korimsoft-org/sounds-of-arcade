import {type ChangeEvent, type KeyboardEvent, useId, useState} from 'react';
import {patternRenamed} from '../../song/songSlice.ts';
import {useAppDispatch} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import type {Pattern} from '../pattern.ts';
import './PatternNameField.css';

type PatternNameFieldProps = {
  pattern: Pattern;
};

const longestName: number = 40;

function PatternNameField(props: PatternNameFieldProps) {
  const {id: patternId, name}: Pattern = props.pattern;
  const fieldId: string = useId();
  const [draftName, setDraftName] = useState<string | null>(null);
  const dispatch: AppDispatch = useAppDispatch();

  function changeDraft(event: ChangeEvent<HTMLInputElement>): void {
    setDraftName(event.target.value);
  }

  function commit(): void {
    if (draftName !== null) {
      dispatch(patternRenamed({patternId, name: draftName}));
      setDraftName(null);
    }
  }

  function commitOrCancel(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Enter') {
      commit();
    } else if (event.key === 'Escape') {
      setDraftName(null);
    }
  }

  return (
    <div className="pattern-name-field">
      <label htmlFor={fieldId}>Name</label>
      <input
        id={fieldId}
        type="text"
        className="glow-field"
        maxLength={longestName}
        value={draftName ?? name}
        onChange={changeDraft}
        onBlur={commit}
        onKeyDown={commitOrCancel}
      />
    </div>
  );
}

export default PatternNameField;
