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
  cutOffTime: number;
};

export function createDrumMachine(
  output: AudioOutput,
  keysCutOffBy: ReadonlyMap<number, number[]>,
): DrumMachine {
  const ringingHits = new Set<RingingHit>();

  function cutOff(ringingHit: RingingHit, time: number): void {
    // A later cut-off would start the fade again and let the hit ring on.
    if (time < ringingHit.cutOffTime) {
      ringingHit.note.stopAt(time);
      ringingHit.cutOffTime = time;
    }
  }

  return {
    hit(hit: DrumHit): void {
      const cutOffKeys: number[] = keysCutOffBy.get(hit.key) ?? [];
      [...ringingHits]
        .filter(
          (ringingHit: RingingHit): boolean =>
            cutOffKeys.includes(ringingHit.hit.key) &&
            ringingHit.hit.time < hit.time,
        )
        .forEach((ringingHit: RingingHit) => cutOff(ringingHit, hit.time));

      const ringingHit: RingingHit = {
        hit,
        note: output.play(
          {
            key: hit.key,
            gain: velocityGain(hit.velocity),
            startTime: hit.time,
          },
          () => ringingHits.delete(ringingHit),
        ),
        cutOffTime: Infinity,
      };
      ringingHits.add(ringingHit);
    },
    silence(): void {
      const now: number = output.currentTime();
      ringingHits.forEach((ringingHit: RingingHit) => cutOff(ringingHit, now));
      ringingHits.clear();
    },
  };
}
