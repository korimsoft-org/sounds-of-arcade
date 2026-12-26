import type {
  SourceNode,
  VolumeNode,
  WebAudio,
} from '../playback/audio-output/web-audio-output.ts';

export type FakeVolume = VolumeNode & {
  connectedTo: unknown;
  changes: [string, number, number][];
};

export type FakeSource = SourceNode<string> & {
  connectedTo: unknown;
  startedAt: number | null;
  stoppedAt: number | null;
};

// Web Audio cannot run in jsdom. A decoded sound is stood in for by a text naming its file.
export class FakeWebAudio implements WebAudio<string> {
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
