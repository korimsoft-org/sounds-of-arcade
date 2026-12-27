import {Panel} from 'sounds-of-arcade-ui';
import PlayControls from '../preview-player/play-controls/PlayControls.tsx';
import PlotScreen from '../plot-screen/PlotScreen.tsx';
import {
  gridRows,
  plotViewBox,
  toPlotX,
  toPlotY,
} from '../plot-screen/plot-scale.ts';
import ExportControls from '../save-export/export-controls/ExportControls.tsx';
import OpenButton from '../open-sound/open-button/OpenButton.tsx';
import SampleRateChoice from '../sound/sample-rate-choice/SampleRateChoice.tsx';
import {selectRenderedSound} from '../sound/selectors.ts';
import {useAppSelector} from '../store/hooks.ts';
import {type Slice, toBand} from './band.ts';
import './ResultPlot.css';

// One bar for every quarter unit of the plot's width of 100.
const maxSliceCount = 400;

// Two paths, as each has one colour: the clipped bars and the clean ones.
function isClipped(slice: Slice): boolean {
  return slice.isClipped;
}

function isClean(slice: Slice): boolean {
  return !slice.isClipped;
}

function toBars(band: Slice[], isDrawn: (slice: Slice) => boolean): string {
  return band
    .map((slice: Slice, index: number): string => {
      if (!isDrawn(slice)) {
        return '';
      }

      const left: number = toPlotX(index, band.length);
      const right: number = toPlotX(index + 1, band.length);

      return `M${left},${toPlotY(slice.highest)}H${right}V${toPlotY(slice.lowest)}H${left}Z`;
    })
    .join('');
}

function ResultPlot() {
  const samples: Float32Array = useAppSelector(selectRenderedSound);
  const band: Slice[] = toBand(samples, maxSliceCount);

  return (
    <Panel title="Result" className="result-box">
      <PlotScreen gridRows={gridRows}>
        <svg
          role="img"
          aria-label="The whole sound, as it is played and exported"
          viewBox={plotViewBox}
          preserveAspectRatio="none"
        >
          <path className="result-band" d={toBars(band, isClean)} />
          <path
            className="result-band result-band-clipped"
            d={toBars(band, isClipped)}
          />
        </svg>
      </PlotScreen>
      <SampleRateChoice />
      <div className="result-controls">
        <PlayControls />
        <div className="file-controls">
          <OpenButton />
          <ExportControls />
        </div>
      </div>
    </Panel>
  );
}

export default ResultPlot;
