import {describe, expect, it} from '@jest/globals';
import {act, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {Wave} from 'sounds-of-arcade-synth';
import {wavePicked} from '../oscillator-box/oscillatorSlice.ts';
import {initialSettings} from '../oscillator-box/settings.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import Scope from './Scope.tsx';

function renderScope(store: AppStore): void {
  render(
    <Provider store={store}>
      <Scope />
    </Provider>,
  );
}

function plottedPoints(): string[] {
  const plot: HTMLElement = screen.getByRole('img', {
    name: 'Two cycles of the oscillator wave',
  });

  return (
    plot.querySelector('polyline')?.getAttribute('points')?.split(' ') ?? []
  );
}

describe('Scope', () => {
  it('plots the oscillator wave: a sawtooth at amplitude 1 starts at the bottom (y 70) and is at the centre (y 40) half a cycle in (x 25)', () => {
    renderScope(
      createAppStore({
        oscillator: {
          ...initialSettings,
          wave: Wave.Sawtooth,
          amplitude: 1,
          phase: 0,
        },
      }),
    );

    const points: string[] = plottedPoints();

    expect([points[0], points[100]]).toStrictEqual(['0,70', '25,40']);
  });

  it('redraws when the wave is picked: a square with duty 0.5 and amplitude 1 is at the top (y 10) a quarter cycle in (x 12.5)', () => {
    const store: AppStore = createAppStore({
      oscillator: {
        ...initialSettings,
        wave: Wave.Sawtooth,
        amplitude: 1,
        phase: 0,
        duty: 0.5,
      },
    });
    renderScope(store);

    act(() => {
      store.dispatch(wavePicked(Wave.Square));
    });

    expect(plottedPoints()[50]).toBe('12.5,10');
  });
});
