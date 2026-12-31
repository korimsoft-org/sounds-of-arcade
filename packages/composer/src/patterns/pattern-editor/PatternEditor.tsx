import {type RefObject, useEffect, useRef} from 'react';
import {IconButton, IconButtonColor, IconName} from 'sounds-of-arcade-ui';
import DynamicChoice from '../../dynamics/dynamic-choice/DynamicChoice.tsx';
import type {Player} from '../../playback/player.ts';
import {usePlayer} from '../../playback/player-provider/PlayerContext.ts';
import {selectPlayingPatternId} from '../../playback/selectors.ts';
import {patternDeleted} from '../../song/songSlice.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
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

// Its Play and Undo are used while a pattern is edited.
const keepsEditorOpen: string = '[data-keeps-editor-open]';

function PatternEditor(props: PatternEditorProps) {
  const {pattern, lines}: PatternEditorProps = props;
  const patternId: string = pattern.id;
  const isPlaying: boolean = useAppSelector(
    (state: AppState) => selectPlayingPatternId(state) === patternId,
  );
  const dispatch: AppDispatch = useAppDispatch();
  const player: Player = usePlayer();
  const editor: RefObject<HTMLElement | null> = useRef<HTMLElement>(null);
  const wasPlaying = useRef<boolean>(false);

  // The Stop button goes with the editor, so the pattern must not play on without it.
  useEffect(
    () => () => {
      if (wasPlaying.current) {
        player.stop();
      }
    },
    [patternId, player],
  );

  // A ref, so the effect above stops the player only when the editor goes, not when the song takes over from the pattern.
  useEffect(() => {
    wasPlaying.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    let isPressedOutside: boolean = false;

    function isOutside({target}: Event): boolean {
      return (
        target instanceof Element &&
        editor.current?.contains(target) === false &&
        target.closest(keepsEditorOpen) === null
      );
    }

    function notePress(event: PointerEvent): void {
      isPressedOutside = isOutside(event);
    }

    // On the click, not the press: a name being typed is saved in between, and a drag that ends outside closes nothing.
    function closeOnClickOutside(event: MouseEvent): void {
      if (isPressedOutside && isOutside(event)) {
        dispatch(editorClosed());
      }
    }

    // Captured, so it closes before the clicked button acts, which may open another pattern.
    window.addEventListener('pointerdown', notePress, true);
    window.addEventListener('click', closeOnClickOutside, true);
    return () => {
      window.removeEventListener('pointerdown', notePress, true);
      window.removeEventListener('click', closeOnClickOutside, true);
    };
  }, [dispatch]);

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
      ref={editor}
      className={`pattern-editor ${patternTintClass(pattern)}`}
      aria-label={`Pattern ${pattern.name}`}
    >
      <div className="editor-controls">
        <PatternNameField pattern={pattern} />
        <PatternLengthField pattern={pattern} />
        <DynamicChoice />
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
      <PatternGrid pattern={pattern} lines={lines} />
    </section>
  );
}

export default PatternEditor;
