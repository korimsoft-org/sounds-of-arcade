import {roundTo} from 'korimsoft-korimath';
import Panel from '../panel/Panel.tsx';
import PlayControls from '../play-preview/play-controls/PlayControls.tsx';
import PlotScreen from '../plot-screen/PlotScreen.tsx';
import ExportControls from '../save-export/export-controls/ExportControls.tsx';
import {selectRenderedSound} from '../sound/selectors.ts';
import {useAppSelector} from '../store/hooks.ts';
import {type Slice, toBand} from './band.ts';
import './ResultPlot.css';

const plotSize = {width: 100, height: 80} as const;

// The same scale as the waveform plot, so a sample of 1 sits as high on both screens.
const gridRows = 8;
const gridRowsPerUnit = 3;

const unitHeight = (plotSize.height * gridRowsPerUnit) / gridRows;

// One bar for every quarter unit of the plot's width of 100.
const maxSliceCount = 400;

const coordinateDecimals = 2;

function toY(sample: number): number {
  return roundTo(plotSize.height / 2 - sample * unitHeight, coordinateDecimals);
}

function toBars(band: Slice[]): string {
  const width: number = plotSize.width / band.length;

  return band
    .map((slice: Slice, index: number): string => {
      const left: number = roundTo(index * width, coordinateDecimals);
      const right: number = roundTo((index + 1) * width, coordinateDecimals);

      return `M${left},${toY(slice.highest)}H${right}V${toY(slice.lowest)}H${left}Z`;
    })
    .join('');
}

function ResultPlot() {
  const samples: Float32Array = useAppSelector(selectRenderedSound);

  return (
    <Panel title="Result">
      <PlotScreen gridRows={gridRows}>
        <svg
          role="img"
          aria-label="The whole sound, as it is played and exported"
          viewBox={`0 0 ${plotSize.width} ${plotSize.height}`}
          preserveAspectRatio="none"
        >
          <path
            className="result-band"
            d={toBars(toBand(samples, maxSliceCount))}
          />
        </svg>
      </PlotScreen>
      <div className="result-controls">
        <PlayControls />
        <ExportControls />
      </div>
    </Panel>
  );
}

export default ResultPlot;
