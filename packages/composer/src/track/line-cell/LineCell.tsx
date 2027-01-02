import {selectVisibleSplitAt} from '../../song/selectors.ts';
import NoteCell from '../../splits/note-cell/NoteCell.tsx';
import type {Split, SplitNote} from '../../splits/split.ts';
import {useAppSelector} from '../../store/hooks.ts';
import type {AppState} from '../../store/store.ts';
import {cellsWide} from '../cells-wide.ts';
import HitCell from '../hit-cell/HitCell.tsx';
import type {TrackLine} from '../track.ts';
import './LineCell.css';

type LineCellProps = {
  line: TrackLine;
  bar: number;
  position: number;
  columnsPerBeat: number;
};

function LineCell(props: LineCellProps) {
  const {line, bar, position, columnsPerBeat}: LineCellProps = props;
  const split: Split | undefined = useAppSelector((state: AppState) =>
    selectVisibleSplitAt(state, {key: line.key, bar, position}),
  );

  if (split === undefined) {
    return <HitCell {...props} />;
  }
  if (split.position !== position) {
    return null;
  }

  return (
    <div className="split-notes" style={{width: cellsWide(split.columnCount)}}>
      {split.notes.map((_note: SplitNote, noteIndex: number) => (
        <NoteCell
          key={noteIndex}
          line={line}
          split={split}
          noteIndex={noteIndex}
          columnsPerBeat={columnsPerBeat}
        />
      ))}
    </div>
  );
}

export default LineCell;
