import './App.css';
import CompactBox from '../compact-box/CompactBox.tsx';
import {BoxName} from '../compact-box/openBoxSlice.ts';
import EnvelopeBox from '../envelope-box/EnvelopeBox.tsx';
import {selectEnvelopeSummary} from '../envelope-box/selectors.ts';
import OscillatorBox from '../oscillator-box/OscillatorBox.tsx';
import {selectOscillatorSummary} from '../oscillator-box/selectors.ts';
import WaveformPlot from '../oscillator-box/waveform-plot/WaveformPlot.tsx';
import PreviewPlayerProvider from '../preview-player/PreviewPlayerProvider.tsx';
import PitchBox from '../pitch-box/PitchBox.tsx';
import {selectPitchSummary} from '../pitch-box/selectors.ts';
import ResultPlot from '../result-plot/ResultPlot.tsx';

function App() {
  return (
    <PreviewPlayerProvider>
      <main className="app">
        <h1 className="app-title">soundmaker</h1>
        <div className="boxes">
          <div className="compact-boxes">
            <CompactBox
              box={BoxName.Oscillator}
              title="Oscillator"
              selectSummary={selectOscillatorSummary}
              picture={<WaveformPlot />}
            >
              <OscillatorBox />
            </CompactBox>
            <CompactBox
              box={BoxName.Pitch}
              title="Pitch"
              selectSummary={selectPitchSummary}
            >
              <PitchBox />
            </CompactBox>
            <CompactBox
              box={BoxName.Envelope}
              title="Envelope"
              selectSummary={selectEnvelopeSummary}
            >
              <EnvelopeBox />
            </CompactBox>
          </div>
          <ResultPlot />
        </div>
      </main>
    </PreviewPlayerProvider>
  );
}

export default App;
