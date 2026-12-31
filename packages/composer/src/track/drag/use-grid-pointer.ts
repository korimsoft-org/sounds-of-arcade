import {useEffect, useRef} from 'react';
import type {Point} from 'korimsoft-korimath';
import {haveSameValues} from 'sounds-of-arcade-ui';
import type {SongSize} from '../../patterns/block.ts';
import {selectSongSize} from '../../song/selectors.ts';
import {useAppSelector} from '../../store/hooks.ts';
import type {SongColumn} from '../track.ts';
import {type GridView, columnAt, edgeScrollDirection} from './grid-view.ts';

export type GridPointer = {
  columnUnder: (pointer: Point) => SongColumn | null;
  follow: (pointer: Point) => SongColumn | null;
  letGo: () => void;
};

const scrollPixelsPerSecond: number = 600;
const millisecondsPerSecond: number = 1000;

function trackScroller(): Element | null {
  return document.querySelector('.track-grid .virtual-row');
}

function viewOf(scroller: Element | null): GridView | null {
  const row: Element | null | undefined =
    scroller?.querySelector('.virtual-row-items');
  return scroller && row
    ? {
        scroller: scroller.getBoundingClientRect(),
        row: row.getBoundingClientRect(),
      }
    : null;
}

export function useGridPointer(
  onPointAt: (column: SongColumn | null) => void,
): GridPointer {
  const songSize: SongSize = useAppSelector(selectSongSize, haveSameValues);
  const pointedColumn = useRef<SongColumn | null>(null);
  const heldPointer = useRef<Point | null>(null);
  const frame = useRef<number | null>(null);

  function columnUnder(pointer: Point): SongColumn | null {
    const view: GridView | null = viewOf(trackScroller());
    return view && columnAt(pointer, view, songSize);
  }

  // Runs on every frame of a drag, and each action makes all cells in view look for changes.
  function pointAtColumn(pointer: Point): SongColumn | null {
    const column: SongColumn | null = columnUnder(pointer);
    if (!haveSameValues(column, pointedColumn.current)) {
      pointedColumn.current = column;
      onPointAt(column);
    }
    return column;
  }

  function scrollAtEdge(pointer: Point, elapsedSeconds: number): void {
    const scroller: Element | null = trackScroller();
    const view: GridView | null = viewOf(scroller);
    if (scroller !== null && view !== null) {
      scroller.scrollLeft +=
        edgeScrollDirection(pointer, view) *
        scrollPixelsPerSecond *
        elapsedSeconds;
    }
  }

  // On every frame, not only on a move: the grid also scrolls under a still pointer.
  function watchFrom(lastTime: number): void {
    frame.current = requestAnimationFrame((time: number) => {
      if (heldPointer.current === null) {
        return;
      }
      scrollAtEdge(
        heldPointer.current,
        Math.max(0, time - lastTime) / millisecondsPerSecond,
      );
      pointAtColumn(heldPointer.current);
      watchFrom(time);
    });
  }

  function stopWatching(): void {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
  }

  function follow(pointer: Point): SongColumn | null {
    heldPointer.current = pointer;
    if (frame.current === null) {
      watchFrom(performance.now());
    }
    return pointAtColumn(pointer);
  }

  function letGo(): void {
    heldPointer.current = null;
    pointedColumn.current = null;
    stopWatching();
  }

  useEffect(() => stopWatching, []);

  return {columnUnder, follow, letGo};
}
