import {describe, expect, it} from '@jest/globals';
import {type RenderResult, act, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {Wave} from 'sounds-of-arcade-synth';
import {wavePicked} from '../oscillatorSlice.ts';
import {initialSettings} from '../settings.ts';
import {openingRow, rowsOf} from '../../row/settings.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import WaveformPlot from './WaveformPlot.tsx';

function renderPlot(store: AppStore): void {
  render(
    <Provider store={store}>
      <WaveformPlot rowId="first" />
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

describe('WaveformPlot', () => {
  it('plots the oscillator wave: a sawtooth at amplitude 1 starts at the bottom (y 70) and is at the centre (y 40) half a cycle in (x 25)', () => {
    renderPlot(
      createAppStore({
        rows: rowsOf([
          {
            ...openingRow('first'),
            oscillator: {
              ...initialSettings,
              wave: Wave.Sawtooth,
              amplitude: 1,
              phase: 0,
            },
          },
        ]),
      }),
    );

    const points: string[] = plottedPoints();

    expect([points[0], points[100]]).toStrictEqual(['0,70', '25,40']);
  });

  it('spreads the 401 samples across the plot, from x 0 to x 100 in steps of 0.25', () => {
    renderPlot(createAppStore({rows: rowsOf([openingRow('first')])}));

    const points: string[] = plottedPoints();

    expect({
      count: points.length,
      second: points[1]?.split(',')[0],
      last: points[400]?.split(',')[0],
    }).toStrictEqual({count: 401, second: '0.25', last: '100'});
  });

  it('rounds the coordinates to two decimals: a sine at amplitude 1 is at y 39.06 in its second point', () => {
    renderPlot(
      createAppStore({
        rows: rowsOf([
          {
            ...openingRow('first'),
            oscillator: {
              ...initialSettings,
              wave: Wave.Sine,
              amplitude: 1,
              phase: 0,
            },
          },
        ]),
      }),
    );

    expect(plottedPoints()[1]).toBe('0.25,39.06');
  });

  it('redraws when the wave is picked: a square with duty 0.5 and amplitude 1 is at the top (y 10) a quarter cycle in (x 12.5)', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([
        {
          ...openingRow('first'),
          oscillator: {
            ...initialSettings,
            wave: Wave.Sawtooth,
            amplitude: 1,
            phase: 0,
            duty: 0.5,
          },
        },
      ]),
    });
    renderPlot(store);

    act(() => {
      store.dispatch(wavePicked({rowId: 'first', value: Wave.Square}));
    });

    expect(plottedPoints()[50]).toBe('12.5,10');
  });

  it('hands the grid row count to the screen, which draws its 8 rows from it', () => {
    renderPlot(createAppStore({rows: rowsOf([openingRow('first')])}));

    const screenBox: HTMLElement | null = screen.getByRole('img', {
      name: 'Two cycles of the oscillator wave',
    }).parentElement;

    expect(screenBox?.style.getPropertyValue('--grid-rows')).toBe('8');
  });

  it('names the plot after what it shows: 32 steps of the noise once the noise is picked', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([openingRow('first')]),
    });
    renderPlot(store);

    act(() => {
      store.dispatch(wavePicked({rowId: 'first', value: Wave.Noise}));
    });

    expect(
      screen.getByRole('img', {name: '32 steps of the oscillator noise'}),
    ).toBeTruthy();
  });

  it('shows nothing for a removed row', () => {
    const {container}: RenderResult = render(
      <Provider store={createAppStore({rows: rowsOf([openingRow('first')])})}>
        <WaveformPlot rowId="removed" />
      </Provider>,
    );

    expect(container.innerHTML).toBe('');
  });
});
