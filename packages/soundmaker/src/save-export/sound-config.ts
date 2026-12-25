import type {CompressorSettings} from '../compressor-box/settings.ts';
import type {RowSettings} from '../row/settings.ts';
import type {SampleRate} from '../sound/sampleRateSlice.ts';

export const soundConfigFormat = 'sounds-of-arcade-sound';

// Raised whenever the config's shape changes, so a loader can still read older files.
export const soundConfigVersion = 7;

// The rows' ids are left out: they only tell the rows apart while the app runs.
export type SoundDesign = {
  rows: RowSettings[];
  masterLevel: number;
  compressor: CompressorSettings;
  sampleRate: SampleRate;
};

export type SoundConfig = SoundDesign & {
  format: typeof soundConfigFormat;
  version: typeof soundConfigVersion;
  name: string;
};

const indentSpaces = 2;

export function toConfigJson(config: SoundConfig): string {
  return `${JSON.stringify(config, null, indentSpaces)}\n`;
}
