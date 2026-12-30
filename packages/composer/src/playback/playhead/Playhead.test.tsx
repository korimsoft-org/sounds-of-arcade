import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {act} from '@testing-library/react';
import {type RefObject, createRef} from 'react';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {
  patternDragged,
  placementCancelled,
} from '../../patterns/placementSlice.ts';
import {barClicked, playbackEnded, playbackStarted} from '../playbackSlice.ts';
import {selectIsPlaying} from '../selectors.ts';
import type {Player} from '../player.ts';
import {PlayerContext} from '../player-provider/PlayerContext.ts';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import {silentPlayer} from '../../fixtures/silent-player.ts';
import type {SongColumn} from '../../track/track.ts';
import Playhead from './Playhead.tsx';

const cellWidth: number = 10;
const columnsPerBar: number = 16;
const viewWidth: number = 200;

let store: AppStore;
let place: SongColumn | null;
let scroller: RefObject<HTMLDivElement | null>;
let container: HTMLElement;

const playerAtPlace: Player = {
  ...silentPlayer,
  placeNow: () => place,
};

function playhead(): HTMLElement | null {
  return container.querySelector<HTMLElement>('.playhead:not([hidden])');
}

function drawAt(newPlace: SongColumn): void {
  place = newPlace;
  jest.advanceTimersByTime(20);
}

function scrollLeft(): number | undefined {
  return scroller.current?.scrollLeft;
}

function dispatch(action: Parameters<AppStore['dispatch']>[0]): void {
  act(() => {
    store.dispatch(action);
  });
}

// jsdom lays nothing out: the cells and the view have the widths above.
describe('Playhead', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest
      .spyOn(HTMLElement.prototype, 'offsetLeft', 'get')
      .mockImplementation(function (this: HTMLElement): number {
        return parseFloat(this.style.left.replace('calc(', '')) * cellWidth;
      });
    jest
      .spyOn(Element.prototype, 'clientWidth', 'get')
      .mockReturnValue(viewWidth);
    store = createAppStore();
    place = null;
    scroller = createRef<HTMLDivElement>();
    container = renderWithPlayer(
      <PlayerContext value={playerAtPlace}>
        <div ref={scroller}>
          <Playhead
            selectIsRunning={selectIsPlaying}
            columnsPerBar={columnsPerBar}
            scroller={scroller}
          />
        </div>
      </PlayerContext>,
      store,
    ).container;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('shows once the song sounds, and until it stops', () => {
    dispatch(playbackStarted());
    jest.advanceTimersByTime(20);
    const isShownBeforeSound: boolean = playhead() !== null;
    drawAt({bar: 0, position: 0});
    const isShownWithSound: boolean = playhead() !== null;
    dispatch(playbackEnded());

    expect([
      isShownBeforeSound,
      isShownWithSound,
      playhead() !== null,
    ]).toStrictEqual([false, true, false]);
  });

  it('stands at the column that sounds: bar 2 at 1.5 sixteenths is column 17.5 with 16 per bar', () => {
    dispatch(playbackStarted());
    drawAt({bar: 1, position: 1.5});

    expect(playhead()?.style.left).toContain('17.5');
  });

  it('turns the page to the bar it plays when it leaves the view', () => {
    dispatch(playbackStarted());
    drawAt({bar: 1, position: 3});
    const scrollInView: number | undefined = scrollLeft();
    drawAt({bar: 1, position: 4});

    expect([scrollInView, scrollLeft()]).toStrictEqual([0, 160]);
  });

  it('does not turn the page during a drag, and does so after it', () => {
    dispatch(playbackStarted());
    drawAt({bar: 0, position: 0});
    dispatch(patternDragged('fill'));
    drawAt({bar: 1, position: 4});
    const scrollDuringDrag: number | undefined = scrollLeft();
    dispatch(placementCancelled());
    drawAt({bar: 1, position: 5});

    expect([scrollDuringDrag, scrollLeft()]).toStrictEqual([0, 160]);
  });

  it('stays where a drag scrolled to', () => {
    dispatch(playbackStarted());
    drawAt({bar: 0, position: 0});
    dispatch(patternDragged('fill'));
    if (scroller.current !== null) {
      scroller.current.scrollLeft = 480;
    }
    drawAt({bar: 0, position: 1});
    dispatch(placementCancelled());
    drawAt({bar: 0, position: 2});

    expect(scrollLeft()).toBe(480);
  });

  it('stays where the user scrolled to, until another bar is clicked', () => {
    dispatch(playbackStarted());
    drawAt({bar: 0, position: 0});
    if (scroller.current !== null) {
      scroller.current.scrollLeft = 480;
    }
    drawAt({bar: 0, position: 1});
    const scrollAfterUser: number | undefined = scrollLeft();
    dispatch(barClicked(1));
    drawAt({bar: 1, position: 0});

    expect([scrollAfterUser, scrollLeft()]).toStrictEqual([480, 160]);
  });

  it('follows on when the song gets shorter and the browser scrolls the narrower grid back', () => {
    const scrollWidthSpy: jest.SpiedGetter<number> = jest
      .spyOn(Element.prototype, 'scrollWidth', 'get')
      .mockReturnValue(1280);
    dispatch(playbackStarted());
    drawAt({bar: 6, position: 0});
    const scrollInLongSong: number | undefined = scrollLeft();
    scrollWidthSpy.mockReturnValue(480);
    if (scroller.current !== null) {
      scroller.current.scrollLeft = 280;
    }
    drawAt({bar: 0, position: 0});

    expect([scrollInLongSong, scrollLeft()]).toStrictEqual([960, 0]);
  });
});
