import {describe, expect, it} from '@jest/globals';
import {act, fireEvent, screen} from '@testing-library/react';
import {velocityGain} from '../../dynamics/velocity-gain.ts';
import {
  type RenderWithPlayerResult,
  renderWithPlayer,
} from '../../playback/player-provider/render-with-player.tsx';
import {createAppStore} from '../../store/store.ts';
import LineName from './LineName.tsx';

const normalVelocity: number = 90;

describe('LineName', () => {
  it('plays its drum alone, as loud as a normal hit', async () => {
    const {output}: RenderWithPlayerResult = renderWithPlayer(
      <LineName line={{key: 45, name: 'Low tom'}} />,
      createAppStore(),
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', {name: 'Low tom'}));
    });

    expect(output.notes).toMatchObject([
      {key: 45, gain: velocityGain(normalVelocity)},
    ]);
  });
});
