import {useRef} from 'react';
import {VirtualRow} from 'sounds-of-arcade-ui';
import Playhead from '../../playback/playhead/Playhead.tsx';
import {selectPlayingPatternId} from '../../playback/selectors.ts';
import {sixteenthsPerBeat} from '../../song/time-signature.ts';
import type {AppState} from '../../store/store.ts';
import {cellsWide} from '../../track/cells-wide.ts';
import LineName from '../../track/line-name/LineName.tsx';
import type {TrackLine} from '../../track/track.ts';
import {type SongSize, patternSize} from '../block.ts';
import type {Pattern} from '../pattern.ts';
import PatternCell from '../pattern-cell/PatternCell.tsx';
import './PatternGrid.css';

type PatternGridProps = {
  pattern: Pattern;
  lines: TrackLine[];
};

function PatternGrid(props: PatternGridProps) {
  const {pattern, lines}: PatternGridProps = props;
  const {columnsPerBar, barCount}: SongSize = patternSize(pattern);
  const columnsPerBeat: number = sixteenthsPerBeat(pattern.timeSignature);
  const positions: number[] = [...Array(columnsPerBar).keys()];
  const scroller = useRef<HTMLDivElement>(null);

  return (
    <div className="pattern-grid">
      <div className="pattern-line-names">
        {lines.map((line: TrackLine) => (
          <LineName key={line.key} line={line} />
        ))}
      </div>
      <div className="pattern-bars">
        <VirtualRow
          scroller={scroller}
          itemCount={barCount}
          itemWidth={cellsWide(columnsPerBar)}
          renderItem={(bar: number) =>
            lines.map((line: TrackLine) => (
              <div key={line.key} className="pattern-line">
                {positions.map((position: number) => (
                  <PatternCell
                    key={position}
                    patternId={pattern.id}
                    line={line}
                    bar={bar}
                    position={position}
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
              columnsPerBar={columnsPerBar}
              scroller={scroller}
            />
          }
        />
      </div>
    </div>
  );
}

export default PatternGrid;
