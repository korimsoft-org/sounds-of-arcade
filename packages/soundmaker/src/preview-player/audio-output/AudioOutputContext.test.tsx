import {afterEach, beforeEach, describe, expect, it} from '@jest/globals';
import {type RenderHookResult, renderHook} from '@testing-library/react';
import {useContext} from 'react';
import type {AudioOutput} from '../preview-player.ts';
import {
  type AudioOutputFactory,
  AudioOutputContext,
} from './AudioOutputContext.ts';

let createdContexts: number = 0;

// jsdom has no Web Audio.
class StandInAudioContext {
  currentTime: number = 2.5;

  constructor() {
    createdContexts += 1;
  }
}

const browserAudioContext: typeof AudioContext | undefined =
  globalThis.AudioContext;

describe('AudioOutputContext', () => {
  beforeEach(() => {
    createdContexts = 0;
    globalThis.AudioContext =
      StandInAudioContext as unknown as typeof AudioContext;
  });

  afterEach(() => {
    globalThis.AudioContext = browserAudioContext as typeof AudioContext;
  });

  it('gives by default a factory that makes an AudioContext only when it is called, and a Web Audio output on it', () => {
    const {result}: RenderHookResult<AudioOutputFactory, unknown> = renderHook(
      () => useContext(AudioOutputContext),
    );
    const contextsBeforeCall: number = createdContexts;

    const output: AudioOutput = result.current();

    expect([
      contextsBeforeCall,
      createdContexts,
      output.currentTime(),
    ]).toStrictEqual([0, 1, 2.5]);
  });
});
