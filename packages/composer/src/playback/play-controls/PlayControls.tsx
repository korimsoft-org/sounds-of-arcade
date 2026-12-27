import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import type {Player} from '../player.ts';
import {LoopMode, loopModeToggled} from '../playbackSlice.ts';
import {usePlayer} from '../player-provider/PlayerContext.ts';
import {
  selectIsPlaying,
  selectIsSoundMissing,
  selectLoopMode,
} from '../selectors.ts';
import './PlayControls.css';

type LoopButton = {
  mode: LoopMode;
  label: string;
  title: string;
};

const loopButtons: LoopButton[] = [
  {
    mode: LoopMode.Song,
    label: 'Loop song',
    title: 'Repeat the whole song',
  },
  {
    mode: LoopMode.Bars,
    label: 'Loop bars',
    title:
      'Repeat the marked bars: drag over the bar numbers, or click one and Shift-click another',
  },
];

function PlayControls() {
  const isPlaying: boolean = useAppSelector(selectIsPlaying);
  const loopMode: LoopMode = useAppSelector(selectLoopMode);
  const isSoundMissing: boolean = useAppSelector(selectIsSoundMissing);
  const dispatch: AppDispatch = useAppDispatch();
  const player: Player = usePlayer();

  function toggleLoop(mode: LoopMode): void {
    dispatch(loopModeToggled(mode));
  }

  return (
    <div className="play-controls">
      <button
        type="button"
        className="glow-button is-magenta play-button"
        onClick={isPlaying ? player.stop : player.play}
      >
        {isPlaying ? 'Stop' : 'Play'}
      </button>
      {loopButtons.map(({mode, label, title}: LoopButton) => (
        <button
          key={mode}
          type="button"
          className="glow-button is-toggle"
          title={title}
          aria-pressed={loopMode === mode}
          onClick={() => toggleLoop(mode)}
        >
          {label}
        </button>
      ))}
      {isSoundMissing && (
        <span className="missing-sound" role="alert">
          The drum sounds could not be loaded. Press Play to try again.
        </span>
      )}
    </div>
  );
}

export default PlayControls;
