import {VirtualRow} from 'sounds-of-arcade-ui';
import {
  selectBarCount,
  selectColumnsPerBar,
  selectColumnsPerBeat,
} from '../../song/selectors.ts';
import {useAppSelector} from '../../store/hooks.ts';
import Bar from '../bar/Bar.tsx';
import type {TrackLine} from '../track.ts';
import './TrackGrid.css';

type TrackGridProps = {
  lines: TrackLine[];
};

function TrackGrid(props: TrackGridProps) {
  const barCount: number = useAppSelector(selectBarCount);
  const columnsPerBar: number = useAppSelector(selectColumnsPerBar);
  const columnsPerBeat: number = useAppSelector(selectColumnsPerBeat);

  return (
    <div className="track-grid">
      <div className="line-names">
        {props.lines.map((line: TrackLine) => (
          <div key={line.key} className="line-name">
            {line.name}
          </div>
        ))}
      </div>
      <div className="track-bars">
        <VirtualRow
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
        />
      </div>
    </div>
  );
}

export default TrackGrid;
