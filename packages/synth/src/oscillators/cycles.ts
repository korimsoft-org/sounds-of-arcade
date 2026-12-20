import {bentProgressArea} from '../curves/bend.ts';

export type Cycles = (seconds: number) => number;

export function constantFrequency(hertz: number): Cycles {
  return (seconds: number): number => hertz * seconds;
}

export type FrequencySlide = {
  from: number;
  to: number;
  seconds: number;
  bend: number;
};

// The cycles are the frequency added up over time, so a slide counts the area
// under its bent frequency, then the end frequency for the time after it.
export function frequencySlide(slide: FrequencySlide): Cycles {
  if (slide.seconds === 0) {
    return constantFrequency(slide.to);
  }

  const change: number = slide.to - slide.from;
  const cyclesOfSlide: number =
    slide.from * slide.seconds +
    change * slide.seconds * bentProgressArea(slide.bend, 1);

  return (seconds: number): number => {
    if (seconds >= slide.seconds) {
      return cyclesOfSlide + slide.to * (seconds - slide.seconds);
    }
    return (
      slide.from * seconds +
      change *
        slide.seconds *
        bentProgressArea(slide.bend, seconds / slide.seconds)
    );
  };
}
