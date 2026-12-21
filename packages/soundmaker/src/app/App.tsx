import type {CSSProperties} from 'react';
import './App.css';
import MixerBox from '../mixer/mixer-box/MixerBox.tsx';
import PreviewPlayerProvider from '../preview-player/PreviewPlayerProvider.tsx';
import ResultPlot from '../result-plot/ResultPlot.tsx';
import AddRowButton from '../row/add-row-button/AddRowButton.tsx';
import RowBoxes from '../row/RowBoxes.tsx';
import type {RowId} from '../row/row-id.ts';
import {selectRowIds} from '../row/selectors.ts';
import {useAppSelector} from '../store/hooks.ts';

function App() {
  const rowIds: RowId[] = useAppSelector(selectRowIds);
  // The grid needs one track for each row, between the mixer's title and its master level.
  const rowTracks: CSSProperties = {
    '--row-count': rowIds.length,
  } as CSSProperties;

  return (
    <PreviewPlayerProvider>
      <main className="app">
        <h1 className="app-title">soundmaker</h1>
        <div className="boxes">
          <div className="channels" style={rowTracks}>
            <div className="rows">
              {rowIds.map((rowId: RowId) => (
                <RowBoxes key={rowId} rowId={rowId} />
              ))}
              <AddRowButton />
            </div>
            <MixerBox />
          </div>
          <ResultPlot />
        </div>
      </main>
    </PreviewPlayerProvider>
  );
}

export default App;
