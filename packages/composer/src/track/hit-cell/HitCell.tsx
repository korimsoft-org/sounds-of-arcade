import {haveSameValues} from 'sounds-of-arcade-ui';
import type {Dynamic} from '../../dynamics/dynamic.ts';
import {selectPickedDynamic} from '../../dynamics/selectors.ts';
import type {Player} from '../../playback/player.ts';
import {usePlayer} from '../../playback/player-provider/PlayerContext.ts';
import {patternOpened} from '../../patterns/editorSlice.ts';
import {blockSelected, columnPointedAt} from '../../patterns/placementSlice.ts';
import type {PatternLook} from '../../patterns/pattern.ts';
import {selectPickedPattern} from '../../patterns/selectors.ts';
import {
  selectBlockAt,
  selectPatternLookAt,
  selectSoundingHitAt,
} from '../../song/selectors.ts';
import {blockPlaced, hitToggled, velocitySet} from '../../song/songSlice.ts';
import {NoteKind} from '../../splits/note-kind.ts';
import {selectPickedNoteKind} from '../../splits/selectors.ts';
import {useSplitInsertion} from '../../splits/use-split-insertion.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import HitButton from '../hit-button/HitButton.tsx';
import {
  type HitSound,
  type Place,
  type SongColumn,
  type TrackLine,
  soundAfterToggle,
} from '../track.ts';

type HitCellProps = {
  line: TrackLine;
  bar: number;
  position: number;
  columnsPerBeat: number;
};

function HitCell(props: HitCellProps) {
  const column: SongColumn = {bar: props.bar, position: props.position};
  const place: Place = {key: props.line.key, ...column};
  const hit: HitSound | undefined = useAppSelector((state: AppState) =>
    selectSoundingHitAt(state, place),
  );
  const pattern: PatternLook | undefined = useAppSelector(
    (state: AppState) => selectPatternLookAt(state, column),
    haveSameValues,
  );
  const pickedDynamic: Dynamic = useAppSelector(selectPickedDynamic);
  const pickedNoteKind: NoteKind = useAppSelector(selectPickedNoteKind);
  const insertSplit: (place: Place) => void = useSplitInsertion();
  const pickedPatternId: string | undefined = useAppSelector(
    (state: AppState) => selectPickedPattern(state)?.id,
  );
  const blockId: string | undefined = useAppSelector(
    (state: AppState) => selectBlockAt(state, column)?.block.id,
  );
  const dispatch: AppDispatch = useAppDispatch();
  const player: Player = usePlayer();

  function toggleHit(): void {
    dispatch(hitToggled({place, dynamic: pickedDynamic}));

    const placedHit: HitSound | undefined = soundAfterToggle(
      hit,
      place.key,
      pickedDynamic,
    );
    if (placedHit !== undefined) {
      player.soundPlacedHit(placedHit);
    }
  }

  function clickCell(): void {
    if (pickedPatternId !== undefined) {
      dispatch(blockPlaced({patternId: pickedPatternId, column}));
    } else if (blockId !== undefined) {
      dispatch(blockSelected(blockId));
    } else if (pickedNoteKind === NoteKind.Single) {
      toggleHit();
    } else {
      insertSplit(place);
    }
  }

  function openPattern(): void {
    if (pattern !== undefined && pickedPatternId === undefined) {
      dispatch(patternOpened(pattern.id));
    }
  }

  return (
    <HitButton
      label={`${props.line.name}, bar ${props.bar + 1}, sixteenth ${props.position + 1}`}
      rowName={props.line.name}
      bar={props.bar}
      position={props.position}
      columnsPerBeat={props.columnsPerBeat}
      hit={hit}
      blockPattern={pattern}
      canDrag={pickedPatternId === undefined}
      onClick={clickCell}
      onVelocitySet={velocity => dispatch(velocitySet({place, velocity}))}
      onPointAt={() => dispatch(columnPointedAt(column))}
      onDoubleClick={openPattern}
    />
  );
}

export default HitCell;
