import {type Reducer, type UnknownAction, createAction} from '@reduxjs/toolkit';

export type History<T> = {
  past: T[];
  present: T;
  // The edit that is still going on, such as a drag: its further changes join its first one, so one undo takes back all of it.
  openEdit: string | null;
};

// Names the edit an action belongs to, or null for an action that is a whole edit by itself.
export type EditNamer = (action: UnknownAction) => string | null;

export const undone = createAction('undo/undone');

export const editEnded = createAction('undo/editEnded');

export const undoLimit: number = 200;

export function historyOf<T>(present: T): History<T> {
  return {past: [], present, openEdit: null};
}

export function canUndo<T>(history: History<T>): boolean {
  return history.past.length > 0;
}

function withLastChangeUndone<T>(history: History<T>): History<T> {
  const previous: T | undefined = history.past.at(-1);

  if (previous === undefined) {
    return history;
  }

  return {past: history.past.slice(0, -1), present: previous, openEdit: null};
}

export function undoable<T>(
  reducer: Reducer<T>,
  nameEdit: EditNamer,
): Reducer<History<T>> {
  return (
    history: History<T> | undefined,
    action: UnknownAction,
  ): History<T> => {
    if (history === undefined) {
      return historyOf(reducer(undefined, action));
    }
    if (undone.match(action)) {
      return withLastChangeUndone(history);
    }
    if (editEnded.match(action)) {
      return history.openEdit === null ? history : {...history, openEdit: null};
    }

    const present: T = reducer(history.present, action);
    if (present === history.present) {
      return history;
    }

    const openEdit: string | null = nameEdit(action);
    const isSameEdit: boolean =
      openEdit !== null && openEdit === history.openEdit;
    return {
      past: isSameEdit
        ? history.past
        : [...history.past, history.present].slice(-undoLimit),
      present,
      openEdit,
    };
  };
}
