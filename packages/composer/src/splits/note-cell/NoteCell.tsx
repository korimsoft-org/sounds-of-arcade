import {inverseLinearInterpolation} from 'korimsoft-korimath';
import type {MouseEvent} from 'react';
import type {Dynamic} from '../../dynamics/dynamic.ts';
import {selectPickedDynamic} from '../../dynamics/selectors.ts';
import {columnPointedAt} from '../../patterns/placementSlice.ts';
import {selectPickedPattern} from '../../patterns/selectors.ts';
import type {Player} from '../../playback/player.ts';
import {usePlayer} from '../../playback/player-provider/PlayerContext.ts';
import {
  blockPlaced,
  splitNoteToggled,
  splitNoteVelocitySet,
  splitRemoved,
} from '../../song/songSlice.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import HitButton from '../../track/hit-button/HitButton.tsx';
import {
  type HitSound,
  type Place,
  type SongColumn,
  type TrackLine,
  soundAfterToggle,
} from '../../track/track.ts';
import {NoteKind, noteCounts} from '../note-kind.ts';
import {selectPickedNoteKind} from '../selectors.ts';
import {type Split, columnInNote, columnOfNote, soundOfNote} from '../split.ts';
import {keepFocusInLine, useSplitInsertion} from '../use-split-insertion.ts';

type NoteCellProps = {
  line: TrackLine;
  split: Split;
  noteIndex: number;
  columnsPerBeat: number;
};

function NoteCell(props: NoteCellProps) {
  const {line, split, noteIndex}: NoteCellProps = props;
  const noteNumber: number = noteIndex + 1;
  const hit: HitSound | undefined = soundOfNote(split, noteIndex);
  const noteColumn: SongColumn = {
    bar: split.bar,
    position: columnOfNote(split, noteIndex),
  };
  const pickedNoteKind: NoteKind = useAppSelector(selectPickedNoteKind);
  const pickedDynamic: Dynamic = useAppSelector(selectPickedDynamic);
  const pickedPatternId: string | undefined = useAppSelector(
    (state: AppState) => selectPickedPattern(state)?.id,
  );
  const insertSplit: (place: Place) => void = useSplitInsertion();
  const dispatch: AppDispatch = useAppDispatch();
  const player: Player = usePlayer();

  function toggleNote(): void {
    keepFocusInLine(split.position, () =>
      dispatch(
        splitNoteToggled({
          splitId: split.id,
          noteIndex,
          dynamic: pickedDynamic,
        }),
      ),
    );

    const placedHit: HitSound | undefined = soundAfterToggle(
      hit,
      split.key,
      pickedDynamic,
    );
    if (placedHit !== undefined) {
      player.soundPlacedHit(placedHit);
    }
  }

  function clickedColumn(event: MouseEvent<HTMLElement>): number {
    const isClickByKeyboard: boolean = event.detail === 0;
    if (isClickByKeyboard) {
      return noteColumn.position;
    }

    const {left, right}: DOMRect = event.currentTarget.getBoundingClientRect();
    return columnInNote(
      split,
      noteIndex,
      inverseLinearInterpolation({lower: left, upper: right}, event.clientX),
    );
  }

  function clickNote(event: MouseEvent<HTMLElement>): void {
    if (pickedPatternId !== undefined) {
      keepFocusInLine(noteColumn.position, () =>
        dispatch(blockPlaced({patternId: pickedPatternId, column: noteColumn})),
      );
    } else if (pickedNoteKind === NoteKind.Single) {
      toggleNote();
    } else if (noteCounts[pickedNoteKind] === split.notes.length) {
      keepFocusInLine(split.position, () => dispatch(splitRemoved(split.id)));
    } else {
      insertSplit({
        key: split.key,
        bar: split.bar,
        position: clickedColumn(event),
      });
    }
  }

  return (
    <HitButton
      label={`${line.name}, bar ${split.bar + 1}, sixteenth ${split.position + 1}, note ${noteNumber} of ${split.notes.length}`}
      rowName={line.name}
      bar={split.bar}
      position={split.position}
      noteNumber={noteNumber}
      columnsPerBeat={props.columnsPerBeat}
      hit={hit}
      canDrag={pickedPatternId === undefined}
      onClick={clickNote}
      onVelocitySet={velocity =>
        dispatch(splitNoteVelocitySet({splitId: split.id, noteIndex, velocity}))
      }
      onPointAt={() => dispatch(columnPointedAt(noteColumn))}
    />
  );
}

export default NoteCell;
