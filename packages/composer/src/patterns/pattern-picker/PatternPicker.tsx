import {useWindowKeyDown} from 'sounds-of-arcade-ui';
import {selectMarkedBars} from '../../playback/selectors.ts';
import {selectPatterns, selectTimeSignature} from '../../song/selectors.ts';
import type {TimeSignature} from '../../song/time-signature.ts';
import {barsFilled, patternCreated} from '../../song/songSlice.ts';
import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from '../../store/hooks.ts';
import type {AppDispatch, AppState, AppStore} from '../../store/store.ts';
import {patternOpened} from '../editorSlice.ts';
import {
  type Pattern,
  PatternUnit,
  aPatternLength,
  fitsTimeSignature,
  lengthText,
} from '../pattern.ts';
import {patternTintClass} from '../pattern-tint.ts';
import {patternPicked, placementCancelled} from '../placementSlice.ts';
import {
  selectAreBarsChosen,
  selectPickedPattern,
  selectPlacementHint,
} from '../selectors.ts';
import {type NewPatternMaker, useNewPattern} from '../use-new-pattern.ts';
import '../pattern-tint.css';
import './PatternPicker.css';

function fittingTitle(pattern: Pattern): string {
  return `${lengthText(pattern)}. Click it, then the grid, to place it; click it again or press Escape to stop. Or mark bars by their numbers first, then click it.`;
}

function misfitTitle(pattern: Pattern): string {
  const {numerator, denominator}: TimeSignature = pattern.timeSignature;
  return `${lengthText(pattern)}. Made in ${numerator}/${denominator}, it does not fit this time signature.`;
}

function PatternPicker() {
  const patterns: Pattern[] = useAppSelector(selectPatterns);
  const timeSignature: TimeSignature = useAppSelector(selectTimeSignature);
  const pickedPattern: Pattern | undefined =
    useAppSelector(selectPickedPattern);
  const hint: string = useAppSelector(selectPlacementHint);
  const newPattern: NewPatternMaker = useNewPattern();
  const store: AppStore = useAppStore();
  const dispatch: AppDispatch = useAppDispatch();

  function cancelOnEscape(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      dispatch(placementCancelled());
    }
  }

  useWindowKeyDown(cancelOnEscape);

  function placeOrPick(patternId: string): void {
    const state: AppState = store.getState();
    dispatch(
      selectAreBarsChosen(state)
        ? barsFilled({patternId, ...selectMarkedBars(state)})
        : patternPicked(patternId),
    );
  }

  function createPattern(): void {
    dispatch(patternCreated(newPattern(aPatternLength(1, PatternUnit.Bar))));
  }

  return (
    <div className="pattern-picker" role="group" aria-label="Patterns">
      <span className="picker-title">Patterns</span>
      {patterns.map((pattern: Pattern) => {
        const isFitting: boolean = fitsTimeSignature(pattern, timeSignature);
        return (
          <span
            key={pattern.id}
            className={`pattern-chip ${patternTintClass(pattern)}`}
          >
            <button
              type="button"
              className="pattern-button"
              title={isFitting ? fittingTitle(pattern) : misfitTitle(pattern)}
              aria-pressed={pattern.id === pickedPattern?.id}
              disabled={!isFitting}
              onClick={() => placeOrPick(pattern.id)}
            >
              {pattern.name}
            </button>
            <button
              type="button"
              className="edit-button"
              aria-label={`Edit ${pattern.name}`}
              title={`Edit ${pattern.name}`}
              onClick={() => dispatch(patternOpened(pattern.id))}
            >
              ✎
            </button>
          </span>
        );
      })}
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
