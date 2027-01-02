import {
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {keysCutOffBy} from '../drums/drums.ts';
import {selectSecondsPerColumn} from '../song/selectors.ts';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch} from '../store/store.ts';
import type {HitSound, HitsInColumn, SongColumn} from '../track/track.ts';
import type {
  AudioOutput,
  AudioOutputFactory,
} from './audio-output/audio-output.ts';
import {drumHitsInTimeOrder} from './drum-hits.ts';
import {type DrumMachine, createDrumMachine} from './drum-machine.ts';
import {
  type PlayingPart,
  barClicked,
  patternStarted,
  playbackEnded,
  playbackStarted,
  soundsFailed,
  soundsLoaded,
} from './playbackSlice.ts';
import type {Player} from './player.ts';
import {
  selectPlayedHits,
  selectPlayedRoute,
  selectPlayingPart,
  selectSongJumpCount,
  selectStartColumn,
} from './selectors.ts';
import {type SongRoute, columnAfter} from './song-column.ts';
import {type SongPlayer, createSongPlayer} from './song-player.ts';

type PlayedMusic = {
  startColumn: SongColumn | null;
  route: SongRoute | null;
  secondsPerColumn: number;
  hitsInColumn: HitsInColumn;
};

type Instruments = {
  output: AudioOutput;
  drumMachine: DrumMachine;
  songPlayer: SongPlayer;
};

type CancelStart = () => void;

type AudioPlayer = {
  player: Player;
  startPlaying: () => CancelStart;
};

function createAudioPlayer(
  createOutput: AudioOutputFactory,
  musicRef: RefObject<PlayedMusic>,
  dispatch: AppDispatch,
): AudioPlayer {
  let instruments: Instruments | undefined;
  let loadingInstruments: Promise<Instruments> | undefined;

  function setUp(output: AudioOutput): Instruments {
    const drumMachine: DrumMachine = createDrumMachine(output, keysCutOffBy);
    const songPlayer: SongPlayer = createSongPlayer(
      () => output.currentTime(),
      {
        columnAfter: (column: SongColumn): SongColumn | null => {
          const {route}: PlayedMusic = musicRef.current;
          return route === null ? null : columnAfter(column, route);
        },
        secondsPerColumn: () => musicRef.current.secondsPerColumn,
        playColumn: (column: SongColumn, startTime: number): void => {
          const {hitsInColumn, secondsPerColumn}: PlayedMusic =
            musicRef.current;
          drumHitsInTimeOrder(hitsInColumn(column), {
            startTime,
            secondsPerColumn,
          }).forEach(drumMachine.hit);
        },
        onEnd: (): void => {
          dispatch(playbackEnded());
        },
      },
    );
    return {output, drumMachine, songPlayer};
  }

  // Loaded at the first sound: browsers keep audio set up before a click silent.
  function withInstruments(
    onLoaded: (loadedInstruments: Instruments) => void,
  ): void {
    if (instruments !== undefined) {
      onLoaded(instruments);
      return;
    }

    loadingInstruments ??= createOutput().then(
      (output: AudioOutput): Instruments => {
        instruments = setUp(output);
        dispatch(soundsLoaded());
        return instruments;
      },
    );
    loadingInstruments.then(onLoaded, () => {
      loadingInstruments = undefined;
      dispatch(soundsFailed());
    });
  }

  // Called in the click itself: the effect that starts the music can run too late for the browser to allow audio.
  function loadInstruments(): void {
    withInstruments(() => {});
  }

  function startPlaying(): CancelStart {
    let isCancelled: boolean = false;
    withInstruments(({drumMachine, songPlayer}: Instruments) => {
      const {startColumn}: PlayedMusic = musicRef.current;
      if (!isCancelled && startColumn !== null) {
        drumMachine.silence();
        songPlayer.start(startColumn);
      }
    });
    return () => {
      isCancelled = true;
    };
  }

  function playDrum(key: number, velocity: number): void {
    withInstruments(({output, drumMachine}: Instruments) =>
      drumMachine.hit({key, velocity, time: output.currentTime()}),
    );
  }

  const player: Player = {
    playDrum,
    // While the song or a pattern plays, a sound outside its beat would only disturb it.
    soundPlacedHit({key, velocity}: HitSound): void {
      if (musicRef.current.startColumn === null) {
        playDrum(key, velocity);
      }
    },
    play(): void {
      dispatch(playbackStarted());
      loadInstruments();
    },
    playPattern(patternId: string): void {
      dispatch(patternStarted(patternId));
      loadInstruments();
    },
    // Silenced here, not in an effect on the playing part: a song that ends by itself lets its last hits ring out.
    stop(): void {
      dispatch(playbackEnded());
      instruments?.songPlayer.stop();
      instruments?.drumMachine.silence();
    },
    startFromBar(bar: number): void {
      dispatch(barClicked(bar));
    },
    placeNow: (): SongColumn | null =>
      instruments?.songPlayer.placeNow() ?? null,
  };

  return {player, startPlaying};
}

export function useAudioPlayer(createOutput: AudioOutputFactory): Player {
  const dispatch: AppDispatch = useAppDispatch();
  const playingPart: PlayingPart | null = useAppSelector(selectPlayingPart);
  const songJumpCount: number | null = useAppSelector(selectSongJumpCount);
  const music: PlayedMusic = {
    startColumn: useAppSelector(selectStartColumn),
    route: useAppSelector(selectPlayedRoute),
    secondsPerColumn: useAppSelector(selectSecondsPerColumn),
    hitsInColumn: useAppSelector(selectPlayedHits),
  };
  const musicRef: RefObject<PlayedMusic> = useRef<PlayedMusic>(music);
  const [{player, startPlaying}] = useState<AudioPlayer>(() =>
    createAudioPlayer(createOutput, musicRef, dispatch),
  );

  // A layout effect, so the music is up to date before the effect below starts it.
  useLayoutEffect(() => {
    musicRef.current = music;
  });

  useEffect(
    () => (playingPart === null ? undefined : startPlaying()),
    [playingPart, songJumpCount, startPlaying],
  );

  return player;
}
