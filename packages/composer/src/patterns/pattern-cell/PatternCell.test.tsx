import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, fireEvent, screen} from '@testing-library/react';
import {Dynamic} from '../../dynamics/dynamic.ts';
import {dynamicPicked} from '../../dynamics/dynamicSlice.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import type {
  FakeAudioOutput,
  FakeNote,
} from '../../fixtures/fake-audio-output.ts';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import {patternStarted} from '../../playback/playbackSlice.ts';
import {selectPatternById} from '../../song/selectors.ts';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import type {PatternHit} from '../pattern.ts';
import PatternCell from './PatternCell.tsx';

let store: AppStore;
let output: FakeAudioOutput;

function hits(): PatternHit[] | undefined {
  return selectPatternById(store.getState(), 'verse')?.hits;
}

async function clickCell(): Promise<void> {
  await act(async () => {
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Snare in the pattern, bar 2, sixteenth 5',
      }),
    );
  });
}

describe('PatternCell', () => {
  beforeEach(() => {
    store = aSongStore({
      drumPatterns: sliceStateOf([aPattern({id: 'verse', hits: []})]),
    });
    store.dispatch(dynamicPicked(Dynamic.Accent));
    output = renderWithPlayer(
      <PatternCell
        patternId="verse"
        line={{key: 38, name: 'Snare'}}
        bar={1}
        position={4}
        columnsPerBar={16}
        columnsPerBeat={4}
      />,
      store,
    ).output;
  });

  it('places a hit of the picked dynamic at its column of the pattern, and removes it on a second click', async () => {
    await clickCell();
    const hitsAfterPlacing: PatternHit[] | undefined = hits();
    await clickCell();

    expect([hitsAfterPlacing, hits()]).toStrictEqual([
      [{key: 38, column: 20, dynamic: 'accent', velocity: 120}],
      [],
    ]);
  });

  it('sounds a placed hit once', async () => {
    await clickCell();

    expect(output.notes.map((note: FakeNote) => note.key)).toStrictEqual([38]);
  });

  it('leaves the sound of a placed hit to the pattern while it plays', async () => {
    act(() => {
      store.dispatch(patternStarted('verse'));
    });

    await clickCell();

    expect([hits()?.length, output.notes]).toStrictEqual([1, []]);
  });

  it('sets the velocity of its hit with the arrow keys', async () => {
    await clickCell();

    fireEvent.keyDown(screen.getByRole('button'), {key: 'ArrowUp'});

    expect(hits()?.[0].velocity).toBe(121);
  });
});
