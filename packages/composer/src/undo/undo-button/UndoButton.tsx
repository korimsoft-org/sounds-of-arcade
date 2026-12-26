import {useEffect} from 'react';
import {selectCanUndo} from '../../song/selectors.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {undone} from '../undoable.ts';

// A number field has an undo of its own for the digits typed in it.
function isInNumberField(event: KeyboardEvent): boolean {
  return (
    event.target instanceof HTMLInputElement && event.target.type === 'number'
  );
}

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

  useEffect(() => {
    function undoOnShortcut(event: KeyboardEvent): void {
      if (isUndoShortcut(event) && !isInNumberField(event)) {
        event.preventDefault();
        dispatch(undone());
      }
    }

    window.addEventListener('keydown', undoOnShortcut);
    return () => window.removeEventListener('keydown', undoOnShortcut);
  }, [dispatch]);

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
