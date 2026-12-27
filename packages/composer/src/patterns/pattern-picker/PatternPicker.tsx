import {useWindowKeyDown} from '../../keyboard/use-window-key-down.ts';
import {selectMarkedBars} from '../../playback/selectors.ts';
import {selectPatterns, selectTimeSignature} from '../../song/selectors.ts';
import type {TimeSignature} from '../../song/time-signature.ts';
import {barsFilled} from '../../song/songSlice.ts';
import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from '../../store/hooks.ts';
import type {AppDispatch, AppState, AppStore} from '../../store/store.ts';
import {type Pattern, PatternUnit, fitsTimeSignature} from '../pattern.ts';
import {patternTintClass} from '../pattern-tint.ts';
import {patternPicked, placementCancelled} from '../placementSlice.ts';
import {
  selectAreBarsChosen,
  selectPickedPattern,
  selectPlacementHint,
} from '../selectors.ts';
import '../pattern-tint.css';
import './PatternPicker.css';

function lengthText({unit, unitCount}: Pattern): string {
  const unitName: string = unit === PatternUnit.Bar ? 'bar' : 'beat';
  return `${unitCount} ${unitName}${unitCount === 1 ? '' : 's'}`;
}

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

  return (
    <div className="pattern-picker" role="group" aria-label="Patterns">
      <span className="picker-title">Patterns</span>
      {patterns.map((pattern: Pattern) => {
        const isFitting: boolean = fitsTimeSignature(pattern, timeSignature);
        return (
          <button
            key={pattern.id}
            type="button"
            className={`pattern-button ${patternTintClass(pattern)}`}
            title={isFitting ? fittingTitle(pattern) : misfitTitle(pattern)}
            aria-pressed={pattern.id === pickedPattern?.id}
            disabled={!isFitting}
            onClick={() => placeOrPick(pattern.id)}
          >
            {pattern.name}
          </button>
        );
      })}
      <span className="placement-hint" role="status">
        {hint}
      </span>
    </div>
  );
}

export default PatternPicker;
