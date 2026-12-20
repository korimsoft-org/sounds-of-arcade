import './App.css';
import EnvelopeBox from '../envelope-box/EnvelopeBox.tsx';
import OscillatorBox from '../oscillator-box/OscillatorBox.tsx';
import PitchBox from '../pitch-box/PitchBox.tsx';
import ResultPlot from '../result-plot/ResultPlot.tsx';

function App() {
  return (
    <main className="app">
      <h1 className="app-title">soundmaker</h1>
      <div className="boxes">
        <OscillatorBox />
        <PitchBox />
        <EnvelopeBox />
        <ResultPlot />
      </div>
    </main>
  );
}

export default App;
