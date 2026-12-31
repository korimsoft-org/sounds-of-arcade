import {memo} from 'react';
import type {Dynamic} from '../../dynamics/dynamic.ts';
import {selectPickedDynamic} from '../../dynamics/selectors.ts';
import type {Player} from '../../playback/player.ts';
import {usePlayer} from '../../playback/player-provider/PlayerContext.ts';
import {selectPatternById} from '../../song/selectors.ts';
import {patternHitToggled, patternVelocitySet} from '../../song/songSlice.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import HitButton from '../../track/hit-button/HitButton.tsx';
import {
  type HitSound,
  type TrackLine,
  columnNumber,
  soundAfterToggle,
} from '../../track/track.ts';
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
  const pickedDynamic: Dynamic = useAppSelector(selectPickedDynamic);
  const dispatch: AppDispatch = useAppDispatch();
  const player: Player = usePlayer();
  const hit: PatternHit | undefined = useAppSelector(selectHit);

  function selectHit(state: AppState): PatternHit | undefined {
    const pattern: Pattern | undefined = selectPatternById(state, patternId);
    return pattern && hitInPattern(pattern, place);
  }

  function toggleHit(): void {
    dispatch(patternHitToggled({patternId, place, dynamic: pickedDynamic}));

    const placedHit: HitSound | undefined = soundAfterToggle(
      hit,
      place.key,
      pickedDynamic,
    );
    if (placedHit !== undefined) {
      player.soundPlacedHit(placedHit);
    }
  }

  return (
    <HitButton
      label={`${line.name} in the pattern, bar ${bar + 1}, sixteenth ${position + 1}`}
      rowName={line.name}
      bar={bar}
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
