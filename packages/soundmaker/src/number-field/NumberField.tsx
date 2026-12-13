import {type ChangeEvent, type KeyboardEvent, useId, useState} from 'react';
import './NumberField.css';

type NumberFieldProps = {
  label: string;
  value: number;
  onCommit: (value: number) => void;
};

function shown(value: number): string {
  return String(Math.round(value * 100) / 100);
}

// A value is committed only on Enter or leaving the field, so that typing 300 does not first commit 3 and pull it to a bound.
function NumberField(props: NumberFieldProps) {
  const id: string = useId();
  const [draft, setDraft] = useState<string | null>(null);

  function commit(): void {
    if (draft === null) {
      return;
    }

    const typed: number = Number.parseFloat(draft);
    setDraft(null);

    if (Number.isFinite(typed)) {
      props.onCommit(typed);
    }
  }

  return (
    <div className="number-field">
      <label htmlFor={id}>{props.label}</label>
      <input
        id={id}
        type="number"
        value={draft ?? shown(props.value)}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          setDraft(event.target.value)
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
