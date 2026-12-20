import {describe, expect, it} from '@jest/globals';
import type {EnvelopeSettings} from './settings.ts';
import {envelopeSummary} from './summary.ts';

const evenPluck: EnvelopeSettings = {
  attack: {seconds: 0.01, bend: 0},
  decay: {seconds: 0.1, bend: 0},
  sustain: 0.6,
  release: {seconds: 0.3, bend: 0},
  gate: 0.5,
};

describe('envelopeSummary', () => {
  it('reads the stages, the sustain and the gate, each on its own line', () => {
    expect(envelopeSummary(evenPluck)).toStrictEqual([
      'A: 0.01 s',
      'D: 0.1 s',
      'S: 0.6',
      'R: 0.3 s',
      'Gate: 0.5 s',
    ]);
  });

  it('adds the bend of each stage whose bend is not 0', () => {
    expect(
      envelopeSummary({
        ...evenPluck,
        attack: {seconds: 0.01, bend: -0.5},
        decay: {seconds: 0.1, bend: 1},
        release: {seconds: 0.3, bend: 1},
      }),
    ).toStrictEqual([
      'A: 0.01 s (bend -0.5)',
      'D: 0.1 s (bend 1)',
      'S: 0.6',
      'R: 0.3 s (bend 1)',
      'Gate: 0.5 s',
    ]);
  });

  it('cuts every value to three decimals', () => {
    expect(
      envelopeSummary({
        ...evenPluck,
        attack: {seconds: 0.123456, bend: 0},
        gate: 1.23456,
      }),
    ).toStrictEqual([
      'A: 0.123 s',
      'D: 0.1 s',
      'S: 0.6',
      'R: 0.3 s',
      'Gate: 1.235 s',
    ]);
  });
});
