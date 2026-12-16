import './App.css';
import EnvelopeBox from '../envelope-box/EnvelopeBox.tsx';
import OscillatorBox from '../oscillator-box/OscillatorBox.tsx';

function App() {
  return (
    <main className="app">
      <h1 className="app-title">soundmaker</h1>
      <div className="boxes">
        <OscillatorBox />
        <EnvelopeBox />
      </div>
    </main>
  );
}

export default App;
