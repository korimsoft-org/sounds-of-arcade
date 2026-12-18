import {describe, expect, it} from '@jest/globals';
import {type RenderHookResult, act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {type AppStore, createAppStore} from '../store/store.ts';
import {
  type AudioOutputFactory,
  AudioOutputContext,
} from './audio-output/AudioOutputContext.ts';
import {
  FakeOutput,
  type ScheduledRound,
} from './audio-output/fake-audio-output.ts';
import type {AudioOutput} from './preview-player.ts';
import {selectPreviewSound} from './selectors.ts';
import {type PlayPreviewState, usePlayPreview} from './usePlayPreview.ts';

type PreviewHook = RenderHookResult<PlayPreviewState, unknown>;

type GivenHook = {
  hook: PreviewHook;
  store: AppStore;
  output: FakeOutput;
  outputsCreated: () => number;
};

function renderPreview(): GivenHook {
  const store: AppStore = createAppStore();
  const output: FakeOutput = new FakeOutput();
  let created: number = 0;
  const createOutput: AudioOutputFactory = (): AudioOutput => {
    created += 1;
    return output;
  };

  const hook: PreviewHook = renderHook(usePlayPreview, {
    wrapper: ({children}: {children: ReactNode}) => (
      <Provider store={store}>
        <AudioOutputContext value={createOutput}>{children}</AudioOutputContext>
      </Provider>
    ),
  });

  return {hook, store, output, outputsCreated: (): number => created};
}

describe('usePlayPreview', () => {
  it('opens stopped, with the loop off', () => {
    const {hook}: GivenHook = renderPreview();

    expect([
      hook.result.current.isPlaying,
      hook.result.current.isLooping,
    ]).toStrictEqual([false, false]);
  });

  it('plays the sound of the boxes as it is when Play is pressed', () => {
    const {hook, store, output}: GivenHook = renderPreview();

    act(() => hook.result.current.actions.play());

    expect([
      hook.result.current.isPlaying,
      output.rounds.map((round: ScheduledRound) => round.sound),
    ]).toStrictEqual([true, [selectPreviewSound(store.getState())]]);
  });

  it('is stopped again when the sound ends', () => {
    const {hook, output}: GivenHook = renderPreview();
    act(() => hook.result.current.actions.play());

    act(() => output.rounds[0]?.end());

    expect(hook.result.current.isPlaying).toBe(false);
  });

  it('silences the sound on stop', () => {
    const {hook, output}: GivenHook = renderPreview();
    act(() => hook.result.current.actions.play());

    act(() => hook.result.current.actions.stop());

    expect([
      hook.result.current.isPlaying,
      output.rounds[0]?.isStopped,
    ]).toStrictEqual([false, true]);
  });

  it('switches the loop, and tells the playing sound: switched on in the last 0.1 s of a round, the next round is queued at once', () => {
    const {hook, output}: GivenHook = renderPreview();
    act(() => hook.result.current.actions.play());
    const roundSeconds: number =
      (output.rounds[0]?.sound.samples.length ?? 0) /
      (output.rounds[0]?.sound.sampleRate ?? 1);

    output.seconds = roundSeconds - 0.05;
    act(() => hook.result.current.actions.switchLoop(true));

    expect([hook.result.current.isLooping, output.rounds.length]).toStrictEqual(
      [true, 2],
    );
  });

  it('sets the loop pause, and the next round of a loop starts after it: 0.5 s after the end', () => {
    const {hook, output}: GivenHook = renderPreview();
    act(() => hook.result.current.actions.setLoopPause(0.5));
    act(() => hook.result.current.actions.switchLoop(true));
    act(() => hook.result.current.actions.play());
    const roundSeconds: number =
      (output.rounds[0]?.sound.samples.length ?? 0) /
      (output.rounds[0]?.sound.sampleRate ?? 1);

    output.seconds = roundSeconds;
    act(() => output.rounds[0]?.end());

    expect([
      hook.result.current.loopPause,
      output.rounds[1]?.startTime,
    ]).toStrictEqual([0.5, roundSeconds + 0.5]);
  });

  it('opens the audio output at the first Play only', () => {
    const {hook, outputsCreated}: GivenHook = renderPreview();
    const beforePlay: number = outputsCreated();

    act(() => hook.result.current.actions.play());
    act(() => hook.result.current.actions.stop());
    act(() => hook.result.current.actions.play());

    expect([beforePlay, outputsCreated()]).toStrictEqual([0, 1]);
  });

  it('silences the sound when it is unmounted', () => {
    const {hook, output}: GivenHook = renderPreview();
    act(() => hook.result.current.actions.play());

    hook.unmount();

    expect(output.rounds[0]?.isStopped).toBe(true);
  });
});
