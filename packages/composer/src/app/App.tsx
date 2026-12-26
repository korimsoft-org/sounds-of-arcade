import {Page, Panel} from 'sounds-of-arcade-ui';
import {drums} from '../drums/drums.ts';
import PatternPicker from '../patterns/pattern-picker/PatternPicker.tsx';
import Toolbar from '../toolbar/Toolbar.tsx';
import TrackGrid from '../track/track-grid/TrackGrid.tsx';

function App() {
  return (
    <Page title="composer">
      <Panel title="Drums">
        <Toolbar />
        <PatternPicker />
        <TrackGrid lines={drums} />
      </Panel>
    </Page>
  );
}

export default App;
