import {describe, expect, it} from '@jest/globals';
import {type RenderHookResult, act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {Wave} from 'sounds-of-arcade-synth';
import {amplitudeSet} from '../oscillator-box/oscillatorSlice.ts';
import {initialSettings} from '../oscillator-box/settings.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import {useWaveform} from './useWaveform.ts';

type WaveformHook = RenderHookResult<string, unknown>;

function renderWaveform(store: AppStore): WaveformHook {
  return renderHook(useWaveform, {
    wrapper: ({children}: {children: ReactNode}) => (
      <Provider store={store}>{children}</Provider>
    ),
  });
}

function peak(points: string): string {
  return points.split(' ')[50];
}

describe('useWaveform', () => {
  it('reads the plot of the oscillator in the store: a sine at amplitude 1 peaks at y 10', () => {
    const store: AppStore = createAppStore({
      oscillator: {...initialSettings, wave: Wave.Sine, amplitude: 1, phase: 0},
    });

    expect(peak(renderWaveform(store).result.current)).toBe('12.5,10');
  });

  it('follows the store: setting the amplitude to 0.5 moves the peak to y 25', () => {
    const store: AppStore = createAppStore({
      oscillator: {...initialSettings, wave: Wave.Sine, amplitude: 1, phase: 0},
    });
    const {result}: WaveformHook = renderWaveform(store);

    act(() => {
      store.dispatch(amplitudeSet(0.5));
    });

    expect(peak(result.current)).toBe('12.5,25');
  });
});
