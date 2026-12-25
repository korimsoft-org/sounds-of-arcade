import {AppTitle} from 'sounds-of-arcade-ui';
import './App.css';
import Channels from '../channels/Channels.tsx';
import CompressorBox from '../compressor-box/CompressorBox.tsx';
import FileDropArea from '../open-sound/file-drop-area/FileDropArea.tsx';
import RefusalDialog from '../open-sound/refusal-dialog/RefusalDialog.tsx';
import ReplaceDialog from '../open-sound/replace-dialog/ReplaceDialog.tsx';
import PreviewPlayerProvider from '../preview-player/PreviewPlayerProvider.tsx';
import ResultPlot from '../result-plot/ResultPlot.tsx';

function App() {
  return (
    <PreviewPlayerProvider>
      <main className="app">
        <AppTitle title="soundmaker" />
        <div className="boxes">
          <Channels />
          <CompressorBox />
          <ResultPlot />
        </div>
      </main>
      <FileDropArea />
      <ReplaceDialog />
      <RefusalDialog />
    </PreviewPlayerProvider>
  );
}

export default App;
