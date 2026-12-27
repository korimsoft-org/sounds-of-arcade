import type {EnvelopeSettings} from '../envelope-box/settings.ts';

export function aSteadyEnvelope(
  settings: Pick<EnvelopeSettings, 'sustain'>,
): EnvelopeSettings {
  return {
    attack: {seconds: 0, bend: 0},
    decay: {seconds: 0, bend: 0},
    sustain: settings.sustain,
    release: {seconds: 0, bend: 0},
  };
}
