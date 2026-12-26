import type {AudioOutput, AudioOutputFactory} from './audio-output.ts';
import {
  type FileLoader,
  type WebAudio,
  webAudioOutput,
} from './web-audio-output.ts';

export function audioOutputFactory<Buffer>(
  createContext: () => WebAudio<Buffer>,
  soundUrls: ReadonlyMap<number, string>,
  load: FileLoader,
): AudioOutputFactory {
  let context: WebAudio<Buffer> | undefined;

  // A retry after the sounds failed to load uses the same context: each one holds on to the audio device.
  return (): Promise<AudioOutput> => {
    context ??= createContext();
    return webAudioOutput(context, soundUrls, load);
  };
}
