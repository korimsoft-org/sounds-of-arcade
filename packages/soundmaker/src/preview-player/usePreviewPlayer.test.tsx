import {describe, expect, it} from '@jest/globals';
import {type RenderHookResult, act, renderHook} from '@testing-library/react';
import {extractAProperty} from 'korimsoft-tyfun';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {type AppStore, createAppStore} from '../store/store.ts';
import {
  type AudioOutputFactory,
  AudioOutputContext,
} from './audio-output/AudioOutputContext.ts';
import {FakeOutput} from '../fixtures/fake-audio-output.ts';
import type {AudioOutput} from './preview-player.ts';
import {selectPlayback, selectPreviewSound} from './selectors.ts';
import {
  type PreviewPlayerActions,
  usePreviewPlayer,
} from './usePreviewPlayer.ts';

type PreviewHook = RenderHookResult<PreviewPlayerActions, unknown>;

type GivenHook = {
  hook: PreviewHook;
  store: AppStore;
  output: FakeOutput;
  outputsCreated: () => number;
};

function renderPreview(): GivenHook {
  const store: AppStore = createAppStore();
  const output: FakeOutput = new FakeOutput();
  let createdOutputCount: number = 0;
  const createOutput: AudioOutputFactory = (): AudioOutput => {
    createdOutputCount += 1;
    return output;
  };

  const hook: PreviewHook = renderHook(usePreviewPlayer, {
    wrapper: ({children}: {children: ReactNode}) => (
      <Provider store={store}>
        <AudioOutputContext value={createOutput}>{children}</AudioOutputContext>
      </Provider>
    ),
  });

  return {
    hook,
    store,
    output,
    outputsCreated: (): number => createdOutputCount,
  };
}

describe('usePreviewPlayer', () => {
  it('plays the sound of the boxes as it is when Play is pressed', () => {
    const {hook, store, output}: GivenHook = renderPreview();

    act(() => hook.result.current.play());

    expect([
      selectPlayback(store.getState()).isPlaying,
      output.rounds.map(extractAProperty('sound')),
    ]).toStrictEqual([true, [selectPreviewSound(store.getState())]]);
  });

  it('is stopped again when the sound ends', () => {
    const {hook, store, output}: GivenHook = renderPreview();
    act(() => hook.result.current.play());

    act(() => output.rounds[0]?.end());

    expect(selectPlayback(store.getState()).isPlaying).toBe(false);
  });

  it('silences the sound on stop', () => {
    const {hook, store, output}: GivenHook = renderPreview();
    act(() => hook.result.current.play());

    act(() => hook.result.current.stop());

    expect([
      selectPlayback(store.getState()).isPlaying,
      output.rounds[0]?.isStopped,
    ]).toStrictEqual([false, true]);
  });

  it('switches the loop, and tells the playing sound: switched on in the last 0.1 s of a round, the next round is queued at once', () => {
    const {hook, store, output}: GivenHook = renderPreview();
    act(() => hook.result.current.play());
    const roundSeconds: number =
      (output.rounds[0]?.sound.samples.length ?? 0) /
      (output.rounds[0]?.sound.sampleRate ?? 1);

    output.seconds = roundSeconds - 0.05;
    act(() => hook.result.current.switchLoop(true));

    expect([
      selectPlayback(store.getState()).isLooping,
      output.rounds.length,
    ]).toStrictEqual([true, 2]);
  });

  it('drops the queued next round when the loop is switched off in the last 0.1 s of a round', () => {
    const {hook, output}: GivenHook = renderPreview();
    act(() => hook.result.current.play());
    const roundSeconds: number =
      (output.rounds[0]?.sound.samples.length ?? 0) /
      (output.rounds[0]?.sound.sampleRate ?? 1);
    output.seconds = roundSeconds - 0.05;
    act(() => hook.result.current.switchLoop(true));

    act(() => hook.result.current.switchLoop(false));

    expect(output.rounds.map(extractAProperty('isStopped'))).toStrictEqual([
      false,
      true,
    ]);
  });

  it('sets the loop pause, and the next round of a loop starts after it: 0.5 s after the end', () => {
    const {hook, store, output}: GivenHook = renderPreview();
    act(() => hook.result.current.setLoopPause(0.5));
    act(() => hook.result.current.switchLoop(true));
    act(() => hook.result.current.play());
    const roundSeconds: number =
      (output.rounds[0]?.sound.samples.length ?? 0) /
      (output.rounds[0]?.sound.sampleRate ?? 1);

    output.seconds = roundSeconds;
    act(() => output.rounds[0]?.end());

    expect([
      selectPlayback(store.getState()).loopPause,
      output.rounds[1]?.startTime,
    ]).toStrictEqual([0.5, roundSeconds + 0.5]);
  });

  it('opens the audio output at the first Play only', () => {
    const {hook, outputsCreated}: GivenHook = renderPreview();
    const beforePlay: number = outputsCreated();

    act(() => hook.result.current.play());
    act(() => hook.result.current.stop());
    act(() => hook.result.current.play());

    expect([beforePlay, outputsCreated()]).toStrictEqual([0, 1]);
  });

  it('silences the sound when it is unmounted', () => {
    const {hook, output}: GivenHook = renderPreview();
    act(() => hook.result.current.play());

    hook.unmount();

    expect(output.rounds[0]?.isStopped).toBe(true);
  });
});
