import {
  type RefObject,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch} from '../store/store.ts';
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

export type PreviewPlayerActions = {
  play: () => void;
  stop: () => void;
  switchLoop: (isLooping: boolean) => void;
  setLoopPause: (seconds: number) => void;
};

type PlayedPreview = {
  sound: PreviewSound;
  playback: Playback;
};

export function usePreviewPlayer(): PreviewPlayerActions {
  const dispatch: AppDispatch = useAppDispatch();
  const preview: PlayedPreview = {
    sound: useAppSelector(selectPreviewSound),
    playback: useAppSelector(selectPlayback),
  };
  const {isLooping}: Playback = preview.playback;
  const previewRef: RefObject<PlayedPreview> = useRef<PlayedPreview>(preview);
  const createOutput: AudioOutputFactory = useContext(AudioOutputContext);
  const playerRef: RefObject<PreviewPlayer | undefined> = useRef<
    PreviewPlayer | undefined
  >(undefined);

  // A layout effect, so the player finds the new loop setting when the effect below tells it of the switch.
  useLayoutEffect(() => {
    previewRef.current = preview;
  });

  useEffect(() => {
    playerRef.current?.loopSwitched();
  }, [isLooping]);

  useEffect(() => () => playerRef.current?.stop(), []);

  return useMemo((): PreviewPlayerActions => {
    function player(): PreviewPlayer {
      playerRef.current ??= createPreviewPlayer(createOutput(), {
        soundNow: (): PreviewSound => previewRef.current.sound,
        isLooping: (): boolean => previewRef.current.playback.isLooping,
        loopPauseSeconds: (): number => previewRef.current.playback.loopPause,
        onEnd: (): void => {
          dispatch(playbackEnded());
        },
      });
      return playerRef.current;
    }

    return {
      play: (): void => {
        dispatch(playbackStarted());
        player().play();
      },
      stop: (): void => {
        player().stop();
        dispatch(playbackEnded());
      },
      switchLoop: (shouldLoop: boolean): void => {
        dispatch(loopSwitched(shouldLoop));
      },
      setLoopPause: (seconds: number): void => {
        dispatch(loopPauseSet(seconds));
      },
    };
  }, [dispatch, createOutput]);
}
