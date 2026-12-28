import {haveSameValues} from 'sounds-of-arcade-ui';
import type {Dynamic} from '../../dynamics/dynamic.ts';
import {selectPickedDynamic} from '../../dynamics/selectors.ts';
import type {Player} from '../../playback/player.ts';
import {usePlayer} from '../../playback/player-provider/PlayerContext.ts';
import {selectIsPlaying} from '../../playback/selectors.ts';
import {patternOpened} from '../../patterns/editorSlice.ts';
import {blockSelected, columnPointedAt} from '../../patterns/placementSlice.ts';
import type {LinkedBlock} from '../../patterns/block.ts';
import type {Pattern, PatternLook} from '../../patterns/pattern.ts';
import {selectPickedPattern} from '../../patterns/selectors.ts';
import {
  selectBlockAt,
  selectHitAt,
  selectPatternLookAt,
  selectSoundingHitAt,
} from '../../song/selectors.ts';
import {blockPlaced, hitToggled, velocitySet} from '../../song/songSlice.ts';
import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from '../../store/hooks.ts';
import type {AppDispatch, AppStore, AppState} from '../../store/store.ts';
import HitButton from '../hit-button/HitButton.tsx';
import type {Hit, HitSound, Place, SongColumn, TrackLine} from '../track.ts';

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
  const store: AppStore = useAppStore();
  const dispatch: AppDispatch = useAppDispatch();
  const player: Player = usePlayer();

  function toggleHit(): void {
    // Read on the click: a subscription would redraw every cell when another dynamic is picked.
    const pickedDynamic: Dynamic = selectPickedDynamic(store.getState());
    dispatch(hitToggled({place, dynamic: pickedDynamic}));

    const stateAfterClick: AppState = store.getState();
    const placedHit: Hit | undefined = selectHitAt(stateAfterClick, place);
    // While the song plays, the loop brings the hit in time.
    if (placedHit !== undefined && !selectIsPlaying(stateAfterClick)) {
      player.playDrum(placedHit.key, placedHit.velocity);
    }
  }

  function clickCell(): void {
    const state: AppState = store.getState();
    const pickedPattern: Pattern | undefined = selectPickedPattern(state);
    const linkedBlock: LinkedBlock | undefined = selectBlockAt(state, column);

    if (pickedPattern !== undefined) {
      dispatch(blockPlaced({patternId: pickedPattern.id, column}));
    } else if (linkedBlock !== undefined) {
      dispatch(blockSelected(linkedBlock.block.id));
    } else {
      toggleHit();
    }
  }

  function isNoPatternPicked(): boolean {
    return selectPickedPattern(store.getState()) === undefined;
  }

  function openPattern(): void {
    if (pattern !== undefined && isNoPatternPicked()) {
      dispatch(patternOpened(pattern.id));
    }
  }

  return (
    <HitButton
      label={`${props.line.name}, bar ${props.bar + 1}, sixteenth ${props.position + 1}`}
      position={props.position}
      columnsPerBeat={props.columnsPerBeat}
      hit={hit}
      blockPattern={pattern}
      canDrag={isNoPatternPicked}
      onClick={clickCell}
      onVelocitySet={velocity => dispatch(velocitySet({place, velocity}))}
      onPointAt={() => dispatch(columnPointedAt(column))}
      onDoubleClick={openPattern}
    />
  );
}

export default HitCell;
