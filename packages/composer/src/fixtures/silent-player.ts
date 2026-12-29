import type {Player} from '../playback/player.ts';

export const silentPlayer: Player = {
  play: () => {},
  playPattern: () => {},
  stop: () => {},
  startFromBar: () => {},
  playDrum: () => {},
  soundPlacedHit: () => {},
  placeNow: () => null,
};
