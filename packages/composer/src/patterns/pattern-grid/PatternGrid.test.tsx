import {afterEach, describe, expect, it, jest} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {Dynamic} from '../../dynamics/dynamic.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {getCell, queryCell} from '../../fixtures/hit-cells.ts';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import {BeatUnit} from '../../song/time-signature.ts';
import {sliceStateOf} from '../../store/slice-state.ts';
import ZoomChoice from '../../zoom/zoom-choice/ZoomChoice.tsx';
import {type Pattern} from '../pattern.ts';
import PatternGrid from './PatternGrid.tsx';

function drawnBeatCount(container: HTMLElement): number {
  return container.querySelectorAll('.virtual-row-item').length;
}

describe('PatternGrid', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('has a line per drum, as long as the pattern: 2 beats of 6/8 are 12 sixteenths', () => {
    const pattern: Pattern = aPattern({
      id: 'fill',
      beatCount: 2,
      timeSignature: {numerator: 6, denominator: BeatUnit.Eighth},
    });
    renderWithPlayer(
      <PatternGrid
        pattern={pattern}
        lines={[
          {key: 36, name: 'Kick'},
          {key: 38, name: 'Snare'},
        ]}
      />,
      aSongStore({drumPatterns: sliceStateOf([pattern])}),
    );

    expect(
      [/^Kick in the pattern/, /^Snare in the pattern/].map(
        (name: RegExp) => screen.getAllByRole('button', {name}).length,
      ),
    ).toStrictEqual([12, 12]);
  });

  it('goes on in the next bar: the fifth beat of 4/4 starts bar 2', () => {
    const pattern: Pattern = aPattern({
      id: 'fill',
      beatCount: 5,
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
      hits: [{key: 36, column: 16, dynamic: Dynamic.Accent, velocity: 111}],
    });
    renderWithPlayer(
      <PatternGrid pattern={pattern} lines={[{key: 36, name: 'Kick'}]} />,
      aSongStore({drumPatterns: sliceStateOf([pattern])}),
    );

    expect([
      getCell('Kick', 2, 1).getAttribute('aria-pressed'),
      queryCell('Kick', 2, 5),
    ]).toStrictEqual(['true', null]);
  });

  it('widens its columns with the zoom and draws only the beats then in view', async () => {
    let rowWidth: number = 4000;
    jest
      .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockImplementation(() => rowWidth);
    jest.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(350);
    const pattern: Pattern = aPattern({
      id: 'fill',
      beatCount: 40,
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
    });
    const {container} = renderWithPlayer(
      <>
        <ZoomChoice />
        <PatternGrid pattern={pattern} lines={[{key: 36, name: 'Kick'}]} />
      </>,
      aSongStore({drumPatterns: sliceStateOf([pattern])}),
    );
    const beatsOnOpening: number = drawnBeatCount(container);

    rowWidth = 16000;
    await userEvent.click(screen.getByLabelText('4×'));

    expect([
      container
        .querySelector<HTMLElement>('.pattern-grid')
        ?.style.getPropertyValue('--column-width'),
      beatsOnOpening,
      drawnBeatCount(container),
    ]).toStrictEqual(['calc(4 * var(--cell-size))', 5, 2]);
  });
});
