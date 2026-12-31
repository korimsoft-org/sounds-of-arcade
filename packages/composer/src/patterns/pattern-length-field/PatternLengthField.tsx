import {NumberField} from 'sounds-of-arcade-ui';
import {patternLengthSet} from '../../song/songSlice.ts';
import {useAppDispatch} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {editEnded} from '../../undo/undoable.ts';
import {type Pattern, beatCountLimits} from '../pattern.ts';
import './PatternLengthField.css';

type PatternLengthFieldProps = {
  pattern: Pattern;
};

function PatternLengthField(props: PatternLengthFieldProps) {
  const {id: patternId, beatCount, timeSignature}: Pattern = props.pattern;
  const dispatch: AppDispatch = useAppDispatch();

  function setBeatCount(newCount: number): void {
    dispatch(patternLengthSet({patternId, beatCount: newCount}));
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
        label="Length (beats)"
        value={beatCount}
        limits={beatCountLimits(timeSignature)}
        step={1}
        onCommit={setBeatCount}
      />
    </div>
  );
}

export default PatternLengthField;
