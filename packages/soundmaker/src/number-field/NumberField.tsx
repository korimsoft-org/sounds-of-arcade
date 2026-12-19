import {type ChangeEvent, type KeyboardEvent, useId, useState} from 'react';
import {type Interval, isInInterval, roundTo} from 'korimsoft-korimath';
import './NumberField.css';
import {CommitTiming} from './commit-timing.ts';

type NumberFieldProps = {
  label: string;
  value: number;
  limits: Interval;
  step: number;
  commitTiming?: CommitTiming;
  disabled?: boolean;
  onCommit: (value: number) => void;
};

function displayedValue(value: number): string {
  return String(roundTo(value, 3));
}

function NumberField(props: NumberFieldProps) {
  const id: string = useId();
  const [draftText, setDraftText] = useState<string | null>(null);
  const commitTiming: CommitTiming =
    props.commitTiming ?? CommitTiming.WhileTyping;

  // A value outside the limits waits for Enter: committed now, it would be pulled in while the person is still typing.
  function commitWhileTyping(text: string): void {
    const typedValue: number = Number.parseFloat(text);

    if (Number.isFinite(typedValue) && isInInterval(typedValue, props.limits)) {
      props.onCommit(typedValue);
    }
  }

  function commit(): void {
    if (draftText === null) {
      return;
    }

    const typedValue: number = Number.parseFloat(draftText);
    setDraftText(null);

    if (Number.isFinite(typedValue)) {
      props.onCommit(typedValue);
    }
  }

  function changeDraft(event: ChangeEvent<HTMLInputElement>): void {
    setDraftText(event.target.value);
    if (commitTiming === CommitTiming.WhileTyping) {
      commitWhileTyping(event.target.value);
    }
  }

  function commitOnEnter(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Enter') {
      commit();
    }
  }

  return (
    <div className="number-field">
      <label htmlFor={id}>{props.label}</label>
      <input
        id={id}
        type="number"
        className="glow-field"
        min={props.limits.lower}
        max={props.limits.upper}
        step={props.step}
        disabled={props.disabled}
        value={draftText ?? displayedValue(props.value)}
        onChange={changeDraft}
        onBlur={commit}
        onKeyDown={commitOnEnter}
      />
    </div>
  );
}

export default NumberField;
