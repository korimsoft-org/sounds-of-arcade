import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../../dynamics/dynamic.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {queryCell, queryNote} from '../../fixtures/hit-cells.ts';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import {splitInserted} from '../../song/songSlice.ts';
import {BeatUnit} from '../../song/time-signature.ts';
import type {AppStore} from '../../store/store.ts';
import LineCell from './LineCell.tsx';

describe('LineCell', () => {
  it('draws a triplet over 2 cells as three notes in the width of its columns, in the place of both', () => {
    const store: AppStore = aSongStore({
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
      bars: 1,
    });
    store.dispatch(
      splitInserted({
        piece: {key: 38, bar: 0, position: 0, columnCount: 2},
        noteCount: 3,
        dynamic: Dynamic.Normal,
      }),
    );

    const {container} = renderWithPlayer(
      <>
        {[0, 1, 2].map((position: number) => (
          <LineCell
            key={position}
            line={{key: 38, name: 'Snare'}}
            bar={0}
            position={position}
            columnsPerBeat={4}
          />
        ))}
      </>,
      store,
    );

    expect([
      [1, 2, 3, 4].map(
        (noteNumber: number) => queryNote('Snare', 1, 1, noteNumber) !== null,
      ),
      container.querySelector<HTMLElement>('.split-notes')?.style.width,
      queryCell('Snare', 1, 2),
      queryCell('Snare', 1, 3)?.getAttribute('data-note'),
    ]).toStrictEqual([
      [true, true, true, false],
      'calc(2 * var(--column-width))',
      null,
      null,
    ]);
  });
});
