import type {CSSProperties} from 'react';
import type {Zoom} from '../zoom/zoom.ts';

export function cellsWide(count: number): string {
  return `calc(${count} * var(--column-width))`;
}

export function columnWidthStyle(zoom: Zoom): CSSProperties {
  return {
    '--column-width': `calc(${zoom} * var(--cell-size))`,
  } as CSSProperties;
}
