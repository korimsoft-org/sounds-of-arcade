import {describe, expect, it} from '@jest/globals';
import {BeatStep, MarkChange, stepMarkedBeats} from './step-marked-beats.ts';

const {Back, Forward} = BeatStep;
const {Move, Resize} = MarkChange;

describe('stepMarkedBeats in a song of 12 beats', () => {
  it.each([
    {
      title: 'moves on by one beat',
      mark: {from: 3, to: 3},
      step: Forward,
      change: Move,
      expected: {from: 4, to: 4},
    },
    {
      title: 'moves from the end of several beats, and marks only one',
      mark: {from: 0, to: 2},
      step: Back,
      change: Move,
      expected: {from: 1, to: 1},
    },
    {
      title: 'stops moving at the start of the song',
      mark: {from: 0, to: 0},
      step: Back,
      change: Move,
      expected: {from: 0, to: 0},
    },
    {
      title: 'stops moving at the end of the song',
      mark: {from: 11, to: 11},
      step: Forward,
      change: Move,
      expected: {from: 11, to: 11},
    },
    {
      title: 'gets longer by one beat',
      mark: {from: 1, to: 6},
      step: Forward,
      change: Resize,
      expected: {from: 1, to: 7},
    },
    {
      title: 'gets shorter by one beat',
      mark: {from: 1, to: 3},
      step: Back,
      change: Resize,
      expected: {from: 1, to: 2},
    },
    {
      title: 'gets no longer than to the end of the song',
      mark: {from: 9, to: 11},
      step: Forward,
      change: Resize,
      expected: {from: 9, to: 11},
    },
    {
      title: 'gets no longer than to the start of the song',
      mark: {from: 2, to: 0},
      step: Back,
      change: Resize,
      expected: {from: 2, to: 0},
    },
  ])('$title', ({mark, step, change, expected}) => {
    expect(stepMarkedBeats(mark, {step, change}, 12)).toStrictEqual(expected);
  });
});
