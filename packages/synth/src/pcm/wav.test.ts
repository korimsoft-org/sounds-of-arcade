import {describe, expect, it} from '@jest/globals';
import {toWav} from './wav.ts';

const LITTLE_ENDIAN = true;

function ascii(wav: Uint8Array, from: number, to: number): string {
  return String.fromCharCode(...wav.subarray(from, to));
}

describe('toWav', () => {
  const wav: Uint8Array = toWav(Int16Array.from([0, 32767, -32768]), 22050);
  const view: DataView = new DataView(wav.buffer);

  it('writes a RIFF WAVE header of mono 16-bit PCM at the 22050 Hz it is given', () => {
    expect(ascii(wav, 0, 4)).toBe('RIFF');
    expect(ascii(wav, 8, 16)).toBe('WAVEfmt ');
    expect(view.getUint16(20, LITTLE_ENDIAN)).toBe(1);
    expect(view.getUint16(22, LITTLE_ENDIAN)).toBe(1);
    expect(view.getUint32(24, LITTLE_ENDIAN)).toBe(22050);
    expect(view.getUint16(34, LITTLE_ENDIAN)).toBe(16);
  });

  it('gives 44100 bytes per second for 22050 samples of 2 bytes', () => {
    expect(view.getUint32(28, LITTLE_ENDIAN)).toBe(44100);
  });

  it('gives the sizes of the file and of its 3 samples of 2 bytes', () => {
    expect(view.getUint32(4, LITTLE_ENDIAN)).toBe(wav.length - 8);
    expect(ascii(wav, 36, 40)).toBe('data');
    expect(view.getUint32(40, LITTLE_ENDIAN)).toBe(6);
  });

  it('writes the samples after the 44-byte header, little-endian', () => {
    expect([
      view.getInt16(44, LITTLE_ENDIAN),
      view.getInt16(46, LITTLE_ENDIAN),
      view.getInt16(48, LITTLE_ENDIAN),
    ]).toStrictEqual([0, 32767, -32768]);
  });
});
