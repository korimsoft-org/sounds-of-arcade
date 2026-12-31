import DynamicChoice from '../dynamics/dynamic-choice/DynamicChoice.tsx';
import PlayControls from '../playback/play-controls/PlayControls.tsx';
import SongSettings from '../song/song-settings/SongSettings.tsx';
import UndoButton from '../undo/undo-button/UndoButton.tsx';
import ZoomChoice from '../zoom/zoom-choice/ZoomChoice.tsx';
import './Toolbar.css';

function Toolbar() {
  return (
    <div className="toolbar" data-keeps-editor-open>
      <PlayControls />
      <SongSettings />
      <DynamicChoice />
      <ZoomChoice />
      <UndoButton />
    </div>
  );
}

export default Toolbar;
