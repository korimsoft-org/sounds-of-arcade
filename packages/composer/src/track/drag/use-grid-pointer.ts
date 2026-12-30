import {useEffect, useRef} from 'react';
import type {Point} from 'korimsoft-korimath';
import {selectSongSize} from '../../song/selectors.ts';
import {useAppStore} from '../../store/hooks.ts';
import type {AppStore} from '../../store/store.ts';
import type {SongColumn} from '../track.ts';
import {type GridView, columnAt, edgeScrollDirection} from './grid-view.ts';

export type GridPointer = {
  follow: (pointer: Point) => void;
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
  const store: AppStore = useAppStore();
  const heldPointer = useRef<Point | null>(null);
  const frame = useRef<number | null>(null);

  function pointAtColumn(pointer: Point): void {
    const view: GridView | null = viewOf(trackScroller());
    onPointAt(
      view && columnAt(pointer, view, selectSongSize(store.getState())),
    );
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

  function follow(pointer: Point): void {
    heldPointer.current = pointer;
    pointAtColumn(pointer);
    if (frame.current === null) {
      watchFrom(performance.now());
    }
  }

  function letGo(): void {
    heldPointer.current = null;
    stopWatching();
  }

  useEffect(() => stopWatching, []);

  return {follow, letGo};
}
