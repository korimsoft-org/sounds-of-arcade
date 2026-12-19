import {roundTo} from 'korimsoft-korimath';

const plotSize = {width: 100, height: 80} as const;

export const plotViewBox: string = `0 0 ${plotSize.width} ${plotSize.height}`;

// Every plot uses the same scale, so a sample of 1 sits as high on each screen.
export const gridRows = 8;
const gridRowsPerUnit = 3;

const unitHeight: number = (plotSize.height * gridRowsPerUnit) / gridRows;

// 0.01 of the plot's 100 units is well under a pixel, and the coordinates stay short.
const coordinateDecimals = 2;

export function toPlotX(position: number, steps: number): number {
  return roundTo((plotSize.width * position) / steps, coordinateDecimals);
}

export function toPlotY(sample: number): number {
  return roundTo(plotSize.height / 2 - sample * unitHeight, coordinateDecimals);
}
