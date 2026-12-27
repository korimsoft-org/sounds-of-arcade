import {describe, expect, it} from '@jest/globals';
import {act, screen, within} from '@testing-library/react';
import {Wave} from 'sounds-of-arcade-synth';
import {aSteadyEnvelope} from '../fixtures/a-steady-envelope.ts';
import {renderWithStore} from '../fixtures/render-with-store.tsx';
import {sustainSet} from '../envelope-box/envelopeSlice.ts';
import type {EnvelopeSettings} from '../envelope-box/settings.ts';
import {
  type OscillatorSettings,
  initialSettings as initialOscillatorSettings,
} from '../oscillator-box/settings.ts';
import {SampleRate} from '../sound/sampleRateSlice.ts';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import PreviewPlayerProvider from '../preview-player/PreviewPlayerProvider.tsx';
import ResultPlot from './ResultPlot.tsx';

// At 4000 Hz a cycle is under 3 samples at 11 025 Hz, so every slice of the plot holds both 1 and -1.
const fastSquare: OscillatorSettings = {
  ...initialOscillatorSettings,
  wave: Wave.Square,
  frequency: 4000,
  amplitude: 1,
  duty: 0.5,
  length: 1,
};

const steadyLevel: EnvelopeSettings = aSteadyEnvelope({sustain: 1});

function renderPlot(store: AppStore): void {
  renderWithStore(
    <PreviewPlayerProvider>
      <ResultPlot />
    </PreviewPlayerProvider>,
    store,
  );
}

function barsOf(pathSelector: string): string[] {
  const plot: HTMLElement = screen.getByRole('img', {
    name: 'The whole sound, as it is played and exported',
  });
  const outline: string =
    plot.querySelector(pathSelector)?.getAttribute('d') ?? '';

  return outline
    .split('Z')
    .filter((bar: string): boolean => bar !== '')
    .map((bar: string): string => `${bar}Z`);
}

function plottedBars(): string[] {
  return barsOf('.result-band:not(.result-band-clipped)');
}

function clippedBars(): string[] {
  return barsOf('.result-band-clipped');
}

describe('ResultPlot', () => {
  it('is the Result panel', () => {
    renderPlot(createAppStore());

    expect(screen.getByRole('region', {name: 'Result'})).not.toBeNull();
  });

  it('holds the sample rate choice', () => {
    renderPlot(createAppStore());

    expect(
      within(screen.getByRole('region', {name: 'Result'})).getByRole('group', {
        name: 'Sample rate',
      }),
    ).not.toBeNull();
  });

  it('holds the Play button and the Loop switch below the plot', () => {
    renderPlot(createAppStore());

    const result: HTMLElement = screen.getByRole('region', {name: 'Result'});
    const plot: HTMLElement = within(result).getByRole('img');
    const controls: HTMLElement[] = [
      within(result).getByRole('button', {name: 'Play'}),
      within(result).getByRole('switch', {name: 'Loop'}),
    ];

    expect(
      controls.map(
        (control: HTMLElement): boolean =>
          (plot.compareDocumentPosition(control) &
            Node.DOCUMENT_POSITION_FOLLOWING) !==
          0,
      ),
    ).toStrictEqual([true, true]);
  });

  it('holds the Open button beside the Export button', () => {
    renderPlot(createAppStore());

    const open: HTMLElement = screen.getByRole('button', {name: 'Open'});
    const exportButton: HTMLElement = screen.getByRole('button', {
      name: 'Export',
    });

    expect(open.closest('.file-controls')?.contains(exportButton)).toBe(true);
  });

  it('draws 400 bars across the plot, each from the highest sample (1 at y 10) to the lowest (-1 at y 70) of its slice', () => {
    renderPlot(
      createAppStore({
        rows: rowsOf([
          {
            ...openingRow('first'),
            oscillator: fastSquare,
            envelope: steadyLevel,
            level: 1,
          },
        ]),
        masterLevel: 1,
        sampleRate: SampleRate.Hz11025,
      }),
    );

    const bars: string[] = plottedBars();

    expect({
      count: bars.length,
      first: bars[0],
      last: bars[399],
    }).toStrictEqual({
      count: 400,
      first: 'M0,10H0.25V70H0Z',
      last: 'M99.75,10H100V70H99.75Z',
    });
  });

  it('draws silence as flat bars on the centre line (y 40): amplitude 0', () => {
    renderPlot(
      createAppStore({
        rows: rowsOf([
          {
            ...openingRow('first'),
            oscillator: {...fastSquare, amplitude: 0},
            envelope: steadyLevel,
          },
        ]),
        sampleRate: SampleRate.Hz11025,
      }),
    );

    expect(plottedBars()[0]).toBe('M0,40H0.25V40H0Z');
  });

  it('draws one bar per sample for a sound of fewer than 400 samples: 0.01 s at 11 025 Hz is 110', () => {
    renderPlot(
      createAppStore({
        rows: rowsOf([
          {
            ...openingRow('first'),
            oscillator: {...fastSquare, length: 0.01},
            envelope: steadyLevel,
          },
        ]),
        sampleRate: SampleRate.Hz11025,
      }),
    );

    expect(plottedBars().length).toBe(110);
  });

  it('draws nothing for a sound with no length: a tone of 0 s and a release of 0 s', () => {
    renderPlot(
      createAppStore({
        rows: rowsOf([
          {
            ...openingRow('first'),
            oscillator: {...fastSquare, length: 0},
            envelope: steadyLevel,
          },
        ]),
        sampleRate: SampleRate.Hz11025,
      }),
    );

    expect(plottedBars()).toStrictEqual([]);
  });

  it('draws the mix cut to full scale, the clipped bars apart from the others: two rows at level 0.7 peak at 1.4, drawn at 1 (y 10) to -1 (y 70)', () => {
    renderPlot(
      createAppStore({
        rows: rowsOf([
          {
            ...openingRow('first'),
            oscillator: fastSquare,
            envelope: steadyLevel,
            level: 0.7,
          },
          {
            ...openingRow('second'),
            oscillator: fastSquare,
            envelope: steadyLevel,
            level: 0.7,
          },
        ]),
        masterLevel: 1,
        sampleRate: SampleRate.Hz11025,
      }),
    );

    expect({
      clipped: clippedBars().length,
      first: clippedBars()[0],
      clean: plottedBars(),
    }).toStrictEqual({
      clipped: 400,
      first: 'M0,10H0.25V70H0Z',
      clean: [],
    });
  });

  it('draws no clipped bars for a mix within -1 to 1', () => {
    renderPlot(
      createAppStore({
        rows: rowsOf([
          {
            ...openingRow('first'),
            oscillator: fastSquare,
            envelope: steadyLevel,
            level: 1,
          },
        ]),
        masterLevel: 1,
        sampleRate: SampleRate.Hz11025,
      }),
    );

    expect(clippedBars()).toStrictEqual([]);
  });

  it('redraws when the envelope changes: sustain 0.5 narrows the bars to y 25 to 55', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([
        {
          ...openingRow('first'),
          oscillator: fastSquare,
          envelope: steadyLevel,
          level: 1,
        },
      ]),
      masterLevel: 1,
      sampleRate: SampleRate.Hz11025,
    });
    renderPlot(store);

    act(() => {
      store.dispatch(sustainSet({rowId: 'first', value: 0.5}));
    });

    expect(plottedBars()[0]).toBe('M0,25H0.25V55H0Z');
  });
});
