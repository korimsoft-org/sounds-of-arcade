export type Cycles = (seconds: number) => number;

export function constantFrequency(hertz: number): Cycles {
  return (seconds: number): number => hertz * seconds;
}
