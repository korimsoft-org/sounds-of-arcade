import {describe, expect, it} from '@jest/globals';
import {
  BeatStep,
  MarkChange,
  type SongBeats,
  stepMarkedBeats,
} from './step-marked-beats.ts';

const threeBarsOfFourBeats: SongBeats = {barCount: 3, beatsPerBar: 4};
const {Back, Forward} = BeatStep;
const {Move, Resize} = MarkChange;

describe('stepMarkedBeats in a song of 3 bars of 4 beats', () => {
  it.each([
    {
      title: 'moves on by one beat',
      mark: {bar: 1, from: 1, to: 1},
      step: Forward,
      change: Move,
      expected: {bar: 1, from: 2, to: 2},
    },
    {
      title: 'moves from the end of several beats, and marks only one',
      mark: {bar: 1, from: 0, to: 2},
      step: Back,
      change: Move,
      expected: {bar: 1, from: 1, to: 1},
    },
    {
      title: 'goes on to the first beat of the next bar',
      mark: {bar: 1, from: 3, to: 3},
      step: Forward,
      change: Move,
      expected: {bar: 2, from: 0, to: 0},
    },
    {
      title: 'goes back to the last beat of the bar before',
      mark: {bar: 1, from: 0, to: 0},
      step: Back,
      change: Move,
      expected: {bar: 0, from: 3, to: 3},
    },
    {
      title: 'stops at the start of the song',
      mark: {bar: 0, from: 0, to: 0},
      step: Back,
      change: Move,
      expected: {bar: 0, from: 0, to: 0},
    },
    {
      title: 'stops at the end of the song',
      mark: {bar: 2, from: 3, to: 3},
      step: Forward,
      change: Move,
      expected: {bar: 2, from: 3, to: 3},
    },
    {
      title: 'gets longer by one beat',
      mark: {bar: 1, from: 1, to: 1},
      step: Forward,
      change: Resize,
      expected: {bar: 1, from: 1, to: 2},
    },
    {
      title: 'gets shorter by one beat',
      mark: {bar: 1, from: 1, to: 3},
      step: Back,
      change: Resize,
      expected: {bar: 1, from: 1, to: 2},
    },
    {
      title: 'gets no longer than to the end of its bar',
      mark: {bar: 1, from: 2, to: 3},
      step: Forward,
      change: Resize,
      expected: {bar: 1, from: 2, to: 3},
    },
    {
      title: 'gets no longer than to the start of its bar',
      mark: {bar: 1, from: 2, to: 0},
      step: Back,
      change: Resize,
      expected: {bar: 1, from: 2, to: 0},
    },
  ])('$title', ({mark, step, change, expected}) => {
    expect(
      stepMarkedBeats(mark, {step, change}, threeBarsOfFourBeats),
    ).toStrictEqual(expected);
  });
});
