import './App.css';
import OscillatorBox from '../oscillator-box/OscillatorBox.tsx';
import Scope from '../scope/Scope.tsx';

function App() {
  return (
    <main className="app">
      <h1 className="app-title">soundmaker</h1>
      <OscillatorBox />
      <Scope />
    </main>
  );
}

export default App;
