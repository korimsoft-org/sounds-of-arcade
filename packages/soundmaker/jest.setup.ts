// jsdom has no modal dialogs: these open and close a <dialog> as a browser does, without the backdrop or the focus trap.
HTMLDialogElement.prototype.showModal = function (
  this: HTMLDialogElement,
): void {
  this.open = true;
};

HTMLDialogElement.prototype.close = function (this: HTMLDialogElement): void {
  if (this.open) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  }
};

// jsdom has no media queries, no Web Animations and no hit testing: no media query matches, an animation ends at once, and no element lies under a point unless a test says so.
window.matchMedia = (query: string): MediaQueryList =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList;

// An animation ends as soon as it is told what to do at its end.
function animationEndingAtOnce(): Animation {
  const animation: object = {
    cancel: (): void => {},
    set onfinish(onFinish: (() => void) | null) {
      onFinish?.();
    },
  };
  return animation as Animation;
}

Element.prototype.animate = animationEndingAtOnce;

document.elementsFromPoint = (): Element[] => [];
