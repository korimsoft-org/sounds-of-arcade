import {describe, expect, it} from '@jest/globals';
import {BoxName} from '../compact-box/openBoxSlice.ts';
import {initialCompressor} from '../compressor-box/settings.ts';
import {openingRow, rowsOf, toRowSettings} from '../row/settings.ts';
import {
  type SoundConfig,
  soundConfigFormat,
  soundConfigVersion,
} from '../save-export/sound-config.ts';
import {selectSoundConfig} from '../save-export/selectors.ts';
import {SampleRate} from '../sound/sampleRateSlice.ts';
import {type AppStore, type RootState, createAppStore} from '../store/store.ts';
import {soundOpened} from './sound-opened.ts';

const jump: SoundConfig = {
  format: soundConfigFormat,
  version: soundConfigVersion,
  name: 'jump',
  rows: [
    {...toRowSettings(openingRow('any')), level: 0.4},
    {...toRowSettings(openingRow('any')), muted: true},
  ],
  masterLevel: 0.7,
  compressor: {...initialCompressor, active: true, ratio: 9},
  sampleRate: SampleRate.Hz11025,
};

function storeWithEverythingSet(): AppStore {
  return createAppStore({
    rows: rowsOf([openingRow('old')]),
    openBox: {openBox: {rowId: 'old', box: BoxName.Pitch}},
    playback: {isPlaying: true, isLooping: true, loopPause: 0.5},
    export: {
      isDialogOpen: false,
      name: 'hit',
      isWavPicked: false,
      isJsonPicked: true,
    },
  });
}

describe('soundOpened', () => {
  it('replaces the whole design and the name with those of the file', () => {
    const store: AppStore = storeWithEverythingSet();

    store.dispatch(soundOpened(jump));

    expect(selectSoundConfig(store.getState())).toStrictEqual(jump);
  });

  it('gives every opened row an id of its own', () => {
    const store: AppStore = storeWithEverythingSet();

    store.dispatch(soundOpened(jump));

    expect(new Set(['old', ...store.getState().rows.allIds]).size).toBe(3);
  });

  it('closes the open box and keeps the playback and the ticks of the export dialog', () => {
    const store: AppStore = storeWithEverythingSet();

    store.dispatch(soundOpened(jump));
    const state: RootState = store.getState();

    expect([
      state.openBox.openBox,
      state.playback,
      state.export.isWavPicked,
      state.export.isJsonPicked,
    ]).toStrictEqual([
      null,
      {isPlaying: true, isLooping: true, loopPause: 0.5},
      false,
      true,
    ]);
  });
});
