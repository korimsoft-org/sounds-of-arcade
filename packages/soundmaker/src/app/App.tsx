import {Page} from 'sounds-of-arcade-ui';
import './App.css';
import Channels from '../channels/Channels.tsx';
import CompressorBox from '../compressor-box/CompressorBox.tsx';
import FileDropArea from '../open-sound/file-drop-area/FileDropArea.tsx';
import RefusalDialog from '../open-sound/refusal-dialog/RefusalDialog.tsx';
import ReplaceDialog from '../open-sound/replace-dialog/ReplaceDialog.tsx';
import PreviewPlayerProvider from '../preview-player/PreviewPlayerProvider.tsx';
import ResultPlot from '../result-plot/ResultPlot.tsx';
import Toolbox from '../toolbox/Toolbox.tsx';

function App() {
  return (
    <PreviewPlayerProvider>
      <Page title="soundmaker">
        <Toolbox />
        <div className="boxes">
          <Channels />
          <div className="output-boxes">
            <CompressorBox />
            <ResultPlot />
          </div>
        </div>
      </Page>
      <FileDropArea />
      <ReplaceDialog />
      <RefusalDialog />
    </PreviewPlayerProvider>
  );
}

export default App;
