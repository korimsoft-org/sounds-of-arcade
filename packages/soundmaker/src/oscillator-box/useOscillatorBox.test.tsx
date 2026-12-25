import {describe, expect, it} from '@jest/globals';
import {type RenderHookResult, act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {Wave} from 'sounds-of-arcade-synth';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import type {OscillatorSettings} from './settings.ts';
import {type OscillatorBoxState, useOscillatorBox} from './useOscillatorBox.ts';

type BoxHook = RenderHookResult<OscillatorBoxState, unknown>;

const sineAt440: OscillatorSettings = {
  wave: Wave.Sine,
  frequency: 440,
  range: {lower: 20, upper: 4000},
  amplitude: 1,
  phase: 0,
  duty: 0.5,
  seed: 1,
  length: 0.5,
  slide: {frequency: 110, seconds: 0.1, bend: 1},
};

function storeWithRow(oscillator: OscillatorSettings): AppStore {
  return createAppStore({
    rows: rowsOf([{...openingRow('first'), oscillator}]),
  });
}

function renderBox(store: AppStore, rowId: string = 'first'): BoxHook {
  return renderHook(() => useOscillatorBox(rowId), {
    wrapper: ({children}: {children: ReactNode}) => (
      <Provider store={store}>{children}</Provider>
    ),
  });
}

describe('useOscillatorBox', () => {
  it('reads the settings of its row from the store', () => {
    const {result}: BoxHook = renderBox(storeWithRow(sineAt440), 'first');

    expect(result.current.settings).toStrictEqual(sineAt440);
  });

  it('changes its own row only: a frequency set in the second row leaves the first at 440 Hz', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([
        {...openingRow('first'), oscillator: sineAt440},
        {...openingRow('second'), oscillator: sineAt440},
      ]),
    });
    const {result}: BoxHook = renderBox(store, 'second');

    act(() => result.current.actions.setFrequency(220));

    expect([
      store.getState().rows.byId.first.oscillator.frequency,
      result.current.settings?.frequency,
    ]).toStrictEqual([440, 220]);
  });

  it('picks the wave', () => {
    const {result}: BoxHook = renderBox(storeWithRow(sineAt440));

    act(() => result.current.actions.pickWave(Wave.Square));

    expect(result.current.settings?.wave).toBe(Wave.Square);
  });

  it('pulls 9000 Hz down to the upper bound of 4000 Hz', () => {
    const {result}: BoxHook = renderBox(storeWithRow(sineAt440));

    act(() => result.current.actions.setFrequency(9000));

    expect(result.current.settings?.frequency).toBe(4000);
  });

  it('pulls 440 Hz down to an upper bound narrowed to 300 Hz', () => {
    const {result}: BoxHook = renderBox(storeWithRow(sineAt440));

    act(() => result.current.actions.setUpperBound(300));

    expect(result.current.settings?.frequency).toBe(300);
  });

  it('pulls 440 Hz up to a lower bound raised to 1000 Hz', () => {
    const {result}: BoxHook = renderBox(storeWithRow(sineAt440));

    act(() => result.current.actions.setLowerBound(1000));

    expect(result.current.settings?.frequency).toBe(1000);
  });

  it('sets amplitude, phase and duty', () => {
    const {result}: BoxHook = renderBox(storeWithRow(sineAt440));

    act(() => {
      result.current.actions.setAmplitude(0.5);
      result.current.actions.setPhase(0.25);
      result.current.actions.setDuty(0.125);
    });

    expect([
      result.current.settings?.amplitude,
      result.current.settings?.phase,
      result.current.settings?.duty,
    ]).toStrictEqual([0.5, 0.25, 0.125]);
  });

  it('sets the seed', () => {
    const {result}: BoxHook = renderBox(storeWithRow(sineAt440));

    act(() => result.current.actions.setSeed(42));

    expect(result.current.settings?.seed).toBe(42);
  });
});
