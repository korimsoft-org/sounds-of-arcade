export const Zoom = {
  Single: 1,
  Double: 2,
  Quadruple: 4,
} as const;

export type Zoom = (typeof Zoom)[keyof typeof Zoom];

export const zoomNames: Record<Zoom, string> = {
  [Zoom.Single]: '1×',
  [Zoom.Double]: '2×',
  [Zoom.Quadruple]: '4×',
};
