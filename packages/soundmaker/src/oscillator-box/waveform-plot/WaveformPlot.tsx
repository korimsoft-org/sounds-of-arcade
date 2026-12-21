import type {Wave} from 'sounds-of-arcade-synth';
import type {RowId} from '../../row/row-id.ts';
import PlotScreen from '../../plot-screen/PlotScreen.tsx';
import {
  gridRows,
  plotViewBox,
  toPlotX,
  toPlotY,
} from '../../plot-screen/plot-scale.ts';
import {useAppSelector} from '../../store/hooks.ts';
import type {RootState} from '../../store/store.ts';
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

type WaveformPlotProps = {
  rowId: RowId;
};

function WaveformPlot(props: WaveformPlotProps) {
  const samples: number[] = useAppSelector((state: RootState) =>
    selectWaveformSamples(state, props.rowId),
  );
  const wave: Wave | undefined = useAppSelector((state: RootState) =>
    selectWave(state, props.rowId),
  );

  if (wave === undefined) {
    return null;
  }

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
