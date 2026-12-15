import Panel from '../panel/Panel.tsx';
import {useWaveform} from './useWaveform.ts';
import {plotSize} from './waveform.ts';
import './Scope.css';

function Scope() {
  const points: string = useWaveform();

  return (
    <Panel title="Scope">
      <div className="scope-screen">
        <svg
          className="scope-plot"
          role="img"
          aria-label="Two cycles of the oscillator wave"
          viewBox={`0 0 ${plotSize.width} ${plotSize.height}`}
          preserveAspectRatio="none"
        >
          <polyline className="scope-trace" points={points} />
        </svg>
      </div>
    </Panel>
  );
}

export default Scope;
