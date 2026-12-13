export const FrequencyScale = {
  Linear: 'linear',
  Logarithmic: 'logarithmic',
} as const;

export type FrequencyScale =
  (typeof FrequencyScale)[keyof typeof FrequencyScale];

export type FrequencyRange = {
  lower: number;
  upper: number;
  scale: FrequencyScale;
};

export function frequencyAt(position: number, range: FrequencyRange): number {
  if (range.lower === range.upper) {
    return range.lower;
  }

  if (range.scale === FrequencyScale.Logarithmic) {
    return range.lower * (range.upper / range.lower) ** position;
  }

  return range.lower + position * (range.upper - range.lower);
}

export function positionOf(hertz: number, range: FrequencyRange): number {
  if (range.lower === range.upper) {
    return 0;
  }

  if (range.scale === FrequencyScale.Logarithmic) {
    return Math.log(hertz / range.lower) / Math.log(range.upper / range.lower);
  }

  return (hertz - range.lower) / (range.upper - range.lower);
}
