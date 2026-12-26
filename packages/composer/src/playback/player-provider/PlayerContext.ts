import {createContext, useContext} from 'react';
import type {Player} from '../player.ts';

export const PlayerContext = createContext<Player | null>(null);

export function usePlayer(): Player {
  const player: Player | null = useContext(PlayerContext);
  if (player === null) {
    throw new Error('A component that plays needs a PlayerProvider above it');
  }

  return player;
}
