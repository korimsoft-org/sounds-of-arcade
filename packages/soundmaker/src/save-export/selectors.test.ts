import {describe, expect, it} from '@jest/globals';
import {Curve, toPcm16, toWav} from 'sounds-of-arcade-synth';
import {
  type EnvelopeSettings,
  SampleRate,
  initialSettings as initialEnvelopeSettings,
} from '../envelope-box/settings.ts';
import {selectRenderedSound} from '../sound/selectors.ts';
import {type AppStore, type RootState, createAppStore} from '../store/store.ts';
import {jsonPicked, nameTyped, wavPicked} from './exportSlice.ts';
import {selectCanDownload, selectSoundConfig, selectWav} from './selectors.ts';
import type {SoundConfig} from './sound-config.ts';

// Only the gate, the release and the sample rate decide the length of the sound.
const halfSecondGate: EnvelopeSettings = {
  ...initialEnvelopeSettings,
  gate: 0.5,
  release: {seconds: 0.3, curve: Curve.Exponential},
  sampleRate: SampleRate.Hz22050,
};

describe('selectSoundConfig', () => {
  it('holds the format, the version, the name and both boxes as they are on opening, as the README shows', () => {
    const config: SoundConfig = selectSoundConfig(createAppStore().getState());

    expect(config).toStrictEqual({
      format: 'sounds-of-arcade-sound',
      version: 2,
      name: 'sound',
      oscillator: {
        wave: 'sine',
        frequency: 440,
        range: {lower: 20, upper: 4000},
        amplitude: 1,
        phase: 0,
        duty: 0.5,
        seed: 1,
      },
      envelope: {
        attack: {seconds: 0.01, curve: 'linear'},
        decay: {seconds: 0.1, curve: 'exponential'},
        sustain: 0.6,
        release: {seconds: 0.3, curve: 'exponential'},
        gate: 0.5,
        sampleRate: 22050,
      },
    });
  });

  it('keeps the name as typed: " hit/2 "', () => {
    const store: AppStore = createAppStore();
    store.dispatch(nameTyped(' hit/2 '));

    expect(selectSoundConfig(store.getState()).name).toBe(' hit/2 ');
  });
});

describe('selectWav', () => {
  it('writes the rendered sound as the synth WAV of its rounded 16-bit samples at its sample rate: a 0.5 s gate and a 0.3 s release at 22 050 Hz is 44 header bytes and 17 640 samples of 2 bytes', () => {
    const state: RootState = createAppStore({
      envelope: halfSecondGate,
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
