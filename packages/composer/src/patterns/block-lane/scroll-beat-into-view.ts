export type BeatOfBar = {
  beatInBar: number;
  beatsPerBar: number;
};

export function scrollBeatIntoView(
  lane: HTMLElement,
  {beatInBar, beatsPerBar}: BeatOfBar,
): void {
  const scroller: Element | null = lane.closest('.virtual-row');
  if (scroller === null) {
    return;
  }
  const view: DOMRect = scroller.getBoundingClientRect();
  const bar: DOMRect = lane.getBoundingClientRect();
  const beatWidth: number = bar.width / beatsPerBar;
  const pixelsPastLeft: number = bar.left + beatInBar * beatWidth - view.left;
  const pixelsPastRight: number = pixelsPastLeft + beatWidth - view.width;

  if (pixelsPastLeft < 0) {
    scroller.scrollLeft += pixelsPastLeft;
  } else if (pixelsPastRight > 0) {
    scroller.scrollLeft += Math.min(pixelsPastRight, pixelsPastLeft);
  }
}
