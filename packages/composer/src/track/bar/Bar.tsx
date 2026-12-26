import {type CSSProperties, memo} from 'react';
import HitCell from '../hit-cell/HitCell.tsx';
import type {TrackLine} from '../track.ts';
import './Bar.css';

type BarProps = {
  bar: number;
  lines: TrackLine[];
  columnsPerBar: number;
  columnsPerBeat: number;
};

function Bar(props: BarProps) {
  const positions: number[] = [...Array(props.columnsPerBar).keys()];
  const barNumber: number = props.bar + 1;

  return (
    <div
      className="bar"
      role="group"
      aria-label={`Bar ${barNumber}`}
      style={{'--bar': props.bar} as CSSProperties}
    >
      <div className="bar-number">{barNumber}</div>
      {props.lines.map((line: TrackLine) => (
        <div key={line.key} className="bar-line">
          {positions.map((position: number) => (
            <HitCell
              key={position}
              line={line}
              bar={props.bar}
              position={position}
              columnsPerBeat={props.columnsPerBeat}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// Scrolling changes which bars are drawn, not the bars themselves.
export default memo(Bar);
