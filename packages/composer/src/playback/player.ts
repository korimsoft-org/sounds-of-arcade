import {keysCutOffBy} from '../drums/drums.ts';
import {selectSecondsPerColumn} from '../song/selectors.ts';
import type {AppStore} from '../store/store.ts';
import type {HitSound, SongColumn} from '../track/track.ts';
import type {
  AudioOutput,
  AudioOutputFactory,
} from './audio-output/audio-output.ts';
import {type DrumMachine, createDrumMachine} from './drum-machine.ts';
import {
  barClicked,
  patternStarted,
  playbackEnded,
  playbackStarted,
  soundsFailed,
  soundsLoaded,
} from './playbackSlice.ts';
import {
  selectIsAnythingPlaying,
  selectIsPlaying,
  selectPlayedHits,
  selectPlayedRoute,
  selectStartColumn,
} from './selectors.ts';
import {type SongRoute, columnAfter} from './song-column.ts';
import {type SongPlayer, createSongPlayer} from './song-player.ts';

export type Player = {
  play: () => void;
  playPattern: (patternId: string) => void;
  stop: () => void;
  startFromBar: (bar: number) => void;
  playDrum: (key: number, velocity: number) => void;
  soundPlacedHit: (hit: HitSound) => void;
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
        columnAfter: (column: SongColumn): SongColumn | null => {
          const route: SongRoute | null = selectPlayedRoute(store.getState());
          return route === null ? null : columnAfter(column, route);
        },
        secondsPerColumn: () => selectSecondsPerColumn(store.getState()),
        playColumn: (column: SongColumn, time: number): void =>
          selectPlayedHits(store.getState(), column).forEach((hit: HitSound) =>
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

  function startPlaying(): void {
    withInstruments(({drumMachine, songPlayer}: Instruments) => {
      // Stop can be pressed while the sounds still load.
      const startColumn: SongColumn | null = selectStartColumn(
        store.getState(),
      );
      if (startColumn !== null) {
        drumMachine.silence();
        songPlayer.start(startColumn);
      }
    });
  }

  function playDrum(key: number, velocity: number): void {
    withInstruments(({output, drumMachine}: Instruments) =>
      drumMachine.hit({key, velocity, time: output.currentTime()}),
    );
  }

  return {
    playDrum,
    // While the song or a pattern plays, a sound outside its beat would only disturb it.
    soundPlacedHit({key, velocity}: HitSound): void {
      if (!selectIsAnythingPlaying(store.getState())) {
        playDrum(key, velocity);
      }
    },
    play(): void {
      store.dispatch(playbackStarted());
      startPlaying();
    },
    playPattern(patternId: string): void {
      store.dispatch(patternStarted(patternId));
      startPlaying();
    },
    stop(): void {
      store.dispatch(playbackEnded());
      instruments?.songPlayer.stop();
      instruments?.drumMachine.silence();
    },
    startFromBar(bar: number): void {
      store.dispatch(barClicked(bar));
      if (selectIsPlaying(store.getState())) {
        startPlaying();
      }
    },
    placeNow: (): SongColumn | null =>
      instruments?.songPlayer.placeNow() ?? null,
  };
}
