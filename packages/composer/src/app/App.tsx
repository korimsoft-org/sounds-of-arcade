import {Page, Panel} from 'sounds-of-arcade-ui';
import PatternActions from '../patterns/pattern-actions/PatternActions.tsx';
import PatternEditor from '../patterns/pattern-editor/PatternEditor.tsx';
import type {Pattern} from '../patterns/pattern.ts';
import {selectOpenPattern} from '../patterns/selectors.ts';
import {useAppSelector} from '../store/hooks.ts';
import {drums} from '../drums/drums.ts';
import PatternPicker from '../patterns/pattern-picker/PatternPicker.tsx';
import Toolbar from '../toolbar/Toolbar.tsx';
import TrackGrid from '../track/track-grid/TrackGrid.tsx';

function App() {
  const openPattern: Pattern | undefined = useAppSelector(selectOpenPattern);

  return (
    <Page
      title="composer"
      overlay={
        openPattern && (
          <PatternEditor
            key={openPattern.id}
            pattern={openPattern}
            lines={drums}
          />
        )
      }
    >
      <Panel title="Drums">
        <Toolbar />
        <PatternPicker />
        <PatternActions />
        <TrackGrid lines={drums} />
      </Panel>
    </Page>
  );
}

export default App;
