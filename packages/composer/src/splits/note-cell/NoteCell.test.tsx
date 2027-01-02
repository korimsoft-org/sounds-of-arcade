import {describe, expect, it, jest} from '@jest/globals';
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
import {patternCreated, splitInserted} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {itemsOf} from '../../store/slice-state.ts';
import {useAppSelector} from '../../store/hooks.ts';
import type {AppState, AppStore} from '../../store/store.ts';
import {undone} from '../../undo/undoable.ts';
import {NoteKind} from '../note-kind.ts';
import {
  type Split,
  type SplitNote,
  SplitNoteKind,
  aFilledSplit,
} from '../split.ts';
import {SplitLength} from '../split-length.ts';
import {noteKindPicked, splitLengthPicked} from '../splitChoiceSlice.ts';
import NoteCell from './NoteCell.tsx';

type Piece = {position: number; columnCount: number};

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

let store: AppStore;
let output: FakeAudioOutput;

type ThirdNoteProps = {
  position: number;
};

function ThirdNote(props: ThirdNoteProps) {
  const split: Split | undefined = useAppSelector((state: AppState) =>
    selectVisibleSplitAt(state, {key: 38, bar: 1, position: props.position}),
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

function splitsOnTrack(): Split[] {
  return itemsOf(store.getState().song.present.drumSplits);
}

function velocities(): (number | null)[][] {
  return splitsOnTrack().map(({notes}: Split) =>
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

function pickOneCellQuintuplet(): void {
  dispatch(
    noteKindPicked(NoteKind.Quintuplet),
    splitLengthPicked(SplitLength.OneCell),
    dynamicPicked(Dynamic.Ghost),
  );
}

function renderThirdNoteOfTriplet(
  {position, columnCount}: Piece,
  dynamic: Dynamic,
): void {
  store = aSongStore({
    timeSignature: fourFour,
    bars: 2,
  });
  store.dispatch(
    splitInserted({
      piece: {key: 38, bar: 1, position, columnCount},
      noteCount: 3,
      dynamic,
    }),
  );
  output = renderWithPlayer(<ThirdNote position={position} />, store).output;
}

describe('NoteCell', () => {
  fakePointerCapture();

  it('is labelled by its drum, place and number, and titled by its hit', () => {
    renderThirdNoteOfTriplet({position: 4, columnCount: 4}, Dynamic.Normal);

    expect([
      note().getAttribute('aria-label'),
      note().getAttribute('title'),
    ]).toStrictEqual([
      'Snare, bar 2, sixteenth 5, note 3 of 3',
      'Normal, velocity 90',
    ]);
  });

  it('removes its hit on a click with Single picked, and places one that sounds on a second', async () => {
    renderThirdNoteOfTriplet({position: 4, columnCount: 4}, Dynamic.Normal);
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
    renderThirdNoteOfTriplet({position: 4, columnCount: 4}, Dynamic.Normal);
    dispatch(
      noteKindPicked(NoteKind.Triplet),
      splitLengthPicked(SplitLength.OneCell),
    );

    await userEvent.click(note());

    expect(velocities()).toStrictEqual([]);
  });

  it.each([
    {clientX: 105, position: 6},
    {clientX: 120, position: 7},
  ])(
    'puts a quintuplet of 1 cell at position $position, in the place of the whole triplet, for a click at $clientX pixels on a note that spans positions 6 and 7',
    async ({clientX, position}) => {
      renderThirdNoteOfTriplet({position: 4, columnCount: 4}, Dynamic.Normal);
      const noteLeft: number = 100;
      const noteWidth: number = 40;
      jest
        .spyOn(note(), 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(noteLeft, 0, noteWidth, 30));
      pickOneCellQuintuplet();

      await userEvent.pointer({
        keys: '[MouseLeft]',
        target: note(),
        coords: {clientX},
      });

      expect(splitsOnTrack()).toStrictEqual([
        aFilledSplit(
          {key: 38, bar: 1, position, columnCount: 1},
          5,
          Dynamic.Ghost,
        ),
      ]);
    },
  );

  it('puts a quintuplet of 1 cell where the note starts when Enter is pressed on it', async () => {
    renderThirdNoteOfTriplet({position: 4, columnCount: 4}, Dynamic.Normal);
    pickOneCellQuintuplet();
    act(() => {
      note().focus();
    });

    await userEvent.keyboard('{Enter}');

    expect(splitsOnTrack()).toStrictEqual([
      aFilledSplit(
        {key: 38, bar: 1, position: 6, columnCount: 1},
        5,
        Dynamic.Ghost,
      ),
    ]);
  });

  it('makes one change to undo of a drag, which sets only its own velocity', async () => {
    renderThirdNoteOfTriplet({position: 4, columnCount: 4}, Dynamic.Normal);

    await dragCell(note(), 90, 80);
    const velocitiesAfterDrag: (number | null)[][] = velocities();
    dispatch(undone());

    expect([velocitiesAfterDrag, velocities()]).toStrictEqual([
      [[90, 90, 110]],
      [[90, 90, 90]],
    ]);
  });

  it('tells the column it starts in while a pattern is picked, which a click places on that beat', async () => {
    renderThirdNoteOfTriplet({position: 4, columnCount: 4}, Dynamic.Normal);
    dispatch(
      patternCreated(
        aPattern({id: 'fill', beatCount: 1, timeSignature: fourFour}),
      ),
      patternPicked('fill'),
      noteKindPicked(NoteKind.Triplet),
    );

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
