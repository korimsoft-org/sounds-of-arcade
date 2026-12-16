import {roundTo} from 'korimsoft-korimath';
import type {CSSProperties} from 'react';
import {useAppSelector} from '../../store/hooks.ts';
import {selectWaveformSamples} from './selectors.ts';
import './WaveformPlot.css';

const plotSize = {width: 100, height: 80} as const;

const gridRows = 8;
const gridRowsPerUnit = 3;

const unitHeight = (plotSize.height * gridRowsPerUnit) / gridRows;

// 0.01 of the plot's 100 units is well under a pixel, and the points stay short.
const coordinateDecimals = 2;

const screenStyle: CSSProperties & {'--grid-rows': number} = {
  '--grid-rows': gridRows,
};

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

  return (
    <div className="waveform-screen" style={screenStyle}>
      <svg
        className="waveform-plot"
        role="img"
        aria-label="Two cycles of the oscillator wave"
        viewBox={`0 0 ${plotSize.width} ${plotSize.height}`}
        preserveAspectRatio="none"
      >
        <polyline
          className="waveform-trace"
          points={toPolylinePoints(samples)}
        />
      </svg>
    </div>
  );
}

export default WaveformPlot;
