import DynamicChoice from '../dynamics/dynamic-choice/DynamicChoice.tsx';
import PlayControls from '../playback/play-controls/PlayControls.tsx';
import {selectColumnsPerBeat} from '../song/selectors.ts';
import SongSettings from '../song/song-settings/SongSettings.tsx';
import LengthChoice from '../splits/length-choice/LengthChoice.tsx';
import NotesChoice from '../splits/notes-choice/NotesChoice.tsx';
import {useAppSelector} from '../store/hooks.ts';
import UndoButton from '../undo/undo-button/UndoButton.tsx';
import ZoomChoice from '../zoom/zoom-choice/ZoomChoice.tsx';
import './Toolbar.css';

function Toolbar() {
  const columnsPerBeat: number = useAppSelector(selectColumnsPerBeat);

  return (
    <div className="toolbar" data-keeps-editor-open>
      <PlayControls />
      <SongSettings />
      <DynamicChoice />
      <NotesChoice />
      <LengthChoice columnsPerBeat={columnsPerBeat} />
      <ZoomChoice />
      <UndoButton />
    </div>
  );
}

export default Toolbar;
