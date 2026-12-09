export function triangleWave(phase: number): number {
  return 1 - 4 * Math.abs((phase % 1) - 0.5);
}
