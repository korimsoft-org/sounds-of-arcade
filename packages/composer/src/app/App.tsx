import {AppTitle, Panel} from 'sounds-of-arcade-ui';
import {drums} from '../drums/drums.ts';
import Toolbar from '../toolbar/Toolbar.tsx';
import TrackGrid from '../track/track-grid/TrackGrid.tsx';
import './App.css';

function App() {
  return (
    <main className="app">
      <AppTitle title="composer" />
      <Panel title="Drums">
        <Toolbar />
        <TrackGrid lines={drums} />
      </Panel>
    </main>
  );
}

export default App;
