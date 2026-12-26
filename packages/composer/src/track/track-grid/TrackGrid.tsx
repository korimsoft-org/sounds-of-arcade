import {type RefObject, useRef} from 'react';
import {VirtualRow} from 'sounds-of-arcade-ui';
import Playhead from '../../playback/playhead/Playhead.tsx';
import {
  selectBarCount,
  selectColumnsPerBar,
  selectColumnsPerBeat,
} from '../../song/selectors.ts';
import {useAppSelector} from '../../store/hooks.ts';
import Bar from '../bar/Bar.tsx';
import LineName from '../line-name/LineName.tsx';
import type {TrackLine} from '../track.ts';
import './TrackGrid.css';

type TrackGridProps = {
  lines: TrackLine[];
};

function TrackGrid(props: TrackGridProps) {
  const barCount: number = useAppSelector(selectBarCount);
  const columnsPerBar: number = useAppSelector(selectColumnsPerBar);
  const columnsPerBeat: number = useAppSelector(selectColumnsPerBeat);
  const scroller: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement>(null);

  return (
    <div className="track-grid">
      <div className="line-names">
        {props.lines.map((line: TrackLine) => (
          <LineName key={line.key} line={line} />
        ))}
      </div>
      <div className="track-bars">
        <VirtualRow
          scroller={scroller}
          itemCount={barCount}
          itemWidth={`calc(${columnsPerBar} * var(--cell-size))`}
          renderItem={(bar: number) => (
            <Bar
              bar={bar}
              lines={props.lines}
              columnsPerBar={columnsPerBar}
              columnsPerBeat={columnsPerBeat}
            />
          )}
          overlay={
            <Playhead columnsPerBar={columnsPerBar} scroller={scroller} />
          }
        />
      </div>
    </div>
  );
}

export default TrackGrid;
