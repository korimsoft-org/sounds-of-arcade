import {beforeEach, describe, expect, it} from '@jest/globals';
import {act} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {Dynamic} from '../../dynamics/dynamic.ts';
import {dynamicPicked} from '../../dynamics/dynamicSlice.ts';
import {velocityGain} from '../../dynamics/velocity-gain.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import type {
  FakeAudioOutput,
  FakeNote,
} from '../../fixtures/fake-audio-output.ts';
import {fakePointerCapture} from '../../fixtures/fake-pointer-capture.ts';
import {dragCell, getNote} from '../../fixtures/hit-cells.ts';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import type {Block} from '../../patterns/block.ts';
import {patternPicked} from '../../patterns/placementSlice.ts';
import {selectPointedColumn} from '../../patterns/selectors.ts';
import {selectBlocks, selectVisibleSplitAt} from '../../song/selectors.ts';
import {splitInserted} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {itemsOf, sliceStateOf} from '../../store/slice-state.ts';
import {useAppSelector} from '../../store/hooks.ts';
import type {AppState, AppStore} from '../../store/store.ts';
import {undone} from '../../undo/undoable.ts';
import {NoteKind} from '../note-kind.ts';
import {type Split, type SplitNote, SplitNoteKind} from '../split.ts';
import {SplitLength} from '../split-length.ts';
import {noteKindPicked, splitLengthPicked} from '../splitChoiceSlice.ts';
import NoteCell from './NoteCell.tsx';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

let store: AppStore;
let output: FakeAudioOutput;

function ThirdNoteOfTriplet() {
  const split: Split | undefined = useAppSelector((state: AppState) =>
    selectVisibleSplitAt(state, {key: 38, bar: 1, position: 4}),
  );
  return (
    split && (
      <NoteCell
        line={{key: 38, name: 'Snare'}}
        split={split}
        noteIndex={2}
        columnsPerBeat={4}
      />
    )
  );
}

function note(): HTMLElement {
  return getNote('Snare', 2, 5, 3);
}

function velocities(): (number | null)[][] {
  return itemsOf(store.getState().song.present.drumSplits).map(
    ({notes}: Split) =>
      notes.map((splitNote: SplitNote) =>
        splitNote.kind === SplitNoteKind.Hit ? splitNote.velocity : null,
      ),
  );
}

function dispatch(...actions: Parameters<AppStore['dispatch']>[0][]): void {
  act(() => {
    actions.forEach((action: Parameters<AppStore['dispatch']>[0]) =>
      store.dispatch(action),
    );
  });
}

describe('NoteCell', () => {
  fakePointerCapture();

  beforeEach(() => {
    store = aSongStore({
      timeSignature: fourFour,
      bars: 2,
      drumPatterns: sliceStateOf([
        aPattern({id: 'fill', beatCount: 1, timeSignature: fourFour}),
      ]),
      drumBlocks: sliceStateOf<Block>([]),
    });
    store.dispatch(
      splitInserted({
        piece: {key: 38, bar: 1, position: 4, columnCount: 4},
        noteCount: 3,
        dynamic: Dynamic.Normal,
      }),
    );
    output = renderWithPlayer(<ThirdNoteOfTriplet />, store).output;
  });

  it('is labelled by its drum, place and number, and titled by its hit', () => {
    expect([
      note().getAttribute('aria-label'),
      note().getAttribute('title'),
    ]).toStrictEqual([
      'Snare, bar 2, sixteenth 5, note 3 of 3',
      'Normal, velocity 90',
    ]);
  });

  it('removes its hit on a click with Single picked, and places one that sounds on a second', async () => {
    dispatch(noteKindPicked(NoteKind.Single), dynamicPicked(Dynamic.Normal));

    await userEvent.click(note());
    const velocitiesAfterRemoving: (number | null)[][] = velocities();
    dispatch(dynamicPicked(Dynamic.Accent));
    await userEvent.click(note());

    expect([
      velocitiesAfterRemoving,
      velocities(),
      output.notes.map(({key, gain}: FakeNote) => [key, gain]),
    ]).toStrictEqual([
      [[90, 90, null]],
      [[90, 90, 120]],
      [[38, velocityGain(120)]],
    ]);
  });

  it('removes the whole triplet on a click with Triplet picked, whatever the length', async () => {
    dispatch(
      noteKindPicked(NoteKind.Triplet),
      splitLengthPicked(SplitLength.OneCell),
    );

    await userEvent.click(note());

    expect(velocities()).toStrictEqual([]);
  });

  it('puts a quintuplet of 2 cells in the place of the triplet, from its start', async () => {
    dispatch(
      noteKindPicked(NoteKind.Quintuplet),
      splitLengthPicked(SplitLength.TwoCells),
      dynamicPicked(Dynamic.Ghost),
    );

    await userEvent.click(note());

    expect([
      store.getState().song.present.drumSplits.allIds,
      velocities(),
    ]).toStrictEqual([['38-1-4'], [[40, 40, 40, 40, 40]]]);
  });

  it('makes one change to undo of a drag, which sets only its own velocity', async () => {
    await dragCell(note(), 90, 80);
    const velocitiesAfterDrag: (number | null)[][] = velocities();
    dispatch(undone());

    expect([velocitiesAfterDrag, velocities()]).toStrictEqual([
      [[90, 90, 110]],
      [[90, 90, 90]],
    ]);
  });

  it('tells the column it starts in while a pattern is picked, which a click places on that beat', async () => {
    dispatch(patternPicked('fill'), noteKindPicked(NoteKind.Triplet));

    await userEvent.hover(note());
    const pointedColumn: unknown = selectPointedColumn(store.getState());
    await userEvent.click(note());

    expect([
      pointedColumn,
      selectBlocks(store.getState()).map(({bar, position}: Block) => ({
        bar,
        position,
      })),
      velocities(),
    ]).toStrictEqual([{bar: 1, position: 6}, [{bar: 1, position: 4}], []]);
  });
});
