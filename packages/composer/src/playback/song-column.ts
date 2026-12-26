// The bar and the position, in sixteenth notes from the start of the bar, count from 0.
export type SongColumn = {
  bar: number;
  position: number;
};

export type BarRange = {
  first: number;
  last: number;
};

export type SongRoute = {
  columnsPerBar: number;
  barCount: number;
  // The bars that repeat, or null to stop at the end of the song.
  repeatedBars: BarRange | null;
};

function barAfter(bar: number, route: SongRoute): number | null {
  const {barCount, repeatedBars}: SongRoute = route;

  if (repeatedBars === null) {
    return bar + 1 < barCount ? bar + 1 : null;
  }
  return bar >= repeatedBars.first && bar < repeatedBars.last
    ? bar + 1
    : repeatedBars.first;
}

export function columnAfter(
  column: SongColumn,
  route: SongRoute,
): SongColumn | null {
  const isInSong: boolean = column.bar < route.barCount;
  if (isInSong && column.position + 1 < route.columnsPerBar) {
    return {bar: column.bar, position: column.position + 1};
  }

  const nextBar: number | null = barAfter(column.bar, route);
  return nextBar === null ? null : {bar: nextBar, position: 0};
}
