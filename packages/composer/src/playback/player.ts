import type {HitSound, SongColumn} from '../track/track.ts';

export type Player = {
  play: () => void;
  playPattern: (patternId: string) => void;
  stop: () => void;
  startFromBar: (bar: number) => void;
  playDrum: (key: number, velocity: number) => void;
  soundPlacedHit: (hit: HitSound) => void;
  placeNow: () => SongColumn | null;
};
