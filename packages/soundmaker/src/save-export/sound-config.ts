import type {EnvelopeSettings} from '../envelope-box/settings.ts';
import type {OscillatorSettings} from '../oscillator-box/settings.ts';

export const soundConfigFormat = 'sounds-of-arcade-sound';

// Raised whenever the config's shape changes, so a loader can still read older files.
export const soundConfigVersion = 2;

export type SoundConfig = {
  format: typeof soundConfigFormat;
  version: typeof soundConfigVersion;
  name: string;
  oscillator: OscillatorSettings;
  envelope: EnvelopeSettings;
};

const indentSpaces = 2;

export function toConfigJson(config: SoundConfig): string {
  return `${JSON.stringify(config, null, indentSpaces)}\n`;
}
