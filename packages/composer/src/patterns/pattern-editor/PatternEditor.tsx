import {useEffect} from 'react';
import {IconButton, IconButtonColor, IconName} from 'sounds-of-arcade-ui';
import type {Player} from '../../playback/player.ts';
import {usePlayer} from '../../playback/player-provider/PlayerContext.ts';
import {selectPlayingPatternId} from '../../playback/selectors.ts';
import {patternDeleted} from '../../song/songSlice.ts';
import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from '../../store/hooks.ts';
import type {AppDispatch, AppState, AppStore} from '../../store/store.ts';
import type {TrackLine} from '../../track/track.ts';
import {editorClosed} from '../editorSlice.ts';
import type {Pattern} from '../pattern.ts';
import PatternGrid from '../pattern-grid/PatternGrid.tsx';
import PatternLengthField from '../pattern-length-field/PatternLengthField.tsx';
import PatternNameField from '../pattern-name-field/PatternNameField.tsx';
import {patternTintClass} from '../pattern-tint.ts';
import '../pattern-tint.css';
import './PatternEditor.css';

type PatternEditorProps = {
  pattern: Pattern;
  lines: TrackLine[];
};

function PatternEditor(props: PatternEditorProps) {
  const {pattern, lines}: PatternEditorProps = props;
  const patternId: string = pattern.id;
  const isPlaying: boolean = useAppSelector(
    (state: AppState) => selectPlayingPatternId(state) === patternId,
  );
  const store: AppStore = useAppStore();
  const dispatch: AppDispatch = useAppDispatch();
  const player: Player = usePlayer();

  // The Stop button goes with the editor, so the pattern must not play on without it.
  useEffect(
    () => () => {
      if (selectPlayingPatternId(store.getState()) === patternId) {
        player.stop();
      }
    },
    [patternId, player, store],
  );

  function playOrStop(): void {
    if (isPlaying) {
      player.stop();
    } else {
      player.playPattern(patternId);
    }
  }

  function deletePattern(): void {
    dispatch(patternDeleted(patternId));
  }

  function close(): void {
    dispatch(editorClosed());
  }

  return (
    <section
      className={`pattern-editor ${patternTintClass(pattern)}`}
      aria-label={`Pattern ${pattern.name}`}
    >
      <div className="editor-controls">
        <PatternNameField key={patternId} pattern={pattern} />
        <PatternLengthField pattern={pattern} />
        <IconButton
          icon={isPlaying ? IconName.Stop : IconName.Play}
          label={isPlaying ? 'Stop pattern' : 'Play pattern'}
          color={IconButtonColor.Magenta}
          onClick={playOrStop}
        />
        <IconButton
          icon={IconName.Trashcan}
          label="Delete pattern"
          title="Delete pattern. Its blocks become ordinary hits, so the song sounds the same."
          onClick={deletePattern}
        />
        <IconButton icon={IconName.Close} label="Close" onClick={close} />
      </div>
      <PatternGrid key={patternId} pattern={pattern} lines={lines} />
    </section>
  );
}

export default PatternEditor;
