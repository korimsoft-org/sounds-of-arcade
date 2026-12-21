import './App.css';
import Channels from '../channels/Channels.tsx';
import PreviewPlayerProvider from '../preview-player/PreviewPlayerProvider.tsx';
import ResultPlot from '../result-plot/ResultPlot.tsx';

function App() {
  return (
    <PreviewPlayerProvider>
      <main className="app">
        <h1 className="app-title">soundmaker</h1>
        <div className="boxes">
          <Channels />
          <ResultPlot />
        </div>
      </main>
    </PreviewPlayerProvider>
  );
}

export default App;
