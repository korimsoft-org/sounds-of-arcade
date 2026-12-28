import {describe, expect, it, jest} from '@jest/globals';
import {fireEvent, screen} from '@testing-library/react';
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
  canDrag?: () => boolean;
};

function renderHit(changes: HitChanges): jest.Mock<(velocity: number) => void> {
  const onVelocitySet = jest.fn<(velocity: number) => void>();
  renderWithStore(
    <HitButton
      label="Kick"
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

function dragUpBy(pixels: number): void {
  const button: HTMLElement = screen.getByRole('button');
  fireEvent.pointerDown(button, {button: 0, clientY: 100});
  fireEvent.pointerMove(button, {clientY: 100 - pixels});
}

describe('HitButton', () => {
  fakePointerCapture();

  it('sets the velocity by a drag and by the arrow keys', () => {
    const onVelocitySet: jest.Mock<(velocity: number) => void> = renderHit({});

    dragUpBy(10);
    fireEvent.keyDown(screen.getByRole('button'), {key: 'ArrowDown'});

    expect(onVelocitySet.mock.calls).toStrictEqual([[100], [89]]);
  });

  it('keeps the velocity of a hit in a block', () => {
    const onVelocitySet: jest.Mock<(velocity: number) => void> = renderHit({
      blockPattern: fill,
    });

    dragUpBy(10);
    fireEvent.keyDown(screen.getByRole('button'), {key: 'ArrowDown'});

    expect(onVelocitySet).not.toHaveBeenCalled();
  });

  it('is not dragged while it must not be', () => {
    const onVelocitySet: jest.Mock<(velocity: number) => void> = renderHit({
      canDrag: () => false,
    });

    dragUpBy(10);

    expect(onVelocitySet).not.toHaveBeenCalled();
  });

  it('marks the start of a beat, and the block it lies in by its colour', () => {
    renderHit({blockPattern: fill});

    expect(screen.getByRole('button').className).toBe(
      'hit-button is-beat-start is-in-block pattern-tint-sun',
    );
  });
});
