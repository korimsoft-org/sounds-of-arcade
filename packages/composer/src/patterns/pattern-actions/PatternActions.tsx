import {blockUnlinked, stretchSaved} from '../../song/songSlice.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import type {Block} from '../block.ts';
import type {Stretch} from '../stretch.ts';
import {
  selectIsSplitMarked,
  selectMarkedPieceText,
  selectMarkedStretch,
  selectSelectedBlock,
  splitsNotSavedText,
} from '../selectors.ts';
import {type NewPatternMaker, useNewPattern} from '../use-new-pattern.ts';
import './PatternActions.css';

function PatternActions() {
  const markedPieceText: string = useAppSelector(selectMarkedPieceText);
  const selectedBlock: Block | undefined = useAppSelector(selectSelectedBlock);
  const markedStretch: Stretch = useAppSelector(selectMarkedStretch);
  const isSplitMarked: boolean = useAppSelector(selectIsSplitMarked);
  const newPattern: NewPatternMaker = useNewPattern();
  const dispatch: AppDispatch = useAppDispatch();

  function saveStretch(): void {
    const {beatCount, start}: Stretch = markedStretch;
    dispatch(stretchSaved({pattern: newPattern(beatCount), start}));
  }

  function unlink(): void {
    if (selectedBlock !== undefined) {
      dispatch(blockUnlinked(selectedBlock.id));
    }
  }

  return (
    <div className="pattern-actions">
      <button
        type="button"
        className="glow-button"
        title={
          isSplitMarked
            ? splitsNotSavedText
            : `Make a pattern of ${markedPieceText}, and link it there. Mark another piece by the bar numbers, or by the row below them for beats, with a click, a drag or the arrow keys.`
        }
        disabled={isSplitMarked}
        onClick={saveStretch}
      >
        Save as pattern
      </button>
      <button
        type="button"
        className="glow-button"
        title="Turn the selected block into ordinary hits, and with it the blocks it lies on"
        disabled={selectedBlock === undefined}
        onClick={unlink}
      >
        Unlink
      </button>
    </div>
  );
}

export default PatternActions;
