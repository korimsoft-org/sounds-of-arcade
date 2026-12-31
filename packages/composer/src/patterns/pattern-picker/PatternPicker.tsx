import {useWindowKeyDown} from 'sounds-of-arcade-ui';
import {selectBeatsPerBar, selectPatterns} from '../../song/selectors.ts';
import {patternCreated} from '../../song/songSlice.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import PatternChip from '../pattern-chip/PatternChip.tsx';
import type {Pattern} from '../pattern.ts';
import {placementCancelled} from '../placementSlice.ts';
import {selectPlacementHint} from '../selectors.ts';
import {type NewPatternMaker, useNewPattern} from '../use-new-pattern.ts';
import './PatternPicker.css';

function PatternPicker() {
  const patterns: Pattern[] = useAppSelector(selectPatterns);
  const beatsPerBar: number = useAppSelector(selectBeatsPerBar);
  const hint: string = useAppSelector(selectPlacementHint);
  const newPattern: NewPatternMaker = useNewPattern();
  const dispatch: AppDispatch = useAppDispatch();

  function cancelOnEscape(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      dispatch(placementCancelled());
    }
  }

  useWindowKeyDown(cancelOnEscape);

  function createPattern(): void {
    dispatch(patternCreated(newPattern(beatsPerBar)));
  }

  return (
    <div className="pattern-picker" role="group" aria-label="Patterns">
      <span className="picker-title">Patterns</span>
      {patterns.map((pattern: Pattern) => (
        <PatternChip key={pattern.id} pattern={pattern} />
      ))}
      <button
        type="button"
        className="new-button"
        aria-label="New pattern"
        title="New pattern: fill in its grid and set its length under the strip"
        onClick={createPattern}
      >
        +
      </button>
      <span className="placement-hint" role="status">
        {hint}
      </span>
    </div>
  );
}

export default PatternPicker;
