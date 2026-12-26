import {describe, expect, it} from '@jest/globals';
import type {AudioOutput} from './audio-output.ts';
import {
  type SourceNode,
  type VolumeNode,
  type WebAudio,
  webAudioOutput,
} from './web-audio-output.ts';

type FakeVolume = VolumeNode & {
  connectedTo: unknown;
  changes: [string, number, number][];
};

type FakeSource = SourceNode<string> & {
  connectedTo: unknown;
  startedAt: number | null;
  stoppedAt: number | null;
};

// Web Audio cannot run in jsdom. A decoded sound is stood in for by a text naming its file.
class FakeWebAudio implements WebAudio<string> {
  currentTime: number = 1.5;
  destination: unknown = 'speakers';
  volumes: FakeVolume[] = [];
  sources: FakeSource[] = [];

  createGain(): FakeVolume {
    const changes: [string, number, number][] = [];
    const volume: FakeVolume = {
      connectedTo: null,
      changes,
      gain: {
        value: 1,
        setValueAtTime: (value: number, time: number) =>
          changes.push(['set', value, time]),
        linearRampToValueAtTime: (value: number, time: number) =>
          changes.push(['ramp', value, time]),
      },
      connect: (destination: unknown): void => {
        volume.connectedTo = destination;
      },
    };
    this.volumes.push(volume);
    return volume;
  }

  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null,
      onended: null,
      connectedTo: null,
      startedAt: null,
      stoppedAt: null,
      connect: (destination: unknown): void => {
        source.connectedTo = destination;
      },
      start: (when: number): void => {
        source.startedAt = when;
      },
      stop: (when: number): void => {
        source.stoppedAt = when;
      },
    };
    this.sources.push(source);
    return source;
  }

  async decodeAudioData(file: ArrayBuffer): Promise<string> {
    return `sound of ${file.byteLength} bytes`;
  }
}

const fileSizes: Record<string, number> = {'kick.wav': 10, 'snare.wav': 20};

async function loadFakeFile(url: string): Promise<ArrayBuffer> {
  return new ArrayBuffer(fileSizes[url] ?? 0);
}

function outputOn(context: FakeWebAudio): Promise<AudioOutput> {
  return webAudioOutput(
    context,
    new Map([
      [36, 'kick.wav'],
      [38, 'snare.wav'],
    ]),
    loadFakeFile,
  );
}

describe('webAudioOutput', () => {
  it('reads the time from the audio context', async () => {
    const output: AudioOutput = await outputOn(new FakeWebAudio());

    expect(output.currentTime()).toBe(1.5);
  });

  it('plays the sound of the key at the given time and gain, through the master volume to the speakers', async () => {
    const context: FakeWebAudio = new FakeWebAudio();
    const output: AudioOutput = await outputOn(context);

    output.play({key: 38, gain: 0.25, startTime: 2}, () => {});

    const [master, volume]: FakeVolume[] = context.volumes;
    const source: FakeSource | undefined = context.sources[0];
    expect([
      source?.buffer,
      source?.startedAt,
      source?.connectedTo === volume,
      volume?.gain.value,
      volume?.connectedTo === master,
      master?.connectedTo,
    ]).toStrictEqual(['sound of 20 bytes', 2, true, 0.25, true, 'speakers']);
  });

  it('reports the end of the sound', async () => {
    const context: FakeWebAudio = new FakeWebAudio();
    const output: AudioOutput = await outputOn(context);
    let endCount: number = 0;

    output.play({key: 36, gain: 1, startTime: 2}, () => {
      endCount += 1;
    });
    context.sources[0]?.onended?.(new Event('ended'));

    expect(endCount).toBe(1);
  });

  it('fades a sound out from its gain before it stops', async () => {
    const context: FakeWebAudio = new FakeWebAudio();
    const output: AudioOutput = await outputOn(context);

    output.play({key: 36, gain: 0.25, startTime: 2}, () => {}).stopAt(3);

    const stopTime: number | null | undefined = context.sources[0]?.stoppedAt;
    expect([stopTime, context.volumes[1]?.changes]).toStrictEqual([
      3.01,
      [
        ['set', 0.25, 3],
        ['ramp', 0, 3.01],
      ],
    ]);
  });

  it('refuses a key without a sound', async () => {
    const output: AudioOutput = await outputOn(new FakeWebAudio());

    expect(() =>
      output.play({key: 99, gain: 1, startTime: 2}, () => {}),
    ).toThrow('There is no sound for key 99');
  });
});
