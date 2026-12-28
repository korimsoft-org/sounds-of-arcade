import {useWindowKeyDown} from 'sounds-of-arcade-ui';
import {isAFieldWithTypingInput} from '../../keyboard/is-a-field-with-typing-input.ts';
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
    if (isUndoShortcut(event) && !isAFieldWithTypingInput(event.target)) {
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
