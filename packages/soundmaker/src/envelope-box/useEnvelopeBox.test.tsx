import {describe, expect, it} from '@jest/globals';
import {type RenderHookResult, act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {Curve} from 'sounds-of-arcade-synth';
import {type AppStore, createAppStore} from '../store/store.ts';
import {EnvelopeStage, SampleRate, initialSettings} from './settings.ts';
import {type EnvelopeBoxState, useEnvelopeBox} from './useEnvelopeBox.ts';

type BoxHook = RenderHookResult<EnvelopeBoxState, unknown>;

function renderBox(): BoxHook {
  const store: AppStore = createAppStore();

  return renderHook(useEnvelopeBox, {
    wrapper: ({children}: {children: ReactNode}) => (
      <Provider store={store}>{children}</Provider>
    ),
  });
}

describe('useEnvelopeBox', () => {
  it('reads the settings from the store', () => {
    const {result}: BoxHook = renderBox();

    expect(result.current.settings).toStrictEqual(initialSettings);
  });

  it('sets the seconds and the curve of a stage', () => {
    const {result}: BoxHook = renderBox();

    act(() => {
      result.current.actions.setStageSeconds(EnvelopeStage.Release, 1.2);
      result.current.actions.setCurve(EnvelopeStage.Release, Curve.Linear);
    });

    expect(result.current.settings.release).toStrictEqual({
      seconds: 1.2,
      curve: Curve.Linear,
    });
  });

  it('pulls a gate length above 5 s down to 5 s', () => {
    const {result}: BoxHook = renderBox();

    act(() => result.current.actions.setGate(6));

    expect(result.current.settings.gate).toBe(5);
  });

  it('sets the sustain and picks the sample rate', () => {
    const {result}: BoxHook = renderBox();

    act(() => {
      result.current.actions.setSustain(0.3);
      result.current.actions.pickSampleRate(SampleRate.Hz11025);
    });

    expect([
      result.current.settings.sustain,
      result.current.settings.sampleRate,
    ]).toStrictEqual([0.3, SampleRate.Hz11025]);
  });
});
