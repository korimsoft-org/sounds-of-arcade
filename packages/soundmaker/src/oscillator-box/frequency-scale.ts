import {
  type Interval,
  inverseLinearInterpolation,
  inverseLogarithmicInterpolation,
  linearInterpolation,
  logarithmicInterpolation,
} from 'sounds-of-arcade-shared';

export const FrequencyScale = {
  Linear: 'linear',
  Logarithmic: 'logarithmic',
} as const;

export type FrequencyScale =
  (typeof FrequencyScale)[keyof typeof FrequencyScale];

export type FrequencyRange = Interval & {
  scale: FrequencyScale;
};

export function frequencyAtSliderPosition(
  position: number,
  range: FrequencyRange,
): number {
  if (range.scale === FrequencyScale.Logarithmic) {
    return logarithmicInterpolation(range, position);
  }

  return linearInterpolation(range, position);
}

export function sliderPositionOfFrequency(
  hertz: number,
  range: FrequencyRange,
): number {
  if (range.scale === FrequencyScale.Logarithmic) {
    return inverseLogarithmicInterpolation(range, hertz);
  }

  return inverseLinearInterpolation(range, hertz);
}
