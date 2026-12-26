type RadioChoiceProps<T extends string | number> = {
  legend: string;
  name: string;
  options: T[];
  optionNames: Record<T, string>;
  picked: T;
  onPick: (option: T) => void;
};

function RadioChoice<T extends string | number>(props: RadioChoiceProps<T>) {
  return (
    <fieldset className="choices">
      <legend>{props.legend}</legend>
      {props.options.map((option: T) => (
        <label key={option}>
          <input
            type="radio"
            name={props.name}
            value={option}
            checked={props.picked === option}
            onChange={() => props.onPick(option)}
          />
          {props.optionNames[option]}
        </label>
      ))}
    </fieldset>
  );
}

export default RadioChoice;
