import {keysCutOffBy} from '../drums/drums.ts';
import type {PatternHit} from '../patterns/pattern.ts';
import {selectHitsInColumn, selectSecondsPerColumn} from '../song/selectors.ts';
import type {AppStore} from '../store/store.ts';
import type {Hit, SongColumn} from '../track/track.ts';
import type {
  AudioOutput,
  AudioOutputFactory,
} from './audio-output/audio-output.ts';
import {type DrumMachine, createDrumMachine} from './drum-machine.ts';
import {
  barClicked,
  playbackEnded,
  playbackStarted,
  soundsFailed,
  soundsLoaded,
} from './playbackSlice.ts';
import {selectIsPlaying, selectSongRoute, selectStartBar} from './selectors.ts';
import {columnAfter} from './song-column.ts';
import {type SongPlayer, createSongPlayer} from './song-player.ts';

export type Player = {
  play: () => void;
  stop: () => void;
  startFromBar: (bar: number) => void;
  playDrum: (key: number, velocity: number) => void;
  placeNow: () => SongColumn | null;
};

type Instruments = {
  output: AudioOutput;
  drumMachine: DrumMachine;
  songPlayer: SongPlayer;
};

export function createPlayer(
  store: AppStore,
  createOutput: AudioOutputFactory,
): Player {
  let instruments: Instruments | undefined;
  let loadingInstruments: Promise<Instruments> | undefined;

  function setUp(output: AudioOutput): Instruments {
    const drumMachine: DrumMachine = createDrumMachine(output, keysCutOffBy);
    const songPlayer: SongPlayer = createSongPlayer(
      () => output.currentTime(),
      {
        columnAfter: (column: SongColumn) =>
          columnAfter(column, selectSongRoute(store.getState())),
        secondsPerColumn: () => selectSecondsPerColumn(store.getState()),
        playColumn: (column: SongColumn, time: number): void =>
          selectHitsInColumn(store.getState(), column).forEach(
            (hit: Hit | PatternHit) =>
              drumMachine.hit({key: hit.key, velocity: hit.velocity, time}),
          ),
        onEnd: (): void => {
          store.dispatch(playbackEnded());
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
        store.dispatch(soundsLoaded());
        return instruments;
      },
    );
    loadingInstruments.then(onLoaded, () => {
      loadingInstruments = undefined;
      store.dispatch(soundsFailed());
    });
  }

  function startSong(): void {
    withInstruments(({drumMachine, songPlayer}: Instruments) => {
      // Stop can be pressed while the sounds still load.
      if (selectIsPlaying(store.getState())) {
        drumMachine.silence();
        songPlayer.start({bar: selectStartBar(store.getState()), position: 0});
      }
    });
  }

  return {
    play(): void {
      store.dispatch(playbackStarted());
      startSong();
    },
    stop(): void {
      store.dispatch(playbackEnded());
      instruments?.songPlayer.stop();
      instruments?.drumMachine.silence();
    },
    startFromBar(bar: number): void {
      store.dispatch(barClicked(bar));
      if (selectIsPlaying(store.getState())) {
        startSong();
      }
    },
    playDrum(key: number, velocity: number): void {
      withInstruments(({output, drumMachine}: Instruments) =>
        drumMachine.hit({key, velocity, time: output.currentTime()}),
      );
    },
    placeNow: (): SongColumn | null =>
      instruments?.songPlayer.placeNow() ?? null,
  };
}
