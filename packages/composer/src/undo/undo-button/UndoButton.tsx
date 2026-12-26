import {isInNumberField} from '../../keyboard/is-in-number-field.ts';
import {useWindowKeyDown} from '../../keyboard/use-window-key-down.ts';
import {selectCanUndo} from '../../song/selectors.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {undone} from '../undoable.ts';

function isUndoShortcut(event: KeyboardEvent): boolean {
  return (
    (event.ctrlKey || event.metaKey) &&
    !event.shiftKey &&
    !event.altKey &&
    event.key.toLowerCase() === 'z'
  );
}

function UndoButton() {
  const canUndo: boolean = useAppSelector(selectCanUndo);
  const dispatch: AppDispatch = useAppDispatch();

  function undoOnShortcut(event: KeyboardEvent): void {
    if (isUndoShortcut(event) && !isInNumberField(event)) {
      event.preventDefault();
      dispatch(undone());
    }
  }

  useWindowKeyDown(undoOnShortcut);

  function undo(): void {
    dispatch(undone());
  }

  return (
    <button
      type="button"
      className="glow-button"
      title="Undo the last change (Ctrl+Z)"
      disabled={!canUndo}
      onClick={undo}
    >
      Undo
    </button>
  );
}

export default UndoButton;
