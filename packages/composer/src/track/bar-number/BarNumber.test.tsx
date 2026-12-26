import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {act, fireEvent, screen} from '@testing-library/react';
import {playbackStarted} from '../../playback/playbackSlice.ts';
import {
  type RenderWithPlayerResult,
  renderWithPlayer,
} from '../../playback/player-provider/render-with-player.tsx';
import {barCountSet, hitToggled} from '../../song/songSlice.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {Dynamic} from '../../dynamics/dynamic.ts';
import BarNumber from './BarNumber.tsx';

let store: AppStore;
let rendered: RenderWithPlayerResult;

function markedBars(): (string | null)[] {
  return screen
    .queryAllByRole('button', {pressed: true})
    .map((button: HTMLElement) => button.textContent);
}

// The browser ends a drag with a click on the number it started on.
function drag(barNumber: string, ...pointerLefts: number[]): void {
  const button: HTMLElement = screen.getByText(barNumber);
  fireEvent.pointerDown(button, {button: 0});
  for (const clientX of pointerLefts) {
    fireEvent.pointerMove(button, {clientX});
  }
  fireEvent.pointerUp(button);
  fireEvent.click(button);
}

// jsdom lays nothing out and has no pointer capture: each bar is 100 pixels wide here.
describe('BarNumber', () => {
  beforeEach(() => {
    Element.prototype.setPointerCapture = (): void => {};
    Element.prototype.hasPointerCapture = (): boolean => true;
    jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element): DOMRect {
        return new DOMRect((Number(this.textContent) - 1) * 100, 0, 100, 24);
      });
    store = createAppStore();
    store.dispatch(barCountSet(3));
    rendered = renderWithPlayer(
      <>
        <BarNumber bar={0} />
        <BarNumber bar={1} />
        <BarNumber bar={2} />
      </>,
      store,
    );
  });

  it('marks its bar on a click, and the bars up to it on a Shift-click', () => {
    const markedOnOpening: (string | null)[] = markedBars();
    fireEvent.click(screen.getByText('3'));
    const markedAfterClick: (string | null)[] = markedBars();
    fireEvent.click(screen.getByText('2'), {shiftKey: true});

    expect([markedOnOpening, markedAfterClick, markedBars()]).toStrictEqual([
      ['1'],
      ['3'],
      ['2', '3'],
    ]);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    {title: 'to the right', from: '1', pointerLefts: [120], marked: ['1', '2']},
    {title: 'to the left', from: '3', pointerLefts: [150], marked: ['2', '3']},
    {
      title: 'past the end of the song',
      from: '2',
      pointerLefts: [900],
      marked: ['2', '3'],
    },
    {
      title: 'away and back',
      from: '2',
      pointerLefts: [250, 150],
      marked: ['2'],
    },
  ])(
    'marks the bars of a drag $title',
    ({
      from,
      pointerLefts,
      marked,
    }: {
      from: string;
      pointerLefts: number[];
      marked: string[];
    }) => {
      drag(from, ...pointerLefts);

      expect(markedBars()).toStrictEqual(marked);
    },
  );

  it('counts a press that stays in its bar as a jump, and a drag over bars not', () => {
    const jumpsBefore: number = store.getState().playback.jumpCount;
    drag('1', 120);
    const jumpsAfterDrag: number = store.getState().playback.jumpCount;
    drag('2', 160);

    expect([
      jumpsAfterDrag - jumpsBefore,
      store.getState().playback.jumpCount - jumpsAfterDrag,
    ]).toStrictEqual([0, 1]);
  });

  it('plays from its bar at once while the song plays', async () => {
    store.dispatch(
      hitToggled({
        place: {key: 38, bar: 1, position: 0},
        dynamic: Dynamic.Normal,
      }),
    );
    act(() => {
      store.dispatch(playbackStarted());
    });

    await act(async () => {
      fireEvent.click(screen.getByText('2'));
    });

    expect(rendered.output.notes).toMatchObject([{key: 38}]);
  });
});
