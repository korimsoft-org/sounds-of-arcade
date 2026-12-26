import {
  type CSSProperties,
  type RefObject,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  selectBarCount,
  selectColumnsPerBar,
  selectColumnsPerBeat,
} from '../../song/selectors.ts';
import {useAppSelector} from '../../store/hooks.ts';
import Bar from '../bar/Bar.tsx';
import type {TrackLine} from '../track.ts';
import {type BarRange, barsInView} from './bars-in-view.ts';
import './TrackGrid.css';

type TrackGridProps = {
  lines: TrackLine[];
};

const noBars: BarRange = {first: 0, last: -1};

function TrackGrid(props: TrackGridProps) {
  const barCount: number = useAppSelector(selectBarCount);
  const columnsPerBar: number = useAppSelector(selectColumnsPerBar);
  const columnsPerBeat: number = useAppSelector(selectColumnsPerBeat);
  const scroller: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement>(null);
  const barsBox: RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement>(null);
  const [drawnBars, setDrawnBars] = useState<BarRange>(noBars);

  // A song of 128 bars has over 12,000 cells, too many to draw at once: only the bars in view are.
  const drawBarsInView = useCallback((): void => {
    if (scroller.current === null || barsBox.current === null) {
      return;
    }
    const range: BarRange = barsInView(
      {
        scrollLeft: scroller.current.scrollLeft,
        viewWidth: scroller.current.clientWidth,
        barsWidth: barsBox.current.offsetWidth,
      },
      barCount,
    );
    setDrawnBars((drawn: BarRange) =>
      drawn.first === range.first && drawn.last === range.last ? drawn : range,
    );
  }, [barCount]);

  useLayoutEffect(() => {
    drawBarsInView();
    window.addEventListener('resize', drawBarsInView);
    return () => window.removeEventListener('resize', drawBarsInView);
  }, [drawBarsInView, columnsPerBar]);

  const bars: number[] = [...Array(barCount).keys()].slice(
    drawnBars.first,
    drawnBars.last + 1,
  );

  return (
    <div
      className="track-grid"
      style={
        {
          '--bars': barCount,
          '--columns': columnsPerBar,
          '--lines': props.lines.length,
        } as CSSProperties
      }
    >
      <div className="line-names">
        {props.lines.map((line: TrackLine) => (
          <div key={line.key} className="line-name">
            {line.name}
          </div>
        ))}
      </div>
      <div className="bars-scroller" ref={scroller} onScroll={drawBarsInView}>
        <div className="bars" ref={barsBox}>
          {bars.map((bar: number) => (
            <Bar
              key={bar}
              bar={bar}
              lines={props.lines}
              columnsPerBar={columnsPerBar}
              columnsPerBeat={columnsPerBeat}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default TrackGrid;
