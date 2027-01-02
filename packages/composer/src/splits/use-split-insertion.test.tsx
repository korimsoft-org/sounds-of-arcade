import {beforeEach, describe, expect, it} from '@jest/globals';
import {act} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {Dynamic} from '../dynamics/dynamic.ts';
import {dynamicPicked} from '../dynamics/dynamicSlice.ts';
import {velocityGain} from '../dynamics/velocity-gain.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {aSongStore} from '../fixtures/a-song-store.ts';
import type {FakeAudioOutput, FakeNote} from '../fixtures/fake-audio-output.ts';
import {fakeScrollIntoView} from '../fixtures/fake-scroll-into-view.ts';
import {getCell, getNote} from '../fixtures/hit-cells.ts';
import {renderWithPlayer} from '../fixtures/render-with-player.tsx';
import {patternPicked} from '../patterns/placementSlice.ts';
import {blockPlaced, denominatorPicked} from '../song/songSlice.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import type {AppStore} from '../store/store.ts';
import Bar from '../track/bar/Bar.tsx';
import {NoteKind} from './note-kind.ts';
import {SplitLength} from './split-length.ts';
import {noteKindPicked, splitLengthPicked} from './splitChoiceSlice.ts';

let store: AppStore;
let output: FakeAudioOutput;

function splitIds(): string[] {
  return store.getState().song.present.drumSplits.allIds;
}

async function pressEnterOn(cell: HTMLElement): Promise<void> {
  act(() => {
    cell.focus();
  });
  await userEvent.keyboard('{Enter}');
}

describe('useSplitInsertion', () => {
  fakeScrollIntoView();

  beforeEach(() => {
    store = aSongStore({
      timeSignature: {numerator: 8, denominator: BeatUnit.Eighth},
      bars: 1,
      drumPatterns: sliceStateOf([
        aPattern({
          id: 'fill',
          beatCount: 1,
          timeSignature: {numerator: 8, denominator: BeatUnit.Eighth},
        }),
      ]),
    });
    store.dispatch(
      blockPlaced({patternId: 'fill', column: {bar: 0, position: 2}}),
    );
    store.dispatch(denominatorPicked(BeatUnit.Quarter));
    store.dispatch(noteKindPicked(NoteKind.Triplet));
    store.dispatch(splitLengthPicked(SplitLength.OneBeat));
    store.dispatch(dynamicPicked(Dynamic.Accent));
    output = renderWithPlayer(
      <Bar
        bar={0}
        lines={[{key: 38, name: 'Snare'}]}
        columnsPerBar={32}
        columnsPerBeat={4}
      />,
      store,
    ).output;
  });

  it('plays the drum once for an inserted split', async () => {
    await userEvent.click(getCell('Snare', 1, 7));

    expect([
      splitIds(),
      output.notes.map(({key, gain}: FakeNote) => [key, gain]),
    ]).toStrictEqual([['38-0-6'], [[38, velocityGain(120)]]]);
  });

  it('neither inserts nor plays a split that a block covers in part', async () => {
    await userEvent.click(getCell('Snare', 1, 1));

    expect([splitIds(), output.notes]).toStrictEqual([[], []]);
  });

  it('keeps the focus of the keyboard in the line: on the first note of an inserted split, and on the cell where a removed one was', async () => {
    await pressEnterOn(getCell('Snare', 1, 7));
    const isFirstNoteFocused: boolean =
      document.activeElement === getNote('Snare', 1, 7, 1);
    await pressEnterOn(getNote('Snare', 1, 7, 3));

    expect([
      isFirstNoteFocused,
      splitIds(),
      document.activeElement === getCell('Snare', 1, 7),
    ]).toStrictEqual([true, [], true]);
  });

  it('keeps the focus in the line when Enter removes the last hit of a triplet note by note', async () => {
    await userEvent.click(getCell('Snare', 1, 7));
    act(() => {
      store.dispatch(noteKindPicked(NoteKind.Single));
    });

    await pressEnterOn(getNote('Snare', 1, 7, 1));
    await pressEnterOn(getNote('Snare', 1, 7, 2));
    const isSecondNoteFocused: boolean =
      document.activeElement === getNote('Snare', 1, 7, 2);
    await pressEnterOn(getNote('Snare', 1, 7, 3));

    expect([
      isSecondNoteFocused,
      splitIds(),
      document.activeElement === getCell('Snare', 1, 7),
    ]).toStrictEqual([true, [], true]);
  });

  it('keeps the focus in the line when a picked pattern replaces the triplet', async () => {
    store.dispatch(denominatorPicked(BeatUnit.Eighth));
    await userEvent.click(getCell('Snare', 1, 7));
    act(() => {
      store.dispatch(patternPicked('fill'));
    });

    await pressEnterOn(getNote('Snare', 1, 7, 1));

    expect([
      splitIds(),
      document.activeElement === getCell('Snare', 1, 7),
    ]).toStrictEqual([[], true]);
  });
});
