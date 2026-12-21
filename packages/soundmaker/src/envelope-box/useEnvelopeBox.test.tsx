import {describe, expect, it} from '@jest/globals';
import {type RenderHookResult, act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import {EnvelopeStage, initialSettings} from './settings.ts';
import {type EnvelopeBoxState, useEnvelopeBox} from './useEnvelopeBox.ts';

type BoxHook = RenderHookResult<EnvelopeBoxState, unknown>;

// The rows start at the opening values; the hook is the second row's.
function renderBox(
  store: AppStore = createAppStore({
    rows: rowsOf([openingRow('first'), openingRow('second')]),
  }),
): BoxHook {
  return renderHook(() => useEnvelopeBox('second'), {
    wrapper: ({children}: {children: ReactNode}) => (
      <Provider store={store}>{children}</Provider>
    ),
  });
}

describe('useEnvelopeBox', () => {
  it('reads the settings of its row from the store', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([
        openingRow('first'),
        {...openingRow('second'), envelope: {...initialSettings, gate: 2}},
      ]),
    });
    const {result}: BoxHook = renderBox(store);

    expect(result.current.settings).toStrictEqual({
      ...initialSettings,
      gate: 2,
    });
  });

  it('changes its own row only: a sustain set in the second row leaves the first', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([openingRow('first'), openingRow('second')]),
    });
    const {result}: BoxHook = renderBox(store);

    act(() => result.current.actions.setSustain(0.3));

    expect(store.getState().rows.byId.first.envelope.sustain).toBe(
      initialSettings.sustain,
    );
  });

  it('sets the seconds and the bend of a stage', () => {
    const {result}: BoxHook = renderBox();

    act(() => {
      result.current.actions.setStageSeconds(EnvelopeStage.Release, 1.2);
      result.current.actions.setStageBend(EnvelopeStage.Release, -0.7);
    });

    expect(result.current.settings?.release).toStrictEqual({
      seconds: 1.2,
      bend: -0.7,
    });
  });

  it('pulls a gate length above 5 s down to 5 s', () => {
    const {result}: BoxHook = renderBox();

    act(() => result.current.actions.setGate(6));

    expect(result.current.settings?.gate).toBe(5);
  });

  it('sets the sustain', () => {
    const {result}: BoxHook = renderBox();

    act(() => result.current.actions.setSustain(0.3));

    expect(result.current.settings?.sustain).toBe(0.3);
  });
});
