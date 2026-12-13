import './App.css';
import OscillatorBox from '../oscillator-box/OscillatorBox.tsx';
import {
  type OscillatorBoxState,
  useOscillatorBox,
} from '../oscillator-box/useOscillatorBox.ts';
import Scope from '../scope/Scope.tsx';

function App() {
  const oscillatorBox: OscillatorBoxState = useOscillatorBox();

  return (
    <main className="app">
      <h1 className="app-title">soundmaker</h1>
      <OscillatorBox
        settings={oscillatorBox.settings}
        actions={oscillatorBox.actions}
      />
      <Scope />
    </main>
  );
}

export default App;
