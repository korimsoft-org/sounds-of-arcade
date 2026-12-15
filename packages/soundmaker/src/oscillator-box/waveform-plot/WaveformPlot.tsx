import {useWaveform} from './useWaveform.ts';
import {plotSize} from './waveform.ts';
import './WaveformPlot.css';

function WaveformPlot() {
  const points: string = useWaveform();

  return (
    <div className="waveform-screen">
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
