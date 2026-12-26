import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import {act, fireEvent, screen} from '@testing-library/react';
import {playbackStarted} from '../../playback/playbackSlice.ts';
import {
  type RenderWithPlayerResult,
  renderWithPlayer,
} from '../../fixtures/render-with-player.tsx';
import {fakePointerCapture} from '../../fixtures/fake-pointer-capture.ts';
import {barCountSet, hitToggled} from '../../song/songSlice.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {Dynamic} from '../../dynamics/dynamic.ts';
import BarNumber from './BarNumber.tsx';

const barWidth: number = 100;
const barCount: number = 3;

let store: AppStore;
let renderResult: RenderWithPlayerResult;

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

// jsdom lays nothing out: each bar has the width above.
describe('BarNumber', () => {
  fakePointerCapture();

  beforeEach(() => {
    jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element): DOMRect {
        return new DOMRect(
          (Number(this.textContent) - 1) * barWidth,
          0,
          barWidth,
          24,
        );
      });
    store = createAppStore();
    store.dispatch(barCountSet(barCount));
    renderResult = renderWithPlayer(
      <>
        {[...Array(barCount).keys()].map((bar: number) => (
          <BarNumber key={bar} bar={bar} />
        ))}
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
    {
      title: 'to the right',
      startNumber: '1',
      pointerLefts: [1.2 * barWidth],
      expectedNumbers: ['1', '2'],
    },
    {
      title: 'to the left',
      startNumber: '3',
      pointerLefts: [1.5 * barWidth],
      expectedNumbers: ['2', '3'],
    },
    {
      title: 'past the end of the song',
      startNumber: '2',
      pointerLefts: [(barCount + 6) * barWidth],
      expectedNumbers: ['2', '3'],
    },
    {
      title: 'away and back',
      startNumber: '2',
      pointerLefts: [2.5 * barWidth, 1.5 * barWidth],
      expectedNumbers: ['2'],
    },
  ])(
    'marks the bars of a drag $title',
    ({
      startNumber,
      pointerLefts,
      expectedNumbers,
    }: {
      startNumber: string;
      pointerLefts: number[];
      expectedNumbers: string[];
    }) => {
      drag(startNumber, ...pointerLefts);

      expect(markedBars()).toStrictEqual(expectedNumbers);
    },
  );

  it('counts a press that stays in its bar as a jump, and a drag over bars not', () => {
    const jumpsBefore: number = store.getState().playback.jumpCount;
    drag('1', 1.2 * barWidth);
    const jumpsAfterDrag: number = store.getState().playback.jumpCount;
    drag('2', 1.6 * barWidth);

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

    expect(renderResult.output.notes).toMatchObject([{key: 38}]);
  });
});
