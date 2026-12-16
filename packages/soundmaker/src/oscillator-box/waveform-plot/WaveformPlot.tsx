import type {CSSProperties} from 'react';
import {useAppSelector} from '../../store/hooks.ts';
import {selectWaveformPoints} from './selectors.ts';
import {gridRows, plotSize} from './plotScreen.ts';
import './WaveformPlot.css';

const screenStyle: CSSProperties & {'--grid-rows': number} = {
  '--grid-rows': gridRows,
};

function WaveformPlot() {
  const points: string = useAppSelector(selectWaveformPoints);

  return (
    <div className="waveform-screen" style={screenStyle}>
      <svg
        className="waveform-plot"
        role="img"
        aria-label="Two cycles of the oscillator wave"
        viewBox={`0 0 ${plotSize.width} ${plotSize.height}`}
        preserveAspectRatio="none"
      >
        <polyline className="waveform-trace" points={points} />
      </svg>
    </div>
  );
}

export default WaveformPlot;
