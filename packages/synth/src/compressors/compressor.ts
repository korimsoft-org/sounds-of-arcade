export type Compressor = {
  threshold: number;
  ratio: number;
  attack: number;
  release: number;
  makeupGain: number;
};

function gainAtLevel(compressor: Compressor, level: number): number {
  if (level <= compressor.threshold) {
    return 1;
  }
  const levelAbove: number = level - compressor.threshold;
  const ratio: number = Math.max(compressor.ratio, 1);
  return (compressor.threshold + levelAbove / ratio) / level;
}

// The share of the way to its target that the gain still has to go after one sample: 1/e of it is left after the given seconds.
function shareLeftPerSample(seconds: number, sampleRate: number): number {
  return Math.exp(-1 / (Math.max(seconds, 0) * sampleRate));
}

export function compress(
  samples: Float32Array,
  compressor: Compressor,
  sampleRate: number,
): Float32Array {
  const attackShare: number = shareLeftPerSample(compressor.attack, sampleRate);
  const releaseShare: number = shareLeftPerSample(
    compressor.release,
    sampleRate,
  );
  let gain: number = 1;

  return samples.map((sample: number): number => {
    const targetGain: number = gainAtLevel(compressor, Math.abs(sample));
    const shareLeft: number = targetGain < gain ? attackShare : releaseShare;
    gain = targetGain + (gain - targetGain) * shareLeft;
    return sample * gain * compressor.makeupGain;
  });
}
