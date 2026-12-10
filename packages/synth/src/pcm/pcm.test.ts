import {describe, expect, it} from '@jest/globals';
import {normalizeToPeak, toPcm16} from './pcm.ts';

describe('toPcm16', () => {
  it('scales 0.1 to 3276.7 of full scale and rounds it with the rounding it is given', () => {
    const samples: number[] = [0.1, -0.1];
    expect(Array.from(toPcm16(samples, Math.round))).toStrictEqual([
      3277, -3277,
    ]);
    expect(Array.from(toPcm16(samples, Math.trunc))).toStrictEqual([
      3276, -3276,
    ]);
  });

  it('clips samples louder than full scale to full scale', () => {
    expect(Array.from(toPcm16([3, -3], Math.round))).toStrictEqual(
      Array.from(toPcm16([1, -1], Math.round)),
    );
  });
});

describe('normalizeToPeak', () => {
  it('scales the loudest sample to the peak and the others alike', () => {
    expect(Array.from(normalizeToPeak([0.1, -0.4, 0.2], 1000))).toStrictEqual([
      250, -1000, 500,
    ]);
  });
});
