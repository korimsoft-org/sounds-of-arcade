import type {ChangeEvent} from 'react';
import './Switch.css';

type SwitchProps = {
  label: string;
  isOn: boolean;
  onSwitch: (isOn: boolean) => void;
};

function Switch(props: SwitchProps) {
  function reportSwitch(event: ChangeEvent<HTMLInputElement>): void {
    props.onSwitch(event.target.checked);
  }

  return (
    <label className="switch">
      <input
        type="checkbox"
        role="switch"
        checked={props.isOn}
        onChange={reportSwitch}
      />
      {props.label}
    </label>
  );
}

export default Switch;
