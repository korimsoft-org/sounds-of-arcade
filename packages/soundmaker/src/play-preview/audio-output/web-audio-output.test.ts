import {describe, expect, it} from '@jest/globals';
import type {AudioOutput, PlayingSound} from '../preview-player.ts';
import {
  type ChannelBuffer,
  type SourceNode,
  type WebAudio,
  webAudioOutput,
} from './web-audio-output.ts';

type FakeBuffer = ChannelBuffer & {
  channels: number;
  length: number;
  sampleRate: number;
  copied: Float32Array[];
};

type FakeSourceNode = Omit<SourceNode, 'buffer'> & {
  buffer: FakeBuffer | null;
  connectedTo: unknown[];
  startedAt: number[];
  stopCount: number;
};

const speakers: string = 'speakers';

// Web Audio cannot run in jsdom.
class FakeWebAudio implements WebAudio {
  currentTime: number = 1.5;
  destination: unknown = speakers;
  sources: FakeSourceNode[] = [];

  createBuffer(
    channels: number,
    length: number,
    sampleRate: number,
  ): FakeBuffer {
    const copied: Float32Array[] = [];
    return {
      channels,
      length,
      sampleRate,
      copied,
      copyToChannel: (source: Float32Array<ArrayBuffer>): void => {
        copied.push(source);
      },
    };
  }

  createBufferSource(): FakeSourceNode {
    const source: FakeSourceNode = {
      buffer: null,
      onended: null,
      connectedTo: [],
      startedAt: [],
      stopCount: 0,
      connect: (destination: unknown): void => {
        source.connectedTo.push(destination);
      },
      start: (when: number): void => {
        source.startedAt.push(when);
      },
      stop: (): void => {
        source.stopCount += 1;
      },
    };
    this.sources.push(source);
    return source;
  }
}

const samples: Float32Array<ArrayBuffer> = Float32Array.from([0.5, -0.5, 0.25]);

describe('webAudioOutput', () => {
  it('reads the time from the audio context', () => {
    const context: FakeWebAudio = new FakeWebAudio();

    expect(webAudioOutput(context).currentTime()).toBe(1.5);
  });

  it('plays the samples as a mono buffer at their sample rate, to the speakers, from the given time', () => {
    const context: FakeWebAudio = new FakeWebAudio();

    webAudioOutput(context).play({samples, sampleRate: 11025}, 2, () => {});

    const source: FakeSourceNode | undefined = context.sources[0];
    const buffer: FakeBuffer | null | undefined = source?.buffer;
    expect({
      channels: buffer?.channels,
      length: buffer?.length,
      sampleRate: buffer?.sampleRate,
      copied: buffer?.copied,
      connectedTo: source?.connectedTo,
      startedAt: source?.startedAt,
    }).toStrictEqual({
      channels: 1,
      length: 3,
      sampleRate: 11025,
      copied: [samples],
      connectedTo: [speakers],
      startedAt: [2],
    });
  });

  it('reports the end of the sound', () => {
    const context: FakeWebAudio = new FakeWebAudio();
    let ends: number = 0;

    webAudioOutput(context).play({samples, sampleRate: 11025}, 2, () => {
      ends += 1;
    });
    context.sources[0]?.onended?.(new Event('ended'));

    expect(ends).toBe(1);
  });

  it('stops the source on stop', () => {
    const context: FakeWebAudio = new FakeWebAudio();
    const output: AudioOutput = webAudioOutput(context);

    const playing: PlayingSound = output.play(
      {samples, sampleRate: 11025},
      2,
      () => {},
    );
    playing.stop();

    expect(context.sources[0]?.stopCount).toBe(1);
  });
});
