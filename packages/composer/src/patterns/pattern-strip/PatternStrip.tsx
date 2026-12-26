import {useEffect} from 'react';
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
import {patternPicked, placementCancelled} from '../placementSlice.ts';
import {
  selectAreBarsChosen,
  selectPickedPattern,
  selectPlacementHint,
} from '../selectors.ts';
import '../pattern-tint.css';
import './PatternStrip.css';

function lengthText({unit, unitCount}: Pattern): string {
  const unitName: string = unit === PatternUnit.Bar ? 'bar' : 'beat';
  return `${unitCount} ${unitName}${unitCount === 1 ? '' : 's'}`;
}

function buttonTitle(pattern: Pattern, isFitting: boolean): string {
  if (isFitting) {
    return `${lengthText(pattern)}. Click it, then the grid, to place it; click it again or press Escape to stop. Or mark bars by their numbers first, then click it.`;
  }
  const {numerator, denominator}: TimeSignature = pattern.timeSignature;
  return `${lengthText(pattern)}. Made in ${numerator}/${denominator}, it does not fit this time signature.`;
}

function PatternStrip() {
  const patterns: Pattern[] = useAppSelector(selectPatterns);
  const timeSignature: TimeSignature = useAppSelector(selectTimeSignature);
  const pickedPattern: Pattern | undefined =
    useAppSelector(selectPickedPattern);
  const hint: string = useAppSelector(selectPlacementHint);
  const store: AppStore = useAppStore();
  const dispatch: AppDispatch = useAppDispatch();

  useEffect(() => {
    function cancelOnEscape(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        dispatch(placementCancelled());
      }
    }

    window.addEventListener('keydown', cancelOnEscape);
    return () => window.removeEventListener('keydown', cancelOnEscape);
  }, [dispatch]);

  function placeOrPick(patternId: string): void {
    const state: AppState = store.getState();
    dispatch(
      selectAreBarsChosen(state)
        ? barsFilled({patternId, ...selectMarkedBars(state)})
        : patternPicked(patternId),
    );
  }

  return (
    <div className="pattern-strip" role="group" aria-label="Patterns">
      <span className="strip-title">Patterns</span>
      {patterns.map((pattern: Pattern) => {
        const isFitting: boolean = fitsTimeSignature(pattern, timeSignature);
        return (
          <button
            key={pattern.id}
            type="button"
            className={`pattern-button pattern-tint-${pattern.tint}`}
            title={buttonTitle(pattern, isFitting)}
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

export default PatternStrip;
