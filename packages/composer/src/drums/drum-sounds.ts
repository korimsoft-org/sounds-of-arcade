import closedHiHatUrl from './kit/closed-hi-hat.wav';
import crashUrl from './kit/crash.wav';
import kickUrl from './kit/kick.wav';
import lowTomUrl from './kit/low-tom.wav';
import openHiHatUrl from './kit/open-hi-hat.wav';
import snareUrl from './kit/snare.wav';

export const drumSoundUrls: ReadonlyMap<number, string> = new Map([
  [36, kickUrl],
  [38, snareUrl],
  [42, closedHiHatUrl],
  [46, openHiHatUrl],
  [45, lowTomUrl],
  [49, crashUrl],
]);
