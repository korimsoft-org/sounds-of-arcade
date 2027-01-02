import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {FakeAudioOutput, type FakeNote} from '../fixtures/fake-audio-output.ts';
import type {ColumnHit} from '../track/track.ts';
import {type DrumMachine, createDrumMachine} from './drum-machine.ts';
import {drumHitsInTimeOrder} from './drum-hits.ts';

const kick: number = 36;
const closedHiHat: number = 42;
const openHiHat: number = 46;

describe('drumHitsInTimeOrder', () => {
  it('starts a hit with its column, or as far into it as the hit says', () => {
    const hits: ColumnHit[] = [
      {key: kick, dynamic: Dynamic.Normal, velocity: 90},
      {
        key: closedHiHat,
        dynamic: Dynamic.Ghost,
        velocity: 40,
        startInColumn: 0.25,
      },
    ];

    expect(
      drumHitsInTimeOrder(hits, {startTime: 3, secondsPerColumn: 0.5}),
    ).toStrictEqual([
      {key: kick, velocity: 90, time: 3},
      {key: closedHiHat, velocity: 40, time: 3.125},
    ]);
  });

  it('lets a closed hi-hat late in a column cut off an open one earlier in it, whichever is listed first', () => {
    const hits: ColumnHit[] = [
      {
        key: closedHiHat,
        dynamic: Dynamic.Normal,
        velocity: 90,
        startInColumn: 0.5,
      },
      {key: openHiHat, dynamic: Dynamic.Normal, velocity: 90},
    ];
    const output = new FakeAudioOutput();
    const machine: DrumMachine = createDrumMachine(
      output,
      new Map([[closedHiHat, [openHiHat]]]),
    );

    drumHitsInTimeOrder(hits, {startTime: 1, secondsPerColumn: 1}).forEach(
      machine.hit,
    );

    expect(
      output.notes.map(({key, stoppedAt}: FakeNote) => [key, stoppedAt]),
    ).toStrictEqual([
      [openHiHat, 1.5],
      [closedHiHat, null],
    ]);
  });
});
