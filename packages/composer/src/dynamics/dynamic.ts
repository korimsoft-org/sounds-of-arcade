import type {Interval} from 'korimsoft-korimath';

export const Dynamic = {
  Accent: 'accent',
  Normal: 'normal',
  Ghost: 'ghost',
} as const;

export type Dynamic = (typeof Dynamic)[keyof typeof Dynamic];

export const dynamicNames: Record<Dynamic, string> = {
  [Dynamic.Accent]: 'Accent',
  [Dynamic.Normal]: 'Normal',
  [Dynamic.Ghost]: 'Ghost',
};

export const dynamicVelocities: Record<Dynamic, number> = {
  [Dynamic.Accent]: 120,
  [Dynamic.Normal]: 90,
  [Dynamic.Ghost]: 40,
};

// MIDI reads a note with velocity 0 as the end of a note.
export const velocityLimits: Interval = {lower: 1, upper: 127};
