import {describe, expect, it} from '@jest/globals';
import {type Reducer, type UnknownAction, createAction} from '@reduxjs/toolkit';
import {
  type History,
  editEnded,
  historyOf,
  undoLimit,
  undoable,
  undone,
} from './undoable.ts';

const numberSet = createAction<number>('numberSet');

const numberDragged = createAction<number>('numberDragged');

function numberReducer(state: number = 0, action: UnknownAction): number {
  return numberSet.match(action) || numberDragged.match(action)
    ? action.payload
    : state;
}

const reducer: Reducer<History<number>> = undoable(
  numberReducer,
  (action: UnknownAction): string | null =>
    numberDragged.match(action) ? 'drag' : null,
);

function historyAfter(...actions: UnknownAction[]): History<number> {
  return actions.reduce(reducer, historyOf(0));
}

type Loudness = {velocity: number};

const loudnessDragged = createAction<Loudness>('loudnessDragged');

function dragBack(
  start: Loudness,
  ...draggedLoudnesses: Loudness[]
): History<Loudness> {
  const loudnessReducer: Reducer<History<Loudness>> = undoable(
    (state: Loudness = start, action: UnknownAction): Loudness =>
      loudnessDragged.match(action) ? action.payload : state,
    (): string => 'drag',
  );
  const actions: UnknownAction[] = [
    ...draggedLoudnesses.map((loudness: Loudness) => loudnessDragged(loudness)),
    editEnded(),
  ];
  return actions.reduce(loudnessReducer, historyOf(start));
}

describe('undoable', () => {
  it('starts with the state its reducer starts with, and nothing to undo', () => {
    expect(reducer(undefined, {type: 'start'})).toStrictEqual({
      past: [],
      present: 0,
      openEdit: null,
    });
  });

  it('takes back one change per undo, the last one first', () => {
    expect([
      historyAfter(numberSet(1), numberSet(2), undone()).present,
      historyAfter(numberSet(1), numberSet(2), undone(), undone()).present,
    ]).toStrictEqual([1, 0]);
  });

  it('changes nothing on an undo with no change to take back', () => {
    expect(historyAfter(undone())).toStrictEqual(historyOf(0));
  });

  it('counts an action that changes nothing as no change', () => {
    expect(historyAfter(numberSet(1), numberSet(1)).past).toStrictEqual([0]);
  });

  it('takes back a whole drag with one undo', () => {
    expect(
      historyAfter(numberSet(1), numberDragged(2), numberDragged(3), undone())
        .present,
    ).toBe(1);
  });

  it('takes back only the second of two drags with one undo', () => {
    expect(
      historyAfter(
        numberDragged(1),
        numberDragged(2),
        editEnded(),
        numberDragged(3),
        undone(),
      ).present,
    ).toBe(2);
  });

  it('leaves nothing to undo of a drag that ends at the value it started from', () => {
    expect(
      dragBack({velocity: 90}, {velocity: 100}, {velocity: 90}),
    ).toStrictEqual(historyOf({velocity: 90}));
  });

  it('forgets the oldest changes beyond its limit', () => {
    const changes: UnknownAction[] = Array.from(
      {length: undoLimit + 1},
      (_empty: unknown, index: number) => numberSet(index + 1),
    );
    const history: History<number> = historyAfter(...changes);

    expect([history.past.length, history.past[0]]).toStrictEqual([
      undoLimit,
      1,
    ]);
  });
});
