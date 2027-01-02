import {useRef} from 'react';
import {VirtualRow} from 'sounds-of-arcade-ui';
import MarkedBeats from '../../patterns/marked-beats/MarkedBeats.tsx';
import PlacementPreview from '../../patterns/placement-preview/PlacementPreview.tsx';
import {columnPointedAt} from '../../patterns/placementSlice.ts';
import PatternBlocks from '../../patterns/pattern-blocks/PatternBlocks.tsx';
import Playhead from '../../playback/playhead/Playhead.tsx';
import {selectIsPlaying} from '../../playback/selectors.ts';
import {
  selectBarCount,
  selectColumnsPerBar,
  selectColumnsPerBeat,
} from '../../song/selectors.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import Bar from '../bar/Bar.tsx';
import {cellsWide, columnWidthStyle} from '../cells-wide.ts';
import {selectZoom} from '../../zoom/selectors.ts';
import type {Zoom} from '../../zoom/zoom.ts';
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
  const zoom: Zoom = useAppSelector(selectZoom);
  const scroller = useRef<HTMLDivElement>(null);

  const dispatch: AppDispatch = useAppDispatch();

  function leaveGrid(): void {
    dispatch(columnPointedAt(null));
  }

  return (
    <div className="track-grid" style={columnWidthStyle(zoom)}>
      <div className="line-names">
        {props.lines.map((line: TrackLine) => (
          <LineName key={line.key} line={line} />
        ))}
      </div>
      <div className="track-bars" onPointerLeave={leaveGrid} onBlur={leaveGrid}>
        <VirtualRow
          scroller={scroller}
          itemCount={barCount}
          itemWidth={cellsWide(columnsPerBar)}
          zoom={zoom}
          renderItem={(bar: number) => (
            <Bar
              bar={bar}
              lines={props.lines}
              columnsPerBar={columnsPerBar}
              columnsPerBeat={columnsPerBeat}
            />
          )}
          overlay={
            <>
              <PatternBlocks />
              <PlacementPreview />
              <MarkedBeats />
              <Playhead
                selectIsRunning={selectIsPlaying}
                columnsPerBar={columnsPerBar}
                scroller={scroller}
              />
            </>
          }
        />
      </div>
    </div>
  );
}

export default TrackGrid;
