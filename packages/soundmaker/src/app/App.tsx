import './App.css';
import PreviewPlayerProvider from '../preview-player/PreviewPlayerProvider.tsx';
import ResultPlot from '../result-plot/ResultPlot.tsx';
import RowBoxes from '../row/RowBoxes.tsx';
import type {RowId} from '../row/row-id.ts';
import {selectRowIds} from '../row/selectors.ts';
import {useAppSelector} from '../store/hooks.ts';

function App() {
  const rowIds: RowId[] = useAppSelector(selectRowIds);

  return (
    <PreviewPlayerProvider>
      <main className="app">
        <h1 className="app-title">soundmaker</h1>
        <div className="boxes">
          <div className="rows">
            {rowIds.map((rowId: RowId) => (
              <RowBoxes key={rowId} rowId={rowId} />
            ))}
          </div>
          <ResultPlot />
        </div>
      </main>
    </PreviewPlayerProvider>
  );
}

export default App;
