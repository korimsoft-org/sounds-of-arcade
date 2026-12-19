// A hash of the seed and the step rather than a generator that counts on: a signal is asked for any time, in any order.
function hashToUnit(seed: number, step: number): number {
  // Seed 0 at step 0 would hash to 0, the same level -1 every time.
  let hash: number =
    Math.imul(step, 0x9e3779b1) ^ Math.imul(seed + 1, 0x85ebca6b);
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 0xffffffff;
}

export function noiseLevel(seed: number, step: number): number {
  return -1 + 2 * hashToUnit(seed, step);
}
