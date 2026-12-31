import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {type RenderHookResult, renderHook} from '@testing-library/react';
import {aPoint} from 'korimsoft-korimath';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {fakeGridLayout} from '../../fixtures/fake-grid-layout.ts';
import {BeatUnit} from '../../song/time-signature.ts';
import type {AppStore} from '../../store/store.ts';
import type {SongColumn} from '../track.ts';
import {type GridPointer, useGridPointer} from './use-grid-pointer.ts';

const cellWidth: number = 10;
const columnsPerBar: number = 16;
const barCount: number = 10;
const viewLeft: number = 100;
const viewWidth: number = 400;

let scroller: HTMLElement;
let pointedColumns: (SongColumn | null)[];
let gridPointer: RenderHookResult<GridPointer, unknown>;

describe('useGridPointer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML =
      '<div class="track-grid"><div class="virtual-row"><div class="virtual-row-items"></div></div></div>';
    scroller = document.querySelector('.virtual-row') as HTMLElement;
    fakeGridLayout({
      left: viewLeft,
      top: 200,
      viewWidth,
      rowWidth: barCount * columnsPerBar * cellWidth,
      height: 80,
    });
    const store: AppStore = aSongStore({
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
      bars: barCount,
    });
    pointedColumns = [];
    gridPointer = renderHook(
      () =>
        useGridPointer((column: SongColumn | null) => {
          pointedColumns.push(column);
        }),
      {
        wrapper: ({children}: {children: ReactNode}) => (
          <Provider store={store}>{children}</Provider>
        ),
      },
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
    document.body.innerHTML = '';
  });

  it('tells the column under the pointer at once', () => {
    gridPointer.result.current.follow(aPoint(viewLeft + 205, 210));

    expect(pointedColumns).toStrictEqual([{bar: 1, position: 4}]);
  });

  it('looks up a column without following the pointer', () => {
    const column: SongColumn | null = gridPointer.result.current.columnUnder(
      aPoint(viewLeft + 205, 210),
    );
    jest.advanceTimersByTime(20);

    expect([column, pointedColumns]).toStrictEqual([{bar: 1, position: 4}, []]);
  });

  it('tells the new column when the grid scrolls under a still pointer', () => {
    gridPointer.result.current.follow(aPoint(viewLeft + 205, 210));
    scroller.scrollLeft = 160;
    jest.advanceTimersByTime(20);

    expect(pointedColumns.at(-1)).toStrictEqual({bar: 2, position: 4});
  });

  it('scrolls the grid further right while the pointer is held near the right edge', () => {
    scroller.scrollLeft = 500;

    gridPointer.result.current.follow(aPoint(viewLeft + viewWidth - 5, 210));
    jest.advanceTimersByTime(200);
    const scrollAfterHold: number = scroller.scrollLeft;
    jest.advanceTimersByTime(200);

    expect(scrollAfterHold).toBeGreaterThan(500);
    expect(scroller.scrollLeft).toBeGreaterThan(scrollAfterHold);
  });

  it('scrolls the grid further left while the pointer is held near the left edge', () => {
    scroller.scrollLeft = 500;

    gridPointer.result.current.follow(aPoint(viewLeft + 5, 210));
    jest.advanceTimersByTime(200);
    const scrollAfterHold: number = scroller.scrollLeft;
    jest.advanceTimersByTime(200);

    expect(scrollAfterHold).toBeLessThan(500);
    expect(scroller.scrollLeft).toBeLessThan(scrollAfterHold);
  });

  it.each([
    {
      ending: 'it lets go',
      end: () => gridPointer.result.current.letGo(),
    },
    {ending: 'its component is gone', end: () => gridPointer.unmount()},
  ])('neither scrolls nor tells columns once $ending', ({end}) => {
    gridPointer.result.current.follow(aPoint(viewLeft + viewWidth - 5, 210));
    end();
    const columnCount: number = pointedColumns.length;
    jest.advanceTimersByTime(200);

    expect([scroller.scrollLeft, pointedColumns.length]).toStrictEqual([
      0,
      columnCount,
    ]);
  });
});
