import type {ChangeEvent} from 'react';
import Icon, {IconName} from '../../icon/Icon.tsx';
import NumberField from '../../number-field/NumberField.tsx';
import {selectHasSamples} from '../../sound/selectors.ts';
import {useAppSelector} from '../../store/hooks.ts';
import {usePreviewPlayerActions} from '../PreviewPlayerContext.ts';
import {type Playback, loopPauseLimits} from '../playbackSlice.ts';
import {selectPlayback} from '../selectors.ts';
import type {PreviewPlayerActions} from '../usePreviewPlayer.ts';
import './PlayControls.css';

const PlayButtonLabel = {
  Play: 'Play',
  Stop: 'Stop',
} as const;

type PlayButtonLabel = (typeof PlayButtonLabel)[keyof typeof PlayButtonLabel];

// The small layout, beside an open box, has no pause field: the pause is set in the result box.
export const PlayControlsLayout = {
  Full: 'full',
  Small: 'small',
} as const;

export type PlayControlsLayout =
  (typeof PlayControlsLayout)[keyof typeof PlayControlsLayout];

type PlayControlsProps = {
  layout?: PlayControlsLayout;
};

function PlayControls(props: PlayControlsProps) {
  const {isPlaying, isLooping, loopPause}: Playback =
    useAppSelector(selectPlayback);
  const hasSamples: boolean = useAppSelector(selectHasSamples);
  const actions: PreviewPlayerActions = usePreviewPlayerActions();
  const layout: PlayControlsLayout = props.layout ?? PlayControlsLayout.Full;
  const playButtonLabel: PlayButtonLabel = isPlaying
    ? PlayButtonLabel.Stop
    : PlayButtonLabel.Play;

  function switchLoop(event: ChangeEvent<HTMLInputElement>): void {
    actions.switchLoop(event.target.checked);
  }

  return (
    <div className={`play-controls play-controls-${layout}`}>
      <button
        type="button"
        className="glow-button is-magenta play-button"
        aria-label={playButtonLabel}
        title={playButtonLabel}
        disabled={!isPlaying && !hasSamples}
        onClick={isPlaying ? actions.stop : actions.play}
      >
        <Icon name={isPlaying ? IconName.Stop : IconName.Play} />
      </button>
      <label className="switch">
        <input
          type="checkbox"
          role="switch"
          checked={isLooping}
          onChange={switchLoop}
        />
        Loop
      </label>
      {layout === PlayControlsLayout.Full && (
        <NumberField
          label="Pause (s)"
          limits={loopPauseLimits}
          step={0.01}
          value={loopPause}
          disabled={!isLooping}
          onCommit={actions.setLoopPause}
        />
      )}
    </div>
  );
}

export default PlayControls;
