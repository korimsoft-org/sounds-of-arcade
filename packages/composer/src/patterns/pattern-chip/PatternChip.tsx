import {haveSameValues} from 'sounds-of-arcade-ui';
import {selectMarkedBars} from '../../playback/selectors.ts';
import type {BarRange} from '../../playback/song-column.ts';
import {selectTimeSignature} from '../../song/selectors.ts';
import {barsFilled, blockPlaced} from '../../song/songSlice.ts';
import type {TimeSignature} from '../../song/time-signature.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import type {SongColumn} from '../../track/track.ts';
import {patternOpened} from '../editorSlice.ts';
import PatternDragLabel from '../pattern-drag-label/PatternDragLabel.tsx';
import {type Pattern, fitsTimeSignature, lengthText} from '../pattern.ts';
import {patternTintClass} from '../pattern-tint.ts';
import {fillRefused, patternDragged, patternPicked} from '../placementSlice.ts';
import {
  selectAreBarsChosen,
  selectCanFillMarkedBars,
  selectPickedPattern,
} from '../selectors.ts';
import {type PatternDrag, usePatternDrag} from '../use-pattern-drag.ts';
import '../pattern-tint.css';
import './PatternChip.css';

type PatternChipProps = {
  pattern: Pattern;
};

function fittingTitle(pattern: Pattern): string {
  return `${lengthText(pattern)}. Drag it onto the grid, or click it, then the grid, to place it; click it again or press Escape to stop. Or mark bars by their numbers first, then click it.`;
}

function misfitTitle(pattern: Pattern): string {
  const {numerator, denominator}: TimeSignature = pattern.timeSignature;
  return `${lengthText(pattern)}. Made in ${numerator}/${denominator}, it does not fit this time signature.`;
}

function PatternChip(props: PatternChipProps) {
  const {pattern}: PatternChipProps = props;
  const isFitting: boolean = fitsTimeSignature(
    pattern,
    useAppSelector(selectTimeSignature),
  );
  const isPicked: boolean = useAppSelector(
    (state: AppState) => selectPickedPattern(state)?.id === pattern.id,
  );
  const dispatch: AppDispatch = useAppDispatch();
  const areBarsChosen: boolean = useAppSelector(selectAreBarsChosen);
  const markedBars: BarRange = useAppSelector(selectMarkedBars, haveSameValues);
  const canFillMarkedBars: boolean = useAppSelector((state: AppState) =>
    selectCanFillMarkedBars(state, pattern),
  );
  function placeOrPick(): void {
    if (!areBarsChosen) {
      dispatch(patternPicked(pattern.id));
      return;
    }
    dispatch(
      canFillMarkedBars
        ? barsFilled({patternId: pattern.id, ...markedBars})
        : fillRefused(pattern.id),
    );
  }

  const drag: PatternDrag = usePatternDrag({
    canDrag: isFitting,
    onDragStart: () => dispatch(patternDragged(pattern.id)),
    onDrop: (column: SongColumn) =>
      dispatch(blockPlaced({patternId: pattern.id, column})),
    onClick: placeOrPick,
  });

  return (
    <span className={`pattern-chip ${patternTintClass(pattern)}`}>
      <button
        type="button"
        className="pattern-button"
        title={isFitting ? fittingTitle(pattern) : misfitTitle(pattern)}
        aria-pressed={isPicked}
        disabled={!isFitting}
        {...drag.handlers}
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
      {drag.pointer !== null && (
        <PatternDragLabel pattern={pattern} pointer={drag.pointer} />
      )}
    </span>
  );
}

export default PatternChip;
