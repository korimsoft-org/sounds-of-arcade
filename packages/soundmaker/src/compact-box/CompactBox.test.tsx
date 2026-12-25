import {afterEach, describe, expect, it, jest} from '@jest/globals';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {type AppStore, createAppStore} from '../store/store.ts';
import PreviewPlayerProvider from '../preview-player/PreviewPlayerProvider.tsx';
import CompactBox from './CompactBox.tsx';
import {BoxName, type RowBox} from './openBoxSlice.ts';
import {openingRow, rowsOf} from '../row/settings.ts';

const pitchLines: string[] = ['Slide: 440 → 110 Hz', 'Time: 0.1 s'];

const envelopeLines: string[] = ['A: 0.01 s'];

// The rows the boxes below belong to: the box of a row the state does not hold is never open.
function storeOfRows(openBox: RowBox | null = null): AppStore {
  return createAppStore({
    rows: rowsOf([openingRow('first'), openingRow('second')]),
    openBox: {openBox},
  });
}

function renderBoxes(store: AppStore): void {
  render(
    <Provider store={store}>
      <PreviewPlayerProvider>
        <CompactBox
          rowId="first"
          box={BoxName.Pitch}
          title="Pitch"
          selectSummary={(): string[] => pitchLines}
        >
          <label>
            <input type="radio" name="wave" />
            Sine
          </label>
          <label>
            <input type="radio" name="wave" defaultChecked />
            Square
          </label>
          <p>Not a field</p>
          <input aria-label="Slide time (s)" />
        </CompactBox>
        <CompactBox
          rowId="first"
          box={BoxName.Envelope}
          title="Envelope"
          selectSummary={(): string[] => envelopeLines}
        >
          <input aria-label="Attack (s)" />
        </CompactBox>
        <CompactBox
          rowId="second"
          box={BoxName.Pitch}
          title="Second pitch"
          selectSummary={(): string[] => pitchLines}
        >
          <input aria-label="Second slide time (s)" />
        </CompactBox>
      </PreviewPlayerProvider>
    </Provider>,
  );
}

function smallBox(name: string): HTMLElement {
  return screen.getByRole('button', {name: new RegExp(`^${name}`)});
}

function lines(box: HTMLElement): (string | null)[] {
  return Array.from(
    box.querySelectorAll('.small-box-line'),
    (line: Element) => line.textContent,
  );
}

function backdrop(): Element {
  return document.querySelector('.open-box-backdrop') as Element;
}

function shrinkingBox(): Element | null {
  return document.querySelector('.open-box[inert]');
}

// jsdom has no hit testing: the test says which elements lie under a press.
function pressBackdropOver(elements: Element[]): void {
  document.elementsFromPoint = (): Element[] => [backdrop(), ...elements];
  fireEvent.mouseDown(backdrop());
}

function preferReducedMotion(): void {
  window.matchMedia = (query: string): MediaQueryList =>
    ({matches: query === '(prefers-reduced-motion: reduce)'}) as MediaQueryList;
}

// Animations run until the returned function ends them all.
function holdAnimations(): () => void {
  const endings: (() => void)[] = [];
  Element.prototype.animate = (): Animation => {
    const animation: object = {
      cancel: (): void => {},
      set onfinish(onFinish: (() => void) | null) {
        if (onFinish !== null) {
          endings.push(onFinish);
        }
      },
    };
    return animation as Animation;
  };

  return (): void => endings.forEach((end: () => void) => end());
}

const realAnimate: typeof Element.prototype.animate = Element.prototype.animate;
const realElementsFromPoint: typeof document.elementsFromPoint =
  document.elementsFromPoint;
const realMatchMedia: typeof window.matchMedia = window.matchMedia;

afterEach(() => {
  document.elementsFromPoint = realElementsFromPoint;
  window.matchMedia = realMatchMedia;
  Element.prototype.animate = realAnimate;
});

function openBox(): HTMLElement | null {
  return screen.queryByRole('dialog');
}

describe('CompactBox', () => {
  it('has a × only when it can be removed, which reports the click and opens nothing', () => {
    const onRemove = jest.fn();
    render(
      <Provider store={storeOfRows()}>
        <PreviewPlayerProvider>
          <CompactBox
            rowId="first"
            box={BoxName.Oscillator}
            title="Oscillator"
            selectSummary={(): string[] => []}
          >
            <input />
          </CompactBox>
          <CompactBox
            rowId="first"
            box={BoxName.Pitch}
            title="Pitch"
            selectSummary={(): string[] => pitchLines}
            onRemove={onRemove}
          >
            <input />
          </CompactBox>
        </PreviewPlayerProvider>
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', {name: /^Remove/}));

    expect([onRemove.mock.calls.length, openBox()]).toStrictEqual([1, null]);
  });

  it('is a button with its title and its summary, each line on its own, the open box not shown', () => {
    renderBoxes(storeOfRows());

    expect({
      title: smallBox('Pitch').querySelector('.panel-title')?.textContent,
      lines: lines(smallBox('Pitch')),
      openBox: openBox(),
    }).toStrictEqual({
      title: 'Pitch',
      lines: ['Slide: 440 → 110 Hz', 'Time: 0.1 s'],
      openBox: null,
    });
  });

  it('opens on a click, named by its title, and keeps it in the state', () => {
    const store: AppStore = storeOfRows();
    renderBoxes(store);

    fireEvent.click(smallBox('Pitch'));

    expect([
      openBox()?.getAttribute('aria-label'),
      smallBox('Pitch').getAttribute('aria-expanded'),
      store.getState().openBox.openBox,
    ]).toStrictEqual(['Pitch', 'true', {rowId: 'first', box: BoxName.Pitch}]);
  });

  it('moves the focus to the first field, entering a radio group at its picked radio', () => {
    renderBoxes(storeOfRows());

    fireEvent.click(smallBox('Pitch'));

    expect(document.activeElement).toBe(
      screen.getByRole('radio', {name: 'Square'}),
    );
  });

  it('opens a box of one row alone: the pitch box of the second row opens, the first row keeps its pitch box closed', () => {
    renderBoxes(storeOfRows());

    fireEvent.click(smallBox('Second pitch'));

    expect([
      screen
        .getAllByRole('dialog')
        .map((dialog: HTMLElement) => dialog.getAttribute('aria-label')),
      smallBox('Pitch').getAttribute('aria-expanded'),
    ]).toStrictEqual([['Second pitch'], 'false']);
  });

  it('keeps only one box open: opening another closes the first', () => {
    renderBoxes(storeOfRows({rowId: 'first', box: BoxName.Pitch}));

    fireEvent.click(smallBox('Envelope'));

    expect(
      screen
        .getAllByRole('dialog')
        .map((dialog: HTMLElement) => dialog.getAttribute('aria-label')),
    ).toStrictEqual(['Envelope']);
  });

  it('closes on Escape and gives the focus back to its small box', () => {
    renderBoxes(storeOfRows());
    fireEvent.click(smallBox('Pitch'));

    fireEvent.keyDown(screen.getByLabelText('Slide time (s)'), {
      key: 'Escape',
    });

    expect([openBox(), document.activeElement]).toStrictEqual([
      null,
      smallBox('Pitch'),
    ]);
  });

  it('closes on a press outside it', () => {
    renderBoxes(storeOfRows());
    fireEvent.click(smallBox('Pitch'));

    fireEvent.mouseDown(backdrop());

    expect(openBox()).toBeNull();
  });

  it('closes when the keyboard focus leaves it', () => {
    renderBoxes(storeOfRows());
    fireEvent.click(smallBox('Pitch'));

    act(() => smallBox('Envelope').focus());

    expect(openBox()).toBeNull();
  });

  it('stays open while the focus moves inside it, to a field or to the box itself', () => {
    renderBoxes(storeOfRows());
    fireEvent.click(smallBox('Pitch'));

    act(() => screen.getByLabelText('Slide time (s)').focus());
    act(() => openBox()?.focus());

    expect(openBox()?.getAttribute('aria-label')).toBe('Pitch');
  });

  it('stays open when the focus goes to no element, as when the window is left', () => {
    renderBoxes(storeOfRows());
    fireEvent.click(smallBox('Pitch'));

    act(() => screen.getByLabelText('Slide time (s)').blur());

    expect(openBox()?.getAttribute('aria-label')).toBe('Pitch');
  });

  it('stays open while a key other than Escape is pressed in it', () => {
    renderBoxes(storeOfRows());
    fireEvent.click(smallBox('Pitch'));

    fireEvent.keyDown(screen.getByLabelText('Slide time (s)'), {key: 'Enter'});

    expect(openBox()?.getAttribute('aria-label')).toBe('Pitch');
  });

  it('shows the Play button and the Loop switch beside the open box, inside it', () => {
    renderBoxes(storeOfRows());

    fireEvent.click(smallBox('Pitch'));

    expect([
      openBox()?.contains(screen.getByRole('button', {name: 'Play'})),
      openBox()?.contains(screen.getByRole('switch', {name: 'Loop'})),
    ]).toStrictEqual([true, true]);
  });

  it('stays open when the focus moves to its Play button', () => {
    renderBoxes(storeOfRows());
    fireEvent.click(smallBox('Pitch'));

    act(() => screen.getByRole('button', {name: 'Play'}).focus());

    expect(openBox()?.getAttribute('aria-label')).toBe('Pitch');
  });

  it('opens another small box pressed through the darkened app, closing its own', () => {
    const store: AppStore = storeOfRows();
    renderBoxes(store);
    fireEvent.click(smallBox('Pitch'));

    pressBackdropOver([smallBox('Envelope')]);

    expect([
      screen
        .getAllByRole('dialog')
        .map((dialog: HTMLElement) => dialog.getAttribute('aria-label')),
      store.getState().openBox.openBox,
      document.activeElement,
    ]).toStrictEqual([
      ['Envelope'],
      {rowId: 'first', box: BoxName.Envelope},
      screen.getByLabelText('Attack (s)'),
    ]);
  });

  it('opens the same box of another row pressed through the darkened app: the pitch box of the second row', () => {
    const store: AppStore = storeOfRows();
    renderBoxes(store);
    fireEvent.click(smallBox('Pitch'));

    pressBackdropOver([smallBox('Second pitch')]);

    expect([
      screen
        .getAllByRole('dialog')
        .map((dialog: HTMLElement) => dialog.getAttribute('aria-label')),
      store.getState().openBox.openBox,
    ]).toStrictEqual([['Second pitch'], {rowId: 'second', box: BoxName.Pitch}]);
  });

  it('closes on a press on its own small box through the darkened app', () => {
    renderBoxes(storeOfRows());
    fireEvent.click(smallBox('Pitch'));

    pressBackdropOver([smallBox('Pitch')]);

    expect(openBox()).toBeNull();
  });

  it('shrinks back into its small box as a picture only, then is gone', () => {
    const endAnimations: () => void = holdAnimations();
    renderBoxes(storeOfRows());
    fireEvent.click(smallBox('Pitch'));
    fireEvent.keyDown(screen.getByLabelText('Slide time (s)'), {
      key: 'Escape',
    });
    const whileShrinking: (string | null)[] = [
      openBox()?.getAttribute('aria-label') ?? null,
      shrinkingBox()?.getAttribute('aria-hidden') ?? null,
    ];

    act(endAnimations);

    expect([whileShrinking, shrinkingBox()]).toStrictEqual([
      [null, 'true'],
      null,
    ]);
  });

  it('is gone at once when it closes with the system set to reduce motion', () => {
    preferReducedMotion();
    renderBoxes(storeOfRows());
    fireEvent.click(smallBox('Pitch'));

    fireEvent.keyDown(screen.getByLabelText('Slide time (s)'), {
      key: 'Escape',
    });

    expect(document.querySelector('.open-box')).toBeNull();
  });
});
