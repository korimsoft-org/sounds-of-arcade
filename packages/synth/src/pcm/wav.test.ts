import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {toWav} from './wav.ts';

const LITTLE_ENDIAN = true;

function ascii(wav: Uint8Array, from: number, to: number): string {
  return String.fromCharCode(...wav.subarray(from, to));
}

describe('toWav', () => {
  const wav: Uint8Array = toWav(Int16Array.from([0, 32767, -32768]), 22050);
  const view: DataView = new DataView(wav.buffer);

  it('writes a RIFF WAVE header of mono 16-bit PCM at the 22050 Hz it is given', () => {
    assert.equal(ascii(wav, 0, 4), 'RIFF');
    assert.equal(ascii(wav, 8, 16), 'WAVEfmt ');
    assert.equal(view.getUint16(20, LITTLE_ENDIAN), 1);
    assert.equal(view.getUint16(22, LITTLE_ENDIAN), 1);
    assert.equal(view.getUint32(24, LITTLE_ENDIAN), 22050);
    assert.equal(view.getUint16(34, LITTLE_ENDIAN), 16);
  });

  it('gives 44100 bytes per second for 22050 samples of 2 bytes', () => {
    assert.equal(view.getUint32(28, LITTLE_ENDIAN), 44100);
  });

  it('gives the sizes of the file and of its 3 samples of 2 bytes', () => {
    assert.equal(view.getUint32(4, LITTLE_ENDIAN), wav.length - 8);
    assert.equal(ascii(wav, 36, 40), 'data');
    assert.equal(view.getUint32(40, LITTLE_ENDIAN), 6);
  });

  it('writes the samples after the 44-byte header, little-endian', () => {
    assert.deepEqual(
      [
        view.getInt16(44, LITTLE_ENDIAN),
        view.getInt16(46, LITTLE_ENDIAN),
        view.getInt16(48, LITTLE_ENDIAN),
      ],
      [0, 32767, -32768],
    );
  });
});
