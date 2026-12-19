import type {Wave} from 'sounds-of-arcade-synth';
import PlotScreen from '../../plot-screen/PlotScreen.tsx';
import {
  gridRows,
  plotViewBox,
  toPlotX,
  toPlotY,
} from '../../plot-screen/plot-scale.ts';
import {useAppSelector} from '../../store/hooks.ts';
import {selectWave, selectWaveformSamples} from './selectors.ts';
import {waveformLabel} from './waveform.ts';
import './WaveformPlot.css';

function toPolylinePoints(samples: number[]): string {
  return samples
    .map(
      (sample: number, index: number): string =>
        `${toPlotX(index, samples.length - 1)},${toPlotY(sample)}`,
    )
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
        viewBox={plotViewBox}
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
