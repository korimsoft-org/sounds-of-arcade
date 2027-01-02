import {memo} from 'react';
import BlockLane from '../../patterns/block-lane/BlockLane.tsx';
import BarNumber from '../bar-number/BarNumber.tsx';
import LineCell from '../line-cell/LineCell.tsx';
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

  return (
    <div className="bar" role="group" aria-label={`Bar ${props.bar + 1}`}>
      <BarNumber bar={props.bar} />
      <BlockLane
        bar={props.bar}
        columnsPerBar={props.columnsPerBar}
        columnsPerBeat={props.columnsPerBeat}
      />
      {props.lines.map((line: TrackLine) => (
        <div key={line.key} className="bar-line">
          {positions.map((position: number) => (
            <LineCell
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
