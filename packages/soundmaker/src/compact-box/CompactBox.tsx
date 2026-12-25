import {
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import PlayControls, {
  PlayControlsLayout,
} from '../preview-player/play-controls/PlayControls.tsx';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch, RootState} from '../store/store.ts';
import {growthStart} from './growth.ts';
import {BoxName, type RowBox, boxClosed, boxOpened} from './openBoxSlice.ts';
import type {RowId} from '../row/row-id.ts';
import type {RowSelector} from '../row/selectors.ts';
import {selectOpenBox} from './selectors.ts';
import './CompactBox.css';

type CompactBoxProps = {
  rowId: RowId;
  box: BoxName;
  title: string;
  // Read by the box itself, so a changed value re-renders only its own box.
  selectSummary: RowSelector<string[]>;
  picture?: ReactNode;
  // Left out for a box its row cannot do without.
  onRemove?: () => void;
  children: ReactNode;
};

const growthMilliseconds: number = 180;

const slideMilliseconds: number = 160;

// A radio group is entered at its picked radio, as Tab does.
const firstFieldSelector: string =
  'input:not(:disabled):not([type="radio"]:not(:checked)), select:not(:disabled), button:not(:disabled)';

type OpenBoxParts = {
  small: HTMLElement;
  open: HTMLElement;
  playStrip: HTMLElement;
  backdrop: HTMLElement;
};

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// The offsets of a fixed box ignore its transform, unlike its bounding rectangle.
function smallBoxTransform(parts: OpenBoxParts): string {
  return growthStart(parts.small.getBoundingClientRect(), {
    left: parts.open.offsetLeft,
    top: parts.open.offsetTop,
    width: parts.open.offsetWidth,
    height: parts.open.offsetHeight,
  });
}

// The open box grows from its small box, then the play controls slide out from behind it.
function animateOpening(parts: OpenBoxParts): void {
  parts.backdrop.animate([{opacity: 0}, {opacity: 1}], {
    duration: growthMilliseconds,
  });
  parts.open.animate(
    [{transform: smallBoxTransform(parts)}, {transform: 'none'}],
    {duration: growthMilliseconds, easing: 'ease-out'},
  );
  parts.playStrip.animate(
    [{transform: 'translateX(-100%)', opacity: 0}, {transform: 'none'}],
    {
      delay: growthMilliseconds,
      duration: slideMilliseconds,
      easing: 'ease-out',
      fill: 'backwards',
    },
  );
}

// The box shrinks back into its small box, the play controls fading as it starts.
function animateClosing(parts: OpenBoxParts, onEnd: () => void): Animation[] {
  const options: KeyframeAnimationOptions = {
    duration: growthMilliseconds,
    easing: 'ease-in',
    fill: 'forwards',
  };

  const shrinking: Animation = parts.open.animate(
    [{transform: 'none'}, {transform: smallBoxTransform(parts)}],
    options,
  );
  shrinking.onfinish = onEnd;

  return [
    shrinking,
    parts.backdrop.animate([{opacity: 1}, {opacity: 0}], options),
    parts.playStrip.animate([{opacity: 1}, {opacity: 0}], {
      ...options,
      duration: growthMilliseconds / 2,
    }),
  ];
}

function rowBoxOf(element: Element): RowBox | undefined {
  if (!(element instanceof HTMLElement) || element.dataset.row === undefined) {
    return undefined;
  }
  const rowId: RowId = element.dataset.row;
  const box: BoxName | undefined = Object.values(BoxName).find(
    (name: BoxName) => name === element.dataset.box,
  );

  return box === undefined ? undefined : {rowId, box};
}

// The small boxes lie under the backdrop: the press is looked up among every element at its point.
function smallBoxUnder(event: MouseEvent<HTMLElement>): RowBox | undefined {
  const pressed: Element | undefined = document
    .elementsFromPoint(event.clientX, event.clientY)
    .find((element: Element) => rowBoxOf(element) !== undefined);

  return pressed === undefined ? undefined : rowBoxOf(pressed);
}

function isSameBox(first: RowBox, second: RowBox): boolean {
  return first.rowId === second.rowId && first.box === second.box;
}

function CompactBox(props: CompactBoxProps) {
  const openBox: RowBox | null = useAppSelector(selectOpenBox);
  const summary: string[] = useAppSelector((state: RootState) =>
    props.selectSummary(state, props.rowId),
  );
  const dispatch: AppDispatch = useAppDispatch();
  const smallBoxRef = useRef<HTMLButtonElement>(null);
  const openBoxRef = useRef<HTMLDivElement>(null);
  const playStripRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const thisBox: RowBox = {rowId: props.rowId, box: props.box};
  const isOpen: boolean = openBox !== null && isSameBox(openBox, thisBox);
  const closingClass: string = isOpen ? '' : ' is-closing';
  // The closing animation is this component's own: the app's state already has the box closed.
  const [wasOpen, setWasOpen] = useState<boolean>(isOpen);
  const [isClosing, setIsClosing] = useState<boolean>(false);

  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    setIsClosing(!isOpen);
  }

  function openBoxParts(): OpenBoxParts | null {
    const small: HTMLButtonElement | null = smallBoxRef.current;
    const open: HTMLDivElement | null = openBoxRef.current;
    const playStrip: HTMLDivElement | null = playStripRef.current;
    const backdrop: HTMLDivElement | null = backdropRef.current;
    if (
      small === null ||
      open === null ||
      playStrip === null ||
      backdrop === null
    ) {
      return null;
    }

    return {small, open, playStrip, backdrop};
  }

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }
    const parts: OpenBoxParts | null = openBoxParts();
    if (parts === null) {
      return;
    }

    if (!prefersReducedMotion()) {
      animateOpening(parts);
    }
    parts.open.querySelector<HTMLElement>(firstFieldSelector)?.focus();
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isClosing) {
      return;
    }
    const parts: OpenBoxParts | null = openBoxParts();
    if (parts === null || prefersReducedMotion()) {
      setIsClosing(false);
      return;
    }

    // Cancelled by opening the box again before it has shrunk.
    const animations: Animation[] = animateClosing(parts, () =>
      setIsClosing(false),
    );

    return () =>
      animations.forEach((animation: Animation) => animation.cancel());
  }, [isClosing]);

  function open(): void {
    dispatch(boxOpened(thisBox));
  }

  function close(): void {
    dispatch(boxClosed());
  }

  // A press on another small box opens that one; a press anywhere else closes this box. Kept from moving the focus, so the box opened next keeps its own.
  function pressOutside(event: MouseEvent<HTMLDivElement>): void {
    event.preventDefault();
    const pressedBox: RowBox | undefined = smallBoxUnder(event);
    if (pressedBox !== undefined && !isSameBox(pressedBox, thisBox)) {
      dispatch(boxOpened(pressedBox));
    } else {
      close();
    }
  }

  function closeOnEscape(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'Escape') {
      close();
      smallBoxRef.current?.focus();
    }
  }

  // A press outside the box moves the focus to no element, as leaving the window does: there the press on the backdrop closes the box, so leaving the window keeps it open.
  function closeOnFocusLeaving(event: FocusEvent<HTMLDivElement>): void {
    const next: EventTarget | null = event.relatedTarget;
    if (next instanceof Node && !event.currentTarget.contains(next)) {
      close();
    }
  }

  return (
    <div className="compact-box">
      <button
        ref={smallBoxRef}
        type="button"
        className="small-box"
        data-row={props.rowId}
        data-box={props.box}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={open}
      >
        <span className="panel-title">{props.title}</span>
        <span className="small-box-summary">
          {summary.map((line: string) => (
            <span key={line} className="small-box-line">
              {line}
            </span>
          ))}
        </span>
        {props.picture}
      </button>
      {props.onRemove !== undefined && (
        <button
          type="button"
          className="glow-button is-magenta remove-box-button"
          aria-label={`Remove ${props.title}`}
          title={`Remove ${props.title}`}
          onClick={props.onRemove}
        >
          ×
        </button>
      )}
      {(isOpen || isClosing) && (
        <>
          <div
            ref={backdropRef}
            className={`open-box-backdrop${closingClass}`}
            inert={!isOpen}
            onMouseDown={isOpen ? pressOutside : undefined}
          />
          {/* Focusable itself, so a press inside it on no field keeps the focus in the box. While it shrinks it is only a picture: no dialog, out of reach of the keyboard, the pointer and screen readers, and its focus leaving no longer closes the box opened next. */}
          <div
            ref={openBoxRef}
            role={isOpen ? 'dialog' : undefined}
            aria-label={isOpen ? props.title : undefined}
            aria-hidden={!isOpen}
            inert={!isOpen}
            tabIndex={-1}
            className={`open-box${closingClass}`}
            onKeyDown={isOpen ? closeOnEscape : undefined}
            onBlur={isOpen ? closeOnFocusLeaving : undefined}
          >
            {props.children}
            <div ref={playStripRef} className="open-box-play">
              <PlayControls layout={PlayControlsLayout.Small} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default CompactBox;
