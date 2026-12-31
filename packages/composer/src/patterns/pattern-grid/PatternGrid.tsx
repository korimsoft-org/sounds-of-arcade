import {useRef} from 'react';
import {VirtualRow} from 'sounds-of-arcade-ui';
import Playhead from '../../playback/playhead/Playhead.tsx';
import {selectPlayingPatternId} from '../../playback/selectors.ts';
import {
  sixteenthsPerBar,
  sixteenthsPerBeat,
} from '../../song/time-signature.ts';
import {useAppSelector} from '../../store/hooks.ts';
import type {AppState} from '../../store/store.ts';
import {cellsWide, columnWidthStyle} from '../../track/cells-wide.ts';
import LineName from '../../track/line-name/LineName.tsx';
import {type TrackLine, columnNumber, songColumnAt} from '../../track/track.ts';
import {selectZoom} from '../../zoom/selectors.ts';
import type {Zoom} from '../../zoom/zoom.ts';
import type {Pattern} from '../pattern.ts';
import PatternCell from '../pattern-cell/PatternCell.tsx';
import './PatternGrid.css';

type PatternGridProps = {
  pattern: Pattern;
  lines: TrackLine[];
};

function PatternGrid(props: PatternGridProps) {
  const {pattern, lines}: PatternGridProps = props;
  const columnsPerBar: number = sixteenthsPerBar(pattern.timeSignature);
  const columnsPerBeat: number = sixteenthsPerBeat(pattern.timeSignature);
  const positions: number[] = [...Array(columnsPerBeat).keys()];
  const zoom: Zoom = useAppSelector(selectZoom);
  const scroller = useRef<HTMLDivElement>(null);

  return (
    <div className="pattern-grid" style={columnWidthStyle(zoom)}>
      <div className="pattern-line-names">
        {lines.map((line: TrackLine) => (
          <LineName key={line.key} line={line} />
        ))}
      </div>
      <div className="pattern-bars">
        <VirtualRow
          scroller={scroller}
          itemCount={pattern.beatCount}
          itemWidth={cellsWide(columnsPerBeat)}
          zoom={zoom}
          renderItem={(beat: number) =>
            lines.map((line: TrackLine) => (
              <div key={line.key} className="pattern-line">
                {positions.map((position: number) => (
                  <PatternCell
                    key={position}
                    patternId={pattern.id}
                    line={line}
                    {...songColumnAt(
                      columnNumber({bar: beat, position}, columnsPerBeat),
                      columnsPerBar,
                    )}
                    columnsPerBar={columnsPerBar}
                    columnsPerBeat={columnsPerBeat}
                  />
                ))}
              </div>
            ))
          }
          overlay={
            <Playhead
              selectIsRunning={(state: AppState) =>
                selectPlayingPatternId(state) === pattern.id
              }
              columnsPerBar={columnsPerBeat}
              scroller={scroller}
            />
          }
        />
      </div>
    </div>
  );
}

export default PatternGrid;
