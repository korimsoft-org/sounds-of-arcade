import {describe, expect, it} from '@jest/globals';
import {renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import type {Player} from '../player.ts';
import {PlayerContext, usePlayer} from './PlayerContext.ts';

const silentPlayer: Player = {
  play: () => {},
  playPattern: () => {},
  stop: () => {},
  startFromBar: () => {},
  playDrum: () => {},
  placeNow: () => null,
};

describe('usePlayer', () => {
  it('gives the player of the context above it', () => {
    expect(
      renderHook(usePlayer, {
        wrapper: ({children}: {children: ReactNode}) => (
          <PlayerContext value={silentPlayer}>{children}</PlayerContext>
        ),
      }).result.current,
    ).toBe(silentPlayer);
  });

  it('refuses a component without a player above it', () => {
    expect(() => renderHook(usePlayer)).toThrow(
      'A component that plays needs a PlayerProvider above it',
    );
  });
});
