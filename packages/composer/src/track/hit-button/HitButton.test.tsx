import {describe, expect, it, jest} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {Dynamic} from '../../dynamics/dynamic.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {fakePointerCapture} from '../../fixtures/fake-pointer-capture.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {type Pattern, PatternTint} from '../../patterns/pattern.ts';
import {createAppStore} from '../../store/store.ts';
import HitButton from './HitButton.tsx';

const fill: Pattern = aPattern({name: 'Fill', tint: PatternTint.Sun});

type HitChanges = {
  blockPattern?: Pattern;
  canDrag?: boolean;
  noteNumber?: number;
};

function renderHit(changes: HitChanges): jest.Mock<(velocity: number) => void> {
  const onVelocitySet = jest.fn<(velocity: number) => void>();
  renderWithStore(
    <HitButton
      label="Kick"
      rowName="Kick"
      bar={0}
      position={4}
      columnsPerBeat={4}
      hit={{key: 36, dynamic: Dynamic.Normal, velocity: 90}}
      onClick={() => {}}
      onVelocitySet={onVelocitySet}
      {...changes}
    />,
    createAppStore(),
  );
  return onVelocitySet;
}

async function dragUpBy(pixels: number): Promise<void> {
  const button: HTMLElement = screen.getByRole('button');
  await userEvent.pointer([
    {keys: '[MouseLeft>]', target: button, coords: {clientY: 100}},
    {target: button, coords: {clientY: 100 - pixels}},
  ]);
}

describe('HitButton', () => {
  fakePointerCapture();

  it('sets the velocity by a drag and by the arrow keys', async () => {
    const onVelocitySet: jest.Mock<(velocity: number) => void> = renderHit({});

    await dragUpBy(10);
    await userEvent.keyboard('{ArrowDown}');

    expect(onVelocitySet.mock.calls).toStrictEqual([[100], [89]]);
  });

  it('keeps the velocity of a hit in a block', async () => {
    const onVelocitySet: jest.Mock<(velocity: number) => void> = renderHit({
      blockPattern: fill,
    });

    await dragUpBy(10);
    await userEvent.keyboard('{ArrowDown}');

    expect(onVelocitySet).not.toHaveBeenCalled();
  });

  it('is not dragged while it must not be', async () => {
    const onVelocitySet: jest.Mock<(velocity: number) => void> = renderHit({
      canDrag: false,
    });

    await dragUpBy(10);

    expect(onVelocitySet).not.toHaveBeenCalled();
  });

  it.each([
    {noteNumber: 1, className: 'hit-button is-beat-start'},
    {noteNumber: 2, className: 'hit-button'},
  ])(
    'has the class "$className" as note $noteNumber of a split on a beat',
    ({noteNumber, className}) => {
      renderHit({noteNumber});

      expect(screen.getByRole('button').className).toBe(className);
    },
  );

  it('marks the start of a beat, and the block it lies in by its colour', () => {
    renderHit({blockPattern: fill});

    expect(screen.getByRole('button').className).toBe(
      'hit-button is-beat-start is-in-block pattern-tint-sun',
    );
  });
});
