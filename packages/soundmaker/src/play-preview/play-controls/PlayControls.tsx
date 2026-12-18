import type {ChangeEvent} from 'react';
import Icon, {IconName} from '../../icon/Icon.tsx';
import NumberField from '../../number-field/NumberField.tsx';
import {loopPauseLimits} from '../playbackSlice.ts';
import './PlayControls.css';
import {type PlayPreviewState, usePlayPreview} from '../usePlayPreview.ts';

function PlayControls() {
  const {isPlaying, isLooping, loopPause, actions}: PlayPreviewState =
    usePlayPreview();

  return (
    <div className="play-controls">
      <button
        type="button"
        className="play-button"
        aria-label={isPlaying ? 'Stop' : 'Play'}
        title={isPlaying ? 'Stop' : 'Play'}
        onClick={isPlaying ? actions.stop : actions.play}
      >
        <Icon name={isPlaying ? IconName.Stop : IconName.Play} />
      </button>
      <label className="switch">
        <input
          type="checkbox"
          role="switch"
          checked={isLooping}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            actions.switchLoop(event.target.checked)
          }
        />
        Loop
      </label>
      <NumberField
        label="Pause (s)"
        limits={loopPauseLimits}
        step={0.01}
        value={loopPause}
        disabled={!isLooping}
        onCommit={actions.setLoopPause}
      />
    </div>
  );
}

export default PlayControls;
