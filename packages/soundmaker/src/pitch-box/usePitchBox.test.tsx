import {describe, expect, it} from '@jest/globals';
import {type RenderHookResult, act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {initialSettings} from '../oscillator-box/settings.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import {type PitchBoxState, usePitchBox} from './usePitchBox.ts';

type BoxHook = RenderHookResult<PitchBoxState, unknown>;

function renderBox(store: AppStore): BoxHook {
  return renderHook(usePitchBox, {
    wrapper: ({children}: {children: ReactNode}) => (
      <Provider store={store}>{children}</Provider>
    ),
  });
}

describe('usePitchBox', () => {
  it("reads the slide and the oscillator's frequency bounds as its limits", () => {
    const {result}: BoxHook = renderBox(
      createAppStore({
        oscillator: {...initialSettings, range: {lower: 50, upper: 2000}},
      }),
    );

    expect([result.current.slide, result.current.slideLimits]).toStrictEqual([
      initialSettings.slide,
      {lower: 50, upper: 2000},
    ]);
  });

  it('switches the slide on and sets where to, how long and how bent it slides', () => {
    const {result}: BoxHook = renderBox(createAppStore());

    act(() => {
      result.current.actions.switchSlide(true);
      result.current.actions.setSlideFrequency(55);
      result.current.actions.setSlideSeconds(0.08);
      result.current.actions.setSlideBend(-0.6);
    });

    expect(result.current.slide).toStrictEqual({
      active: true,
      frequency: 55,
      seconds: 0.08,
      bend: -0.6,
    });
  });
});
