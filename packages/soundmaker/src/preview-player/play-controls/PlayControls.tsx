import {IconName} from '../../icon/Icon.tsx';
import IconButton, {IconButtonColor} from '../../icon-button/IconButton.tsx';
import {NumberField, Switch} from 'sounds-of-arcade-ui';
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

  return (
    <div className={`play-controls play-controls-${layout}`}>
      <IconButton
        icon={isPlaying ? IconName.Stop : IconName.Play}
        label={playButtonLabel}
        color={IconButtonColor.Magenta}
        disabled={!isPlaying && !hasSamples}
        onClick={isPlaying ? actions.stop : actions.play}
      />
      <Switch label="Loop" isOn={isLooping} onSwitch={actions.switchLoop} />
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
