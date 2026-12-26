import {Page} from 'sounds-of-arcade-ui';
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
      <Page title="soundmaker">
        <div className="boxes">
          <Channels />
          <CompressorBox />
          <ResultPlot />
        </div>
      </Page>
      <FileDropArea />
      <ReplaceDialog />
      <RefusalDialog />
    </PreviewPlayerProvider>
  );
}

export default App;
