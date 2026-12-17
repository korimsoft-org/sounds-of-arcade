import type {ChangeEvent} from 'react';
import './PlayControls.css';
import {type PlayPreviewState, usePlayPreview} from './usePlayPreview.ts';

function PlayControls() {
  const {playing, looping, actions}: PlayPreviewState = usePlayPreview();

  return (
    <div className="play-controls">
      <button
        type="button"
        className="play-button"
        onClick={playing ? actions.stop : actions.play}
      >
        {playing ? 'Stop' : 'Play'}
      </button>
      <label className="switch">
        <input
          type="checkbox"
          role="switch"
          checked={looping}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            actions.switchLoop(event.target.checked)
          }
        />
        Loop
      </label>
    </div>
  );
}

export default PlayControls;
