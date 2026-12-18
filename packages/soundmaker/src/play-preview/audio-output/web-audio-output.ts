import type {
  AudioOutput,
  PlayingSound,
  PreviewSound,
} from '../preview-player.ts';

export type ChannelBuffer = {
  copyToChannel: (
    source: Float32Array<ArrayBuffer>,
    channelNumber: number,
  ) => void;
};

export type SourceNode = {
  buffer: ChannelBuffer | null;
  onended: ((event: Event) => void) | null;
  connect(destination: unknown): unknown;
  start(when: number): void;
  stop(): void;
};

// The part of an AudioContext the output uses, so a test can stand in for it.
export type WebAudio = {
  readonly currentTime: number;
  readonly destination: unknown;
  createBuffer(
    numberOfChannels: number,
    length: number,
    sampleRate: number,
  ): ChannelBuffer;
  createBufferSource(): SourceNode;
};

const mono = 1;

export function webAudioOutput(context: WebAudio): AudioOutput {
  return {
    currentTime: (): number => context.currentTime,
    play(
      sound: PreviewSound,
      startTime: number,
      onEnded: () => void,
    ): PlayingSound {
      const buffer: ChannelBuffer = context.createBuffer(
        mono,
        sound.samples.length,
        sound.sampleRate,
      );
      buffer.copyToChannel(sound.samples, 0);

      const node: SourceNode = context.createBufferSource();
      node.buffer = buffer;
      node.connect(context.destination);
      node.onended = onEnded;
      node.start(startTime);

      return {stop: (): void => node.stop()};
    },
  };
}
