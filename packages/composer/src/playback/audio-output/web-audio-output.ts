import type {AudioOutput, Note, PlayingNote} from './audio-output.ts';

export type VolumeNode = {
  gain: {
    value: number;
    setValueAtTime(value: number, time: number): unknown;
    linearRampToValueAtTime(value: number, time: number): unknown;
  };
  connect(destination: unknown): unknown;
};

export type SourceNode<Buffer> = {
  buffer: Buffer | null;
  onended: ((event: Event) => void) | null;
  connect(destination: unknown): unknown;
  start(when: number): void;
  stop(when: number): void;
};

// The part of an AudioContext the output uses, so a test can stand in for it.
export type WebAudio<Buffer> = {
  readonly currentTime: number;
  readonly destination: unknown;
  createBufferSource(): SourceNode<Buffer>;
  createGain(): VolumeNode;
  decodeAudioData(file: ArrayBuffer): Promise<Buffer>;
};

export type FileLoader = (url: string) => Promise<ArrayBuffer>;

// Several drums at once add up beyond full scale, which the speakers would cut off with a crackle.
const masterGain: number = 0.5;

// A sound cut off within one sample clicks.
const fadeOutSeconds: number = 0.01;

export async function loadFile(url: string): Promise<ArrayBuffer> {
  const response: Response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Loading ${url} failed with status ${response.status}`);
  }
  return response.arrayBuffer();
}

export async function webAudioOutput<Buffer>(
  context: WebAudio<Buffer>,
  soundUrls: ReadonlyMap<number, string>,
  load: FileLoader,
): Promise<AudioOutput> {
  const buffers: Map<number, Buffer> = new Map(
    await Promise.all(
      [...soundUrls].map(
        async ([key, url]: [number, string]): Promise<[number, Buffer]> => [
          key,
          await context.decodeAudioData(await load(url)),
        ],
      ),
    ),
  );
  const master: VolumeNode = context.createGain();
  master.gain.value = masterGain;
  master.connect(context.destination);

  return {
    currentTime: (): number => context.currentTime,
    play(note: Note, onEnded: () => void): PlayingNote {
      const buffer: Buffer | undefined = buffers.get(note.key);
      if (buffer === undefined) {
        throw new Error(`There is no sound for key ${note.key}`);
      }

      const volume: VolumeNode = context.createGain();
      volume.gain.value = note.gain;
      volume.connect(master);

      const source: SourceNode<Buffer> = context.createBufferSource();
      source.buffer = buffer;
      source.connect(volume);
      source.onended = onEnded;
      source.start(note.startTime);

      return {
        stopAt(time: number): void {
          volume.gain.setValueAtTime(note.gain, time);
          volume.gain.linearRampToValueAtTime(0, time + fadeOutSeconds);
          source.stop(time + fadeOutSeconds);
        },
      };
    },
  };
}
