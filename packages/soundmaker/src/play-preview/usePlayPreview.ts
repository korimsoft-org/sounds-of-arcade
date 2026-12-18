import {type RefObject, useContext, useEffect, useMemo, useRef} from 'react';
import {useAppSelector, useAppStore} from '../store/hooks.ts';
import type {AppStore} from '../store/store.ts';
import {
  type AudioOutputFactory,
  AudioOutputContext,
} from './audio-output/AudioOutputContext.ts';
import {
  type Playback,
  loopPauseSet,
  loopSwitched,
  playbackEnded,
  playbackStarted,
} from './playbackSlice.ts';
import {
  type PreviewPlayer,
  type PreviewSound,
  createPreviewPlayer,
} from './preview-player.ts';
import {selectPlayback, selectPreviewSound} from './selectors.ts';

export type PlayPreviewActions = {
  play: () => void;
  stop: () => void;
  switchLoop: (isLooping: boolean) => void;
  setLoopPause: (seconds: number) => void;
};

export type PlayPreviewState = Playback & {
  actions: PlayPreviewActions;
};

export function usePlayPreview(): PlayPreviewState {
  const playback: Playback = useAppSelector(selectPlayback);
  const store: AppStore = useAppStore();
  const createOutput: AudioOutputFactory = useContext(AudioOutputContext);
  const playerRef: RefObject<PreviewPlayer | undefined> = useRef<
    PreviewPlayer | undefined
  >(undefined);

  useEffect(() => () => playerRef.current?.stop(), []);

  const actions: PlayPreviewActions = useMemo((): PlayPreviewActions => {
    function player(): PreviewPlayer {
      playerRef.current ??= createPreviewPlayer(createOutput(), {
        soundNow: (): PreviewSound => selectPreviewSound(store.getState()),
        isLooping: (): boolean => selectPlayback(store.getState()).isLooping,
        loopPauseSeconds: (): number =>
          selectPlayback(store.getState()).loopPause,
        onEnd: (): void => {
          store.dispatch(playbackEnded());
        },
      });
      return playerRef.current;
    }

    return {
      play: (): void => {
        store.dispatch(playbackStarted());
        player().play();
      },
      stop: (): void => {
        player().stop();
        store.dispatch(playbackEnded());
      },
      switchLoop: (isLooping: boolean): void => {
        store.dispatch(loopSwitched(isLooping));
        playerRef.current?.loopSwitched();
      },
      setLoopPause: (seconds: number): void => {
        store.dispatch(loopPauseSet(seconds));
      },
    };
  }, [store, createOutput]);

  return {...playback, actions};
}
