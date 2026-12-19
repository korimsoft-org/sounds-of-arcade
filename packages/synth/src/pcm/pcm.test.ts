import {describe, expect, it} from '@jest/globals';
import {fromPcm16, normalizeToPeak, toPcm16} from './pcm.ts';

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

  it('normalizes a 10 s sound at 44 100 Hz (441 000 samples) with its loudest sample last', () => {
    const samples: number[] = new Array<number>(441_000).fill(0.1);
    samples[samples.length - 1] = -0.4;

    const normalized: Int16Array = normalizeToPeak(samples, 1000);

    expect(normalized[0]).toBe(250);
    expect(normalized[normalized.length - 1]).toBe(-1000);
  });
});

describe('fromPcm16', () => {
  it('turns full scale 32767 back into 1 and 3277 into 0.1000091 (3277 / 32767)', () => {
    const samples: Float32Array = fromPcm16(
      Int16Array.from([32767, -32767, 3277, 0]),
    );

    expect(Array.from(samples)).toStrictEqual([
      1,
      -1,
      Math.fround(3277 / 32767),
      0,
    ]);
  });

  it('turns a sample too quiet for 16 bits into silence: 0.00001 is 0 after toPcm16', () => {
    expect(Array.from(fromPcm16(toPcm16([0.00001], Math.round)))).toStrictEqual(
      [0],
    );
  });
});
