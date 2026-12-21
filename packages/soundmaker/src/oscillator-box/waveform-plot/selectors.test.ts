import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {openingRow, rowsOf} from '../../row/settings.ts';
import {
  type AppStore,
  type RootState,
  createAppStore,
} from '../../store/store.ts';
import {frequencySet} from '../oscillatorSlice.ts';
import {type OscillatorSettings, initialSettings} from '../settings.ts';
import {selectWave, selectWaveformSamples} from './selectors.ts';

const sine: OscillatorSettings = {
  ...initialSettings,
  wave: Wave.Sine,
  amplitude: 1,
  phase: 0,
};

function stateWith(oscillator: OscillatorSettings): RootState {
  return createAppStore({
    rows: rowsOf([{...openingRow('first'), oscillator}]),
  }).getState();
}

describe('selectWaveformSamples', () => {
  it('samples two cycles of the oscillator wave: a sine at amplitude 1 starts at 0 and peaks at 1 a quarter cycle in (index 50)', () => {
    const samples: number[] = selectWaveformSamples(stateWith(sine), 'first');

    expect([samples[0], samples[50]]).toStrictEqual([0, 1]);
  });

  it('samples the oscillator of the named row: the second row at amplitude 0.5 peaks at 0.5', () => {
    const state: RootState = createAppStore({
      rows: rowsOf([
        {...openingRow('first'), oscillator: sine},
        {...openingRow('second'), oscillator: {...sine, amplitude: 0.5}},
      ]),
    }).getState();

    expect(selectWaveformSamples(state, 'second')[50]).toBe(0.5);
  });

  it('gives the same samples when only the frequency changes, from 440 Hz to 880 Hz', () => {
    const at440: number[] = selectWaveformSamples(
      stateWith({...sine, frequency: 440}),
      'first',
    );
    const at880: number[] = selectWaveformSamples(
      stateWith({...sine, frequency: 880}),
      'first',
    );

    expect(at880).toStrictEqual(at440);
  });

  it('keeps the very same samples when the frequency of the row changes, from 440 Hz to 880 Hz', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([{...openingRow('first'), oscillator: sine}]),
    });
    const at440: number[] = selectWaveformSamples(store.getState(), 'first');

    store.dispatch(frequencySet({rowId: 'first', value: 880}));

    expect(selectWaveformSamples(store.getState(), 'first')).toBe(at440);
  });

  it('follows the seed of the noise: seed 2 draws other levels than seed 1', () => {
    const noise: OscillatorSettings = {...sine, wave: Wave.Noise, seed: 1};

    expect(
      selectWaveformSamples(stateWith({...noise, seed: 2}), 'first'),
    ).not.toStrictEqual(selectWaveformSamples(stateWith(noise), 'first'));
  });

  it('gives no samples for a removed row', () => {
    expect(selectWaveformSamples(stateWith(sine), 'removed')).toStrictEqual([]);
  });
});

describe('selectWave', () => {
  it('gives the wave of the named row', () => {
    expect(selectWave(stateWith(sine), 'first')).toBe(Wave.Sine);
  });

  it('gives no wave for a removed row', () => {
    expect(selectWave(stateWith(sine), 'removed')).toBeUndefined();
  });
});
