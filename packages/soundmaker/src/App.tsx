import OscillatorBox from './oscillator-box/OscillatorBox.tsx';
import {
  type OscillatorBox as Box,
  useOscillatorBox,
} from './oscillator-box/useOscillatorBox.ts';
import Scope from './scope/Scope.tsx';

function App() {
  const oscillatorBox: Box = useOscillatorBox();

  return (
    <main>
      <h1>soundmaker</h1>
      <OscillatorBox
        settings={oscillatorBox.settings}
        actions={oscillatorBox.actions}
      />
      <Scope />
    </main>
  );
}

export default App;
