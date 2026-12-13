import {type ChangeEvent, useId} from 'react';
import './Slider.css';

type SliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  readout?: string;
  onChange: (value: number) => void;
};

function Slider(props: SliderProps) {
  const id: string = useId();

  return (
    <div className="slider">
      <label htmlFor={id}>{props.label}</label>
      <input
        id={id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          props.onChange(Number(event.target.value))
        }
      />
      {props.readout !== undefined && (
        <output htmlFor={id}>{props.readout}</output>
      )}
    </div>
  );
}

export default Slider;
