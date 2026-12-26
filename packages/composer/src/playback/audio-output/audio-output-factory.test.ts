import {describe, expect, it} from '@jest/globals';
import {audioOutputFactory} from './audio-output-factory.ts';
import type {AudioOutput, AudioOutputFactory} from './audio-output.ts';
import {FakeWebAudio} from '../../fixtures/fake-web-audio.ts';

describe('audioOutputFactory', () => {
  it('opens one audio context, at the first try, and uses it again after the sounds failed to load', async () => {
    const contexts: FakeWebAudio[] = [];
    let loadCount: number = 0;
    const createOutput: AudioOutputFactory = audioOutputFactory(
      () => {
        const context: FakeWebAudio = new FakeWebAudio();
        contexts.push(context);
        return context;
      },
      new Map([[36, 'kick.wav']]),
      async () => {
        loadCount += 1;
        if (loadCount === 1) {
          throw new Error('offline');
        }
        return new ArrayBuffer(10);
      },
    );
    const contextCountBeforeFirstTry: number = contexts.length;

    await expect(createOutput()).rejects.toThrow('offline');
    const output: AudioOutput = await createOutput();
    output.play({key: 36, gain: 1, startTime: 2}, () => {});

    expect([
      contextCountBeforeFirstTry,
      contexts.length,
      contexts[0]?.sources.length,
    ]).toStrictEqual([0, 1, 1]);
  });
});
