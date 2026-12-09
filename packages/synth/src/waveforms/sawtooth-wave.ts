export function sawtoothWave(phase: number): number {
  return 2 * (phase % 1) - 1;
}
