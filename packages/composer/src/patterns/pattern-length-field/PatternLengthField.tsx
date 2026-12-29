import type {ChangeEvent} from 'react';
import {NumberField} from 'sounds-of-arcade-ui';
import {patternLengthSet} from '../../song/songSlice.ts';
import {useAppDispatch} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {editEnded} from '../../undo/undoable.ts';
import {
  type Pattern,
  PatternUnit,
  aPatternLength,
  unitCountLimits,
} from '../pattern.ts';
import './PatternLengthField.css';

type PatternLengthFieldProps = {
  pattern: Pattern;
};

const units: PatternUnit[] = Object.values(PatternUnit);

const unitNames: Record<PatternUnit, string> = {
  [PatternUnit.Beat]: 'beats',
  [PatternUnit.Bar]: 'bars',
};

function PatternLengthField(props: PatternLengthFieldProps) {
  const {
    id: patternId,
    unit,
    unitCount,
    timeSignature,
  }: Pattern = props.pattern;
  const dispatch: AppDispatch = useAppDispatch();

  function setUnitCount(newCount: number): void {
    dispatch(
      patternLengthSet({patternId, length: aPatternLength(newCount, unit)}),
    );
  }

  function pickUnit(event: ChangeEvent<HTMLSelectElement>): void {
    const pickedUnit: PatternUnit | undefined = units.find(
      (unitOption: PatternUnit) => unitOption === event.target.value,
    );
    if (pickedUnit !== undefined) {
      dispatch(
        patternLengthSet({
          patternId,
          length: aPatternLength(unitCount, pickedUnit),
        }),
      );
    }
  }

  function endEdit(): void {
    dispatch(editEnded());
  }

  return (
    <div
      className="pattern-length-field"
      title="Hits that a shorter pattern leaves no room for are hidden, and return when it is longer again"
      onBlur={endEdit}
    >
      <NumberField
        label="Length"
        value={unitCount}
        limits={unitCountLimits(unit, timeSignature)}
        step={1}
        onCommit={setUnitCount}
      />
      <select
        className="glow-field"
        aria-label="Length, unit"
        value={unit}
        onChange={pickUnit}
      >
        {units.map((unitOption: PatternUnit) => (
          <option key={unitOption} value={unitOption}>
            {unitNames[unitOption]}
          </option>
        ))}
      </select>
    </div>
  );
}

export default PatternLengthField;
