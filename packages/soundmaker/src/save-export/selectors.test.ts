import {describe, expect, it} from '@jest/globals';
import {toPcm16, toWav} from 'sounds-of-arcade-synth';
import {
  type EnvelopeSettings,
  initialSettings as initialEnvelopeSettings,
} from '../envelope-box/settings.ts';
import {masterLevelSet} from '../mixer/masterLevelSlice.ts';
import {frequencySet} from '../oscillator-box/oscillatorSlice.ts';
import {soundOpened} from '../open-sound/sound-opened.ts';
import {openingRow, rowsOf} from '../row/settings.ts';
import {selectRenderedSound} from '../sound/selectors.ts';
import {type AppStore, type AppState, createAppStore} from '../store/store.ts';
import {jsonPicked, nameTyped, wavPicked} from './exportSlice.ts';
import {
  selectCanDownload,
  selectHasUnsavedChanges,
  selectSoundConfig,
  selectWav,
} from './selectors.ts';
import {
  type OscillatorSettings,
  initialSettings as initialOscillatorSettings,
} from '../oscillator-box/settings.ts';
import type {SoundConfig} from './sound-config.ts';

// Only the length of the tone, the release and the sample rate decide the length of the sound.
const halfSecondTone: OscillatorSettings = {
  ...initialOscillatorSettings,
  length: 0.5,
};

const shortRelease: EnvelopeSettings = {
  ...initialEnvelopeSettings,
  release: {seconds: 0.3, bend: 1},
};

describe('selectSoundConfig', () => {
  it('holds the format, the version, the name, the one row with its boxes, level, delay and mute, the master level, the compressor and the sample rate as they are on opening', () => {
    const config: SoundConfig = selectSoundConfig(createAppStore().getState());

    expect(config).toStrictEqual({
      format: 'sounds-of-arcade-sound',
      version: 7,
      name: 'sound',
      rows: [
        {
          oscillator: {
            wave: 'sine',
            frequency: 440,
            range: {lower: 20, upper: 4000},
            amplitude: 1,
            phase: 0,
            duty: 0.5,
            seed: 1,
            length: 0.5,
            slide: null,
          },
          envelope: null,
          level: 1,
          delay: 0,
          muted: false,
        },
      ],
      masterLevel: 1,
      compressor: {
        active: false,
        threshold: 0.5,
        ratio: 4,
        attack: 0.005,
        release: 0.1,
        makeupGain: 1,
      },
      sampleRate: 22050,
    });
  });

  it('holds the rows in their order, muted ones too, without their ids, and the master level', () => {
    const state: AppState = createAppStore({
      rows: rowsOf([
        {...openingRow('first'), level: 0.5, delay: 0, muted: false},
        {...openingRow('second'), level: 1, delay: 0.25, muted: true},
      ]),
      masterLevel: 0.8,
    }).getState();

    const config: SoundConfig = selectSoundConfig(state);

    expect([config.rows, config.masterLevel]).toStrictEqual([
      [
        {
          oscillator: state.rows.byId.first.oscillator,
          envelope: state.rows.byId.first.envelope,
          level: 0.5,
          delay: 0,
          muted: false,
        },
        {
          oscillator: state.rows.byId.second.oscillator,
          envelope: state.rows.byId.second.envelope,
          level: 1,
          delay: 0.25,
          muted: true,
        },
      ],
      0.8,
    ]);
  });

  it('keeps the name as typed: " hit/2 "', () => {
    const store: AppStore = createAppStore();
    store.dispatch(nameTyped(' hit/2 '));

    expect(selectSoundConfig(store.getState()).name).toBe(' hit/2 ');
  });
});

describe('selectHasUnsavedChanges', () => {
  it('has none on an untouched page, nor after a new name alone', () => {
    const store: AppStore = createAppStore();
    store.dispatch(nameTyped('jump'));

    expect(selectHasUnsavedChanges(store.getState())).toBe(false);
  });

  it('has some after 440 Hz is changed to 300 Hz, and none once it is changed back', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([openingRow('first')]),
    });
    store.dispatch(frequencySet({rowId: 'first', value: 300}));
    const afterChange: boolean = selectHasUnsavedChanges(store.getState());
    store.dispatch(frequencySet({rowId: 'first', value: 440}));

    expect([
      afterChange,
      selectHasUnsavedChanges(store.getState()),
    ]).toStrictEqual([true, false]);
  });

  it('compares with the opened design: none right after opening, some after a change back to the opening values', () => {
    const store: AppStore = createAppStore();
    store.dispatch(
      soundOpened({...selectSoundConfig(store.getState()), masterLevel: 0.5}),
    );
    const afterOpening: boolean = selectHasUnsavedChanges(store.getState());
    store.dispatch(masterLevelSet(1));

    expect([
      afterOpening,
      selectHasUnsavedChanges(store.getState()),
    ]).toStrictEqual([false, true]);
  });
});

describe('selectWav', () => {
  it('writes the rendered sound as the synth WAV of its rounded 16-bit samples at its sample rate: a 0.5 s tone and a 0.3 s release at 22 050 Hz is 44 header bytes and 17 640 samples of 2 bytes', () => {
    const state: AppState = createAppStore({
      rows: rowsOf([
        {
          ...openingRow('first'),
          oscillator: halfSecondTone,
          envelope: shortRelease,
        },
      ]),
    }).getState();
    const expected: Uint8Array = toWav(
      toPcm16(selectRenderedSound(state), Math.round),
      22050,
    );

    const wav: Uint8Array = selectWav(state);

    expect([wav.length, wav]).toStrictEqual([44 + 17640 * 2, expected]);
  });
});

describe('selectCanDownload', () => {
  it.each([
    ['sound', true, true, true],
    ['sound', true, false, true],
    ['sound', false, true, true],
    ['sound', false, false, false],
    ['   ', true, true, false],
  ])(
    'with the name %j, WAV ticked %s and JSON ticked %s, can download: %s',
    (
      name: string,
      isWavPicked: boolean,
      isJsonPicked: boolean,
      canDownload: boolean,
    ) => {
      const store: AppStore = createAppStore();
      store.dispatch(nameTyped(name));
      store.dispatch(wavPicked(isWavPicked));
      store.dispatch(jsonPicked(isJsonPicked));

      expect(selectCanDownload(store.getState())).toBe(canDownload);
    },
  );
});
