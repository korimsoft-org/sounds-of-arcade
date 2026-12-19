import {roundTo} from 'korimsoft-korimath';
import type {Wave} from 'sounds-of-arcade-synth';
import PlotScreen from '../../plot-screen/PlotScreen.tsx';
import {useAppSelector} from '../../store/hooks.ts';
import {selectWave, selectWaveformSamples} from './selectors.ts';
import {waveformLabel} from './waveform.ts';
import './WaveformPlot.css';

const plotSize = {width: 100, height: 80} as const;

const gridRows = 8;
const gridRowsPerUnit = 3;

const unitHeight = (plotSize.height * gridRowsPerUnit) / gridRows;

// 0.01 of the plot's 100 units is well under a pixel, and the points stay short.
const coordinateDecimals = 2;

function toPolylinePoints(samples: number[]): string {
  const step: number = plotSize.width / (samples.length - 1);

  return samples
    .map((sample: number, index: number): string => {
      const x: number = roundTo(index * step, coordinateDecimals);
      const y: number = roundTo(
        plotSize.height / 2 - sample * unitHeight,
        coordinateDecimals,
      );

      return `${x},${y}`;
    })
    .join(' ');
}

function WaveformPlot() {
  const samples: number[] = useAppSelector(selectWaveformSamples);
  const wave: Wave = useAppSelector(selectWave);

  return (
    <PlotScreen gridRows={gridRows} className="waveform-screen">
      <svg
        role="img"
        aria-label={waveformLabel(wave)}
        viewBox={`0 0 ${plotSize.width} ${plotSize.height}`}
        preserveAspectRatio="none"
      >
        <polyline
          className="waveform-trace"
          points={toPolylinePoints(samples)}
        />
      </svg>
    </PlotScreen>
  );
}

export default WaveformPlot;
