import {describe, expect, it} from '@jest/globals';
import type {AudioOutput} from './audio-output.ts';
import {
  type FakeSource,
  type FakeVolume,
  FakeWebAudio,
} from '../../fixtures/fake-web-audio.ts';
import {webAudioOutput} from './web-audio-output.ts';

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
    const context: FakeWebAudio = new FakeWebAudio();
    context.currentTime = 1.5;
    const output: AudioOutput = await outputOn(context);

    expect(output.currentTime()).toBe(1.5);
  });

  it('plays the sound of the key at the given time and gain, through the master volume to the speakers', async () => {
    const context: FakeWebAudio = new FakeWebAudio();
    context.destination = 'speakers';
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
