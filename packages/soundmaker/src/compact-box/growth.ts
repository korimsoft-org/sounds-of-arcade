export type Box = {
  left: number;
  top: number;
  width: number;
  height: number;
};

// The transform that lays the open box over its small box, so animating it to none grows it from there into place.
export function growthStart(smallBox: Box, openBox: Box): string {
  const shiftX: number =
    smallBox.left + smallBox.width / 2 - (openBox.left + openBox.width / 2);
  const shiftY: number =
    smallBox.top + smallBox.height / 2 - (openBox.top + openBox.height / 2);

  return `translate(${shiftX}px, ${shiftY}px) scale(${smallBox.width / openBox.width}, ${smallBox.height / openBox.height})`;
}
