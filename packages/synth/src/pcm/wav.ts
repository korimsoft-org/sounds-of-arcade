const HEADER_SIZE = 44;
const FMT_CHUNK_SIZE = 16;
const BYTES_PER_SAMPLE = 2;
const PCM_FORMAT = 1;
const MONO = 1;
const LITTLE_ENDIAN = true;

export function toWav(
  pcm: Int16Array,
  sampleRate: number,
): Uint8Array<ArrayBuffer> {
  const dataSize: number = pcm.length * BYTES_PER_SAMPLE;
  const wav: Uint8Array<ArrayBuffer> = new Uint8Array(HEADER_SIZE + dataSize);
  const view: DataView = new DataView(wav.buffer);
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, HEADER_SIZE - 8 + dataSize, LITTLE_ENDIAN);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, FMT_CHUNK_SIZE, LITTLE_ENDIAN);
  view.setUint16(20, PCM_FORMAT, LITTLE_ENDIAN);
  view.setUint16(22, MONO, LITTLE_ENDIAN);
  view.setUint32(24, sampleRate, LITTLE_ENDIAN);
  view.setUint32(28, sampleRate * MONO * BYTES_PER_SAMPLE, LITTLE_ENDIAN);
  view.setUint16(32, MONO * BYTES_PER_SAMPLE, LITTLE_ENDIAN);
  view.setUint16(34, BYTES_PER_SAMPLE * 8, LITTLE_ENDIAN);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, LITTLE_ENDIAN);
  pcm.forEach((sample, i) =>
    view.setInt16(HEADER_SIZE + i * BYTES_PER_SAMPLE, sample, LITTLE_ENDIAN),
  );
  return wav;
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}
