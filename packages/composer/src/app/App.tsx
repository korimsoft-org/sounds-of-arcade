import {Page, Panel} from 'sounds-of-arcade-ui';
import PatternActions from '../patterns/pattern-actions/PatternActions.tsx';
import PatternStrip from '../patterns/pattern-strip/PatternStrip.tsx';
import {drums} from '../drums/drums.ts';
import Toolbar from '../toolbar/Toolbar.tsx';
import TrackGrid from '../track/track-grid/TrackGrid.tsx';

function App() {
  return (
    <Page title="composer">
      <Panel title="Drums">
        <Toolbar />
        <PatternStrip lines={drums} />
        <PatternActions />
        <TrackGrid lines={drums} />
      </Panel>
    </Page>
  );
}

export default App;
