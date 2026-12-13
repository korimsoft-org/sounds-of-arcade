import {describe, expect, it} from '@jest/globals';
import {type RenderHookResult, act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {Wave} from 'sounds-of-arcade-synth';
import {type AppStore, createAppStore} from '../store/store.ts';
import {FrequencyScale} from './frequency-scale.ts';
import {initialSettings} from './settings.ts';
import {type OscillatorBoxState, useOscillatorBox} from './useOscillatorBox.ts';

type BoxHook = RenderHookResult<OscillatorBoxState, unknown>;

function renderBox(): BoxHook {
  const store: AppStore = createAppStore();

  return renderHook(useOscillatorBox, {
    wrapper: ({children}: {children: ReactNode}) => (
      <Provider store={store}>{children}</Provider>
    ),
  });
}

describe('useOscillatorBox', () => {
  it('reads the settings from the store', () => {
    const {result}: BoxHook = renderBox();

    expect(result.current.settings).toStrictEqual(initialSettings);
  });

  it('picks the wave', () => {
    const {result}: BoxHook = renderBox();

    act(() => result.current.actions.pickWave(Wave.Square));

    expect(result.current.settings.wave).toBe(Wave.Square);
  });

  it('pulls a frequency above the upper bound down to it', () => {
    const {result}: BoxHook = renderBox();

    act(() => result.current.actions.setFrequency(9000));

    expect(result.current.settings.frequency).toBe(4000);
  });

  it('switches the slider to linear without changing the frequency', () => {
    const {result}: BoxHook = renderBox();

    act(() => result.current.actions.setScale(FrequencyScale.Linear));

    expect([
      result.current.settings.range.scale,
      result.current.settings.frequency,
    ]).toStrictEqual([FrequencyScale.Linear, 440]);
  });

  it('pulls the frequency to a narrowed upper bound', () => {
    const {result}: BoxHook = renderBox();

    act(() => result.current.actions.setUpperBound(300));

    expect(result.current.settings.frequency).toBe(300);
  });

  it('pulls the frequency to a raised lower bound', () => {
    const {result}: BoxHook = renderBox();

    act(() => result.current.actions.setLowerBound(1000));

    expect(result.current.settings.frequency).toBe(1000);
  });

  it('sets amplitude, phase and duty', () => {
    const {result}: BoxHook = renderBox();

    act(() => {
      result.current.actions.setAmplitude(0.5);
      result.current.actions.setPhase(0.25);
      result.current.actions.setDuty(0.125);
    });

    expect([
      result.current.settings.amplitude,
      result.current.settings.phase,
      result.current.settings.duty,
    ]).toStrictEqual([0.5, 0.25, 0.125]);
  });
});
