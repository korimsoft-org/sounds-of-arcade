export type Box = {
  left: number;
  top: number;
  width: number;
  height: number;
};

// The transform that lays the open box over its small box, so animating it to none grows it from there into place.
export function growthStart(small: Box, open: Box): string {
  const shiftX: number =
    small.left + small.width / 2 - (open.left + open.width / 2);
  const shiftY: number =
    small.top + small.height / 2 - (open.top + open.height / 2);

  return `translate(${shiftX}px, ${shiftY}px) scale(${small.width / open.width}, ${small.height / open.height})`;
}
