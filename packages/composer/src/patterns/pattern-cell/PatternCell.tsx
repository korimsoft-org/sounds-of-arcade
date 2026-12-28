import {memo} from 'react';
import type {Dynamic} from '../../dynamics/dynamic.ts';
import {selectPickedDynamic} from '../../dynamics/selectors.ts';
import type {Player} from '../../playback/player.ts';
import {usePlayer} from '../../playback/player-provider/PlayerContext.ts';
import {selectIsAnythingPlaying} from '../../playback/selectors.ts';
import {selectPatternById} from '../../song/selectors.ts';
import {patternHitToggled, patternVelocitySet} from '../../song/songSlice.ts';
import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from '../../store/hooks.ts';
import type {AppDispatch, AppState, AppStore} from '../../store/store.ts';
import HitButton from '../../track/hit-button/HitButton.tsx';
import {type TrackLine, columnNumber} from '../../track/track.ts';
import {
  type Pattern,
  type PatternHit,
  type PatternPlace,
  hitInPattern,
} from '../pattern.ts';

type PatternCellProps = {
  patternId: string;
  line: TrackLine;
  bar: number;
  position: number;
  columnsPerBar: number;
  columnsPerBeat: number;
};

function PatternCell(props: PatternCellProps) {
  const {patternId, line, bar, position}: PatternCellProps = props;
  const place: PatternPlace = {
    key: line.key,
    column: columnNumber({bar, position}, props.columnsPerBar),
  };
  const store: AppStore = useAppStore();
  const dispatch: AppDispatch = useAppDispatch();
  const player: Player = usePlayer();
  const hit: PatternHit | undefined = useAppSelector(selectHit);

  function selectHit(state: AppState): PatternHit | undefined {
    const pattern: Pattern | undefined = selectPatternById(state, patternId);
    return pattern && hitInPattern(pattern, place);
  }

  function toggleHit(): void {
    const dynamic: Dynamic = selectPickedDynamic(store.getState());
    dispatch(patternHitToggled({patternId, place, dynamic}));

    const stateAfterClick: AppState = store.getState();
    const placedHit: PatternHit | undefined = selectHit(stateAfterClick);
    if (placedHit !== undefined && !selectIsAnythingPlaying(stateAfterClick)) {
      player.playDrum(placedHit.key, placedHit.velocity);
    }
  }

  return (
    <HitButton
      label={`${line.name} in the pattern, bar ${bar + 1}, sixteenth ${position + 1}`}
      position={position}
      columnsPerBeat={props.columnsPerBeat}
      hit={hit}
      onClick={toggleHit}
      onVelocitySet={velocity =>
        dispatch(patternVelocitySet({patternId, place, velocity}))
      }
    />
  );
}

// An edit makes a new pattern, which draws the grid again, but only the cell of the edited hit changes.
export default memo(PatternCell);
