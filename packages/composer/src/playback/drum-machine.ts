import {velocityGain} from '../dynamics/velocity-gain.ts';
import type {AudioOutput, PlayingNote} from './audio-output/audio-output.ts';

export type DrumHit = {
  key: number;
  velocity: number;
  time: number;
};

export type DrumMachine = {
  hit: (hit: DrumHit) => void;
  silence: () => void;
};

type RingingHit = {
  hit: DrumHit;
  note: PlayingNote;
};

export function createDrumMachine(
  output: AudioOutput,
  keysCutOffBy: ReadonlyMap<number, number[]>,
): DrumMachine {
  const ringingHits: Set<RingingHit> = new Set<RingingHit>();

  function cutOff(ringing: RingingHit, time: number): void {
    ringing.note.stopAt(time);
    ringingHits.delete(ringing);
  }

  return {
    hit(hit: DrumHit): void {
      const cutOffKeys: number[] = keysCutOffBy.get(hit.key) ?? [];
      [...ringingHits]
        .filter(
          (ringing: RingingHit): boolean =>
            cutOffKeys.includes(ringing.hit.key) && ringing.hit.time < hit.time,
        )
        .forEach((ringing: RingingHit) => cutOff(ringing, hit.time));

      const ringing: RingingHit = {
        hit,
        note: output.play(
          {
            key: hit.key,
            gain: velocityGain(hit.velocity),
            startTime: hit.time,
          },
          () => ringingHits.delete(ringing),
        ),
      };
      ringingHits.add(ringing);
    },
    silence(): void {
      const now: number = output.currentTime();
      ringingHits.forEach((ringing: RingingHit) => cutOff(ringing, now));
    },
  };
}
