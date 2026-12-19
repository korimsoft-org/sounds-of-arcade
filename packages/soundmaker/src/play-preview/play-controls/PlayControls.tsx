import type {ChangeEvent} from 'react';
import Icon, {IconName} from '../../icon/Icon.tsx';
import NumberField from '../../number-field/NumberField.tsx';
import {loopPauseLimits} from '../playbackSlice.ts';
import './PlayControls.css';
import {type PlayPreviewState, usePlayPreview} from '../usePlayPreview.ts';

const PlayButtonLabel = {
  Play: 'Play',
  Stop: 'Stop',
} as const;

type PlayButtonLabel = (typeof PlayButtonLabel)[keyof typeof PlayButtonLabel];

function PlayControls() {
  const {isPlaying, isLooping, loopPause, actions}: PlayPreviewState =
    usePlayPreview();
  const playButtonLabel: PlayButtonLabel = isPlaying
    ? PlayButtonLabel.Stop
    : PlayButtonLabel.Play;

  return (
    <div className="play-controls">
      <button
        type="button"
        className="glow-button play-button"
        aria-label={playButtonLabel}
        title={playButtonLabel}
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
