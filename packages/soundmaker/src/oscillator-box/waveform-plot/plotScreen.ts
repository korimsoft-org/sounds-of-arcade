import {roundTo} from 'korimsoft-korimath';

export const plotSize = {width: 100, height: 80} as const;

export const gridRows = 8;
const gridRowsPerUnit = 3;

const unitHeight = (plotSize.height * gridRowsPerUnit) / gridRows;

// 0.01 of the plot's 100 units is well under a pixel, and the points stay short.
const coordinateDecimals = 2;

export function toPolylinePoints(samples: number[]): string {
  const step: number = plotSize.width / (samples.length - 1);

  return samples
    .map((sample: number, index: number): string => {
      const x: number = roundTo(index * step, coordinateDecimals);
      const y: number = roundTo(
        plotSize.height / 2 - sample * unitHeight,
        coordinateDecimals,
      );

      return `${x},${y}`;
    })
    .join(' ');
}
