import {type ChangeEvent, type KeyboardEvent, useId, useState} from 'react';
import {type Interval, roundTo} from 'korimsoft-korimath';
import './NumberField.css';

type NumberFieldProps = {
  label: string;
  value: number;
  limits: Interval;
  step: number;
  onCommit: (value: number) => void;
};

function displayedValue(value: number): string {
  return String(roundTo(value, 3));
}

function NumberField(props: NumberFieldProps) {
  const id: string = useId();
  const [draftText, setDraftText] = useState<string | null>(null);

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

  return (
    <div className="number-field">
      <label htmlFor={id}>{props.label}</label>
      <input
        id={id}
        type="number"
        min={props.limits.lower}
        max={props.limits.upper}
        step={props.step}
        value={draftText ?? displayedValue(props.value)}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          setDraftText(event.target.value)
        }
        onBlur={commit}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          if (event.key === 'Enter') {
            commit();
          }
        }}
      />
    </div>
  );
}

export default NumberField;
