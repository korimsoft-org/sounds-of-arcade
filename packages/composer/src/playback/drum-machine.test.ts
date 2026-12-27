import {beforeEach, describe, expect, it} from '@jest/globals';
import {FakeAudioOutput, type FakeNote} from '../fixtures/fake-audio-output.ts';
import {type DrumMachine, createDrumMachine} from './drum-machine.ts';

const kick: number = 36;
const closedHiHat: number = 42;
const openHiHat: number = 46;

const keysCutOffBy: ReadonlyMap<number, number[]> = new Map([
  [closedHiHat, [openHiHat]],
]);

let output: FakeAudioOutput;
let machine: DrumMachine;

function stopTimes(): (number | null)[] {
  return output.notes.map((note: FakeNote) => note.stoppedAt);
}

describe('createDrumMachine', () => {
  beforeEach(() => {
    output = new FakeAudioOutput();
    machine = createDrumMachine(output, keysCutOffBy);
  });

  it('plays a hit at its time, half the velocity at a quarter of the gain', () => {
    machine.hit({key: kick, velocity: 63.5, time: 2});

    expect(output.notes).toMatchObject([
      {key: kick, gain: 0.25, startTime: 2, stoppedAt: null},
    ]);
  });

  it('cuts off a ringing open hi-hat, and nothing else, when the closed one is hit', () => {
    machine.hit({key: kick, velocity: 90, time: 1});
    machine.hit({key: openHiHat, velocity: 90, time: 1});
    machine.hit({key: closedHiHat, velocity: 90, time: 1.5});

    expect(stopTimes()).toStrictEqual([null, 1.5, null]);
  });

  it('plays an open and a closed hi-hat hit at the same time both', () => {
    machine.hit({key: openHiHat, velocity: 90, time: 1});
    machine.hit({key: closedHiHat, velocity: 90, time: 1});

    expect(stopTimes()).toStrictEqual([null, null]);
  });

  it('silences every hit that rings or is still to come, but not one that has ended', () => {
    machine.hit({key: kick, velocity: 90, time: 1});
    machine.hit({key: openHiHat, velocity: 90, time: 1});
    machine.hit({key: kick, velocity: 90, time: 2});
    output.notes[0]?.end();
    output.seconds = 1.25;

    machine.silence();

    expect(stopTimes()).toStrictEqual([null, 1.25, 1.25]);
  });

  it('silences an open hi-hat at once that a closed one was to cut off later', () => {
    machine.hit({key: openHiHat, velocity: 90, time: 1});
    machine.hit({key: closedHiHat, velocity: 90, time: 1.1});
    output.seconds = 1.02;

    machine.silence();

    expect(stopTimes()).toStrictEqual([1.02, 1.02]);
  });

  it('cuts off an open hi-hat at the first of two closed ones', () => {
    machine.hit({key: openHiHat, velocity: 90, time: 1});
    machine.hit({key: closedHiHat, velocity: 90, time: 1.1});
    machine.hit({key: closedHiHat, velocity: 90, time: 1.2});

    expect(stopTimes()).toStrictEqual([1.1, null, null]);
  });
});
