import {DrumKey} from './drums.ts';
import closedHiHatUrl from './kit/closed-hi-hat.wav';
import crashUrl from './kit/crash.wav';
import kickUrl from './kit/kick.wav';
import lowTomUrl from './kit/low-tom.wav';
import openHiHatUrl from './kit/open-hi-hat.wav';
import snareUrl from './kit/snare.wav';

export const drumSoundUrls: ReadonlyMap<number, string> = new Map([
  [DrumKey.Kick, kickUrl],
  [DrumKey.Snare, snareUrl],
  [DrumKey.ClosedHiHat, closedHiHatUrl],
  [DrumKey.OpenHiHat, openHiHatUrl],
  [DrumKey.LowTom, lowTomUrl],
  [DrumKey.Crash, crashUrl],
]);
