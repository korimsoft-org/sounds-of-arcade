import {flushSync} from 'react-dom';
import {type Dynamic, dynamicVelocities} from '../dynamics/dynamic.ts';
import {selectPickedDynamic} from '../dynamics/selectors.ts';
import type {Player} from '../playback/player.ts';
import {usePlayer} from '../playback/player-provider/PlayerContext.ts';
import {splitInserted} from '../song/songSlice.ts';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch, AppState} from '../store/store.ts';
import type {Place} from '../track/track.ts';
import {NoteKind, noteCounts} from './note-kind.ts';
import {
  type SplitPieceFinder,
  selectPickedNoteKind,
  selectSplitPieceFinder,
} from './selectors.ts';
import type {LinePiece} from './split.ts';

// The edit can take the focused cell off the page, and the focus with it.
export function keepFocusInLine(position: number, edit: () => void): void {
  const line: Element | null | undefined =
    document.activeElement?.closest('.bar-line');
  flushSync(edit);
  if (line && !line.contains(document.activeElement)) {
    line
      .querySelector<HTMLElement>(`[data-column="${position + 1}"]`)
      ?.focus({preventScroll: true});
  }
}

export function useSplitInsertion(): (place: Place) => void {
  const pickedNoteKind: NoteKind = useAppSelector(selectPickedNoteKind);
  const pickedDynamic: Dynamic = useAppSelector(selectPickedDynamic);
  const findSplitPiece: SplitPieceFinder | undefined = useAppSelector(
    (state: AppState) =>
      selectPickedNoteKind(state) === NoteKind.Single
        ? undefined
        : selectSplitPieceFinder(state),
  );
  const dispatch: AppDispatch = useAppDispatch();
  const player: Player = usePlayer();

  function insertSplit(place: Place): void {
    const piece: LinePiece | undefined = findSplitPiece?.(place);
    if (piece === undefined) {
      return;
    }

    keepFocusInLine(piece.position, () =>
      dispatch(
        splitInserted({
          piece,
          noteCount: noteCounts[pickedNoteKind],
          dynamic: pickedDynamic,
        }),
      ),
    );
    player.soundPlacedHit({
      key: piece.key,
      dynamic: pickedDynamic,
      velocity: dynamicVelocities[pickedDynamic],
    });
  }

  return insertSplit;
}
